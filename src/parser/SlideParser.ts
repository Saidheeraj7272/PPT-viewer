// Slide parser: parse individual slide XML into SlideElement[]

import type { SlideElement, ShapeElement, ImageElement, TableElement, Transform, TableRow, TableCell, PresetGeometry } from '../types/elements';
import type { Slide } from '../types/slide';
import type { Relationship } from './RelationshipParser';
import { parseXml, getElement, getElements, getAttr, getNumAttr } from './XmlParser';
import { 
  parseGroup, parseConnector, parseTransform, 
  parseTransformFromXfrm, parseFill, 
  parseOutline, parseShadow, parseTextBody, parseBg, getNvId, getNvName 
} from './SlideParserHelpers';

type XmlNode = Record<string, unknown>;

export function parseSlide(
  slideXml: string,
  slideId: string,
  slideIndex: number,
  rels: Map<string, Relationship>
): Slide {
  const doc = parseXml(slideXml);
  const sld = getElement(doc, 'p:sld') as XmlNode | null;
  if (!sld) return { id: slideId, index: slideIndex, elements: [] };

  const cSld = getElement(sld, 'p:cSld') as XmlNode | null;
  if (!cSld) return { id: slideId, index: slideIndex, elements: [] };

  const background = parseBg(cSld);
  const spTree = getElement(cSld, 'p:spTree') as XmlNode | null;
  const elements = spTree ? parseShapeTree(spTree, rels) : [];
  const layoutRel = Array.from(rels.values()).find(r => r.type.includes('slideLayout'));

  return { id: slideId, index: slideIndex, elements, background, layoutRelId: layoutRel?.id, layoutPath: layoutRel?.target };
}

export function parseShapeTree(spTree: XmlNode, rels: Map<string, Relationship>): SlideElement[] {
  const elements: SlideElement[] = [];

  for (const sp of getElements(spTree, 'p:sp')) {
    const shape = parseShape(sp as XmlNode, rels);
    if (shape) elements.push(shape);
  }

  for (const pic of getElements(spTree, 'p:pic')) {
    const img = parsePicture(pic as XmlNode, rels);
    if (img) elements.push(img);
  }

  for (const gf of getElements(spTree, 'p:graphicFrame')) {
    const table = parseGraphicFrame(gf as XmlNode, rels);
    if (table) elements.push(table);
  }

  for (const grp of getElements(spTree, 'p:grpSp')) {
    const group = parseGroup(grp as XmlNode, rels, parseShapeTree);
    if (group) elements.push(group);
  }

  for (const cxn of getElements(spTree, 'p:cxnSp')) {
    const conn = parseConnector(cxn as XmlNode);
    if (conn) elements.push(conn);
  }

  return elements;
}

function parseShape(sp: XmlNode, _rels: Map<string, Relationship>): ShapeElement | null {
  const nvSpPr = getElement(sp, 'p:nvSpPr') as XmlNode | null;
  const spPr = getElement(sp, 'p:spPr') as XmlNode | null;

  const id = getNvId(nvSpPr);
  const name = getNvName(nvSpPr);
  const transform = parseTransform(spPr);

  const cNvPr = getElement(nvSpPr, 'p:cNvPr') as XmlNode | null;
  const hidden = getAttr(cNvPr, 'hidden') === '1';

  const prstGeom = getElement(spPr, 'a:prstGeom') as XmlNode | null;
  const geometry = prstGeom ? getAttr(prstGeom, 'prst') as PresetGeometry : undefined;

  const fill = parseFill(spPr);
  const outline = parseOutline(spPr);
  const shadow = parseShadow(spPr);

  const txBody = getElement(sp, 'p:txBody') as XmlNode | null;
  const textBody = txBody ? parseTextBody(txBody) : undefined;

  const nvPr = getElement(nvSpPr, 'p:nvPr') as XmlNode | null;
  const ph = nvPr ? getElement(nvPr, 'p:ph') as XmlNode | null : null;
  const placeholderType = ph ? getAttr(ph, 'type') : undefined;
  const placeholderIdx = ph ? getNumAttr(ph, 'idx') : undefined;

  if (!transform && placeholderType == null && placeholderIdx == null) return null;

  const actualTransform = transform || { x: 0, y: 0, cx: 0, cy: 0 };

  return { type: 'shape', id, name, transform: actualTransform as any, hidden, geometry, fill, outline, shadow, textBody, placeholderType, placeholderIdx };
}

function parsePicture(pic: XmlNode, _rels: Map<string, Relationship>): ImageElement | null {
  const nvPicPr = getElement(pic, 'p:nvPicPr') as XmlNode | null;
  const blipFill = getElement(pic, 'p:blipFill') as XmlNode | null;
  const spPr = getElement(pic, 'p:spPr') as XmlNode | null;

  const id = getNvId(nvPicPr);
  const name = getNvName(nvPicPr);
  const transform = parseTransform(spPr);
  if (!transform) return null;

  const blip = getElement(blipFill, 'a:blip') as XmlNode | null;
  const embedId = blip ? (getAttr(blip, 'r:embed') || getAttr(blip, 'r:link')|| '') : '';

  const srcRectEl = getElement(blipFill, 'a:srcRect') as XmlNode | null;
  const srcRect = srcRectEl ? {
    t: getNumAttr(srcRectEl, 't', 0), b: getNumAttr(srcRectEl, 'b', 0),
    l: getNumAttr(srcRectEl, 'l', 0), r: getNumAttr(srcRectEl, 'r', 0),
  } : undefined;

  const outline = parseOutline(spPr);
  const prstGeom = getElement(spPr, 'a:prstGeom') as XmlNode | null;
  const geometry = prstGeom ? getAttr(prstGeom, 'prst') as PresetGeometry : undefined;

  return { type: 'image', id, name, transform, imageRelId: embedId, outline, srcRect, geometry };
}

function parseGraphicFrame(gf: XmlNode, rels: Map<string, Relationship>): TableElement | null {
  const nvGraphicFramePr = getElement(gf, 'p:nvGraphicFramePr') as XmlNode | null;
  const id = getNvId(nvGraphicFramePr);
  const name = getNvName(nvGraphicFramePr);

  const xfrm = getElement(gf, 'p:xfrm') as XmlNode | null;
  const transform = xfrm ? parseTransformFromXfrm(xfrm) : null;
  if (!transform) return null;

  const graphic = getElement(gf, 'a:graphic') as XmlNode | null;
  const graphicData = graphic ? getElement(graphic, 'a:graphicData') as XmlNode | null : null;
  if (!graphicData) return null;

  const tbl = getElement(graphicData, 'a:tbl') as XmlNode | null;
  if (!tbl) return null;

  return parseTable(tbl, id, name, transform, rels);
}

function parseTable(tbl: XmlNode, id: string, name: string | undefined, transform: Transform, _rels: Map<string, Relationship>): TableElement {
  const tblGrid = getElement(tbl, 'a:tblGrid') as XmlNode | null;
  const gridCols = tblGrid ? getElements(tblGrid, 'a:gridCol') : [];
  const colWidths = gridCols.map(col => getNumAttr(col, 'w', 0) || 0);

  const trElements = getElements(tbl, 'a:tr');
  const rows: TableRow[] = trElements.map(tr => {
    const trNode = tr as XmlNode;
    const height = getNumAttr(trNode, 'h', 0) || 0;
    const tcElements = getElements(trNode, 'a:tc');
    const cells: TableCell[] = tcElements.map(tc => parseTableCell(tc as XmlNode));
    return { height, cells };
  });

  return { type: 'table', id, name, transform, rows, colWidths };
}

function parseTableCell(tc: XmlNode): TableCell {
  const txBody = getElement(tc, 'a:txBody') as XmlNode | null;
  const tcPr = getElement(tc, 'a:tcPr') as XmlNode | null;

  const fill = tcPr ? parseFill(tcPr) : undefined;
  const gridSpan = getNumAttr(tc, 'gridSpan');
  const rowSpan = getNumAttr(tc, 'rowSpan');
  const hMerge = getAttr(tc, 'hMerge') === '1';
  const vMerge = getAttr(tc, 'vMerge') === '1';

  const borders = tcPr ? {
    top: parseOutline(getElement(tcPr, 'a:lnT') as XmlNode | null, true),
    bottom: parseOutline(getElement(tcPr, 'a:lnB') as XmlNode | null, true),
    left: parseOutline(getElement(tcPr, 'a:lnL') as XmlNode | null, true),
    right: parseOutline(getElement(tcPr, 'a:lnR') as XmlNode | null, true),
  } : undefined;

  return { textBody: txBody ? parseTextBody(txBody) : undefined, fill, borders, gridSpan, rowSpan, hMerge, vMerge };
}
