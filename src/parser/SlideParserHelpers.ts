import type {
  GroupElement, ConnectorElement, TextBody, TextParagraph,
  TextRun, RunProperties, ParagraphProperties, BulletProperties,
  Transform, GroupTransform, Fill, Outline, ArrowHead, Shadow, SlideElement
} from '../types/elements';
import type { ColorValue, GradientStop, ColorTransform } from '../types/theme';
import type { Background } from '../types/slide';
import type { Relationship } from './RelationshipParser';
import { getElement, getElements, getAttr, getNumAttr, getText } from './XmlParser';

type XmlNode = Record<string, unknown>;

// Will import parseShapeTree in the consuming file or pass it down to avoid circular
export function parseGroup(
  grpSp: XmlNode, 
  rels: Map<string, Relationship>,
  parseTreeFn: (spTree: XmlNode, rels: Map<string, Relationship>) => SlideElement[]
): GroupElement | null {
  const nvGrpSpPr = getElement(grpSp, 'p:nvGrpSpPr') as XmlNode | null;
  const grpSpPr = getElement(grpSp, 'p:grpSpPr') as XmlNode | null;

  const id = getNvId(nvGrpSpPr);
  const name = getNvName(nvGrpSpPr);

  const xfrm = getElement(grpSpPr, 'a:xfrm') as XmlNode | null;
  if (!xfrm) return null;

  const transform = parseTransformFromXfrm(xfrm);
  if (!transform) return null;

  const groupTransform = parseGroupTransform(xfrm);
  const children = parseTreeFn(grpSp, rels);

  return { type: 'group', id, name, transform, groupTransform, children };
}

export function parseConnector(cxnSp: XmlNode): ConnectorElement | null {
  const nvCxnSpPr = getElement(cxnSp, 'p:nvCxnSpPr') as XmlNode | null;
  const spPr = getElement(cxnSp, 'p:spPr') as XmlNode | null;

  const id = getNvId(nvCxnSpPr);
  const name = getNvName(nvCxnSpPr);
  const transform = parseTransform(spPr);
  if (!transform) return null;

  const prstGeom = getElement(spPr, 'a:prstGeom') as XmlNode | null;
  const geometry = prstGeom ? getAttr(prstGeom, 'prst') : undefined;
  const outline = parseOutline(spPr);

  const ln = getElement(spPr, 'a:ln') as XmlNode | null;
  const headEndEl = ln ? getElement(ln, 'a:headEnd') as XmlNode | null : null;
  const tailEndEl = ln ? getElement(ln, 'a:tailEnd') as XmlNode | null : null;

  const startArrow = headEndEl ? parseArrowHead(headEndEl) : undefined;
  const endArrow = tailEndEl ? parseArrowHead(tailEndEl) : undefined;

  return { type: 'connector', id, name, transform, geometry, outline, startArrow, endArrow };
}

export function parseArrowHead(el: XmlNode): ArrowHead {
  return {
    type: getAttr(el, 'type') as ArrowHead['type'],
    width: getAttr(el, 'w') as ArrowHead['width'],
    length: getAttr(el, 'len') as ArrowHead['length'],
  };
}

export function parseTransform(spPr: XmlNode | null): Transform | null {
  if (!spPr) return null;
  const xfrm = getElement(spPr, 'a:xfrm') as XmlNode | null;
  return xfrm ? parseTransformFromXfrm(xfrm) : null;
}

export function parseTransformFromXfrm(xfrm: XmlNode): Transform | null {
  const off = getElement(xfrm, 'a:off') as XmlNode | null;
  const ext = getElement(xfrm, 'a:ext') as XmlNode | null;
  if (!off && !ext) return null;
  return {
    x: off ? (getNumAttr(off, 'x', 0) ?? 0) : 0,
    y: off ? (getNumAttr(off, 'y', 0) ?? 0) : 0,
    cx: ext ? (getNumAttr(ext, 'cx', 0) ?? 0) : 0,
    cy: ext ? (getNumAttr(ext, 'cy', 0) ?? 0) : 0,
    rot: getNumAttr(xfrm, 'rot'),
    flipH: getAttr(xfrm, 'flipH') === '1',
    flipV: getAttr(xfrm, 'flipV') === '1',
  };
}

export function parseGroupTransform(xfrm: XmlNode): GroupTransform {
  const off = getElement(xfrm, 'a:off') as XmlNode | null;
  const ext = getElement(xfrm, 'a:ext') as XmlNode | null;
  const chOff = getElement(xfrm, 'a:chOff') as XmlNode | null;
  const chExt = getElement(xfrm, 'a:chExt') as XmlNode | null;
  return {
    off: { x: getNumAttr(off, 'x', 0) || 0, y: getNumAttr(off, 'y', 0) || 0 },
    ext: { cx: getNumAttr(ext, 'cx', 0) || 0, cy: getNumAttr(ext, 'cy', 0) || 0 },
    chOff: { x: getNumAttr(chOff, 'x', 0) || 0, y: getNumAttr(chOff, 'y', 0) || 0 },
    chExt: { cx: getNumAttr(chExt, 'cx', 0) || 0, cy: getNumAttr(chExt, 'cy', 0) || 0 },
  };
}

export function parseFill(node: XmlNode | null): Fill | undefined {
  if (!node) return undefined;
  if (getElement(node, 'a:noFill') != null) return { type: 'none' };

  const solidFill = getElement(node, 'a:solidFill') as XmlNode | null;
  if (solidFill) return { type: 'solid', color: parseColorValue(solidFill) };

  const gradFill = getElement(node, 'a:gradFill') as XmlNode | null;
  if (gradFill) {
    const gsLst = getElement(gradFill, 'a:gsLst') as XmlNode | null;
    const stops: GradientStop[] = [];
    if (gsLst) {
      for (const gs of getElements(gsLst, 'a:gs')) {
        const gsNode = gs as XmlNode;
        stops.push({ position: getNumAttr(gsNode, 'pos', 0) || 0, color: parseColorValue(gsNode) });
      }
    }
    const lin = getElement(gradFill, 'a:lin') as XmlNode | null;
    const angle = lin ? getNumAttr(lin, 'ang', 0) : 0;
    return {
      type: 'gradient',
      gradient: {
        type: lin ? 'linear' : 'radial',
        angle, stops, rotWithShape: getAttr(gradFill, 'rotWithShape') !== '0',
      },
    };
  }

  const pattFill = getElement(node, 'a:pattFill') as XmlNode | null;
  if (pattFill) {
    const fgClr = getElement(pattFill, 'a:fgClr') as XmlNode | null;
    if (fgClr) return { type: 'solid', color: parseColorValue(fgClr) };
  }
  return undefined;
}

export function parseOutline(node: XmlNode | null, isDirectLine?: boolean): Outline | undefined {
  if (!node) return undefined;
  const ln = isDirectLine ? node : (getElement(node, 'a:ln') as XmlNode | null);
  if (!ln) return undefined;

  const width = getNumAttr(ln, 'w');
  const fill = parseFill(ln);
  const dash = getElement(ln, 'a:prstDash') as XmlNode | null;
  const dashStyle = getAttr(ln, 'prstDash') || (dash ? getAttr(dash, 'val') : undefined);

  return { width, fill, dashStyle: dashStyle as Outline['dashStyle'], capType: getAttr(ln, 'cap') as Outline['capType'] };
}

export function parseShadow(spPr: XmlNode | null): Shadow | undefined {
  if (!spPr) return undefined;
  const effectLst = getElement(spPr, 'a:effectLst') as XmlNode | null;
  if (!effectLst) return undefined;

  const outerShdw = getElement(effectLst, 'a:outerShdw') as XmlNode | null;
  if (outerShdw) {
    return {
      type: 'outer', blurRadius: getNumAttr(outerShdw, 'blurRad'),
      distance: getNumAttr(outerShdw, 'dist'), direction: getNumAttr(outerShdw, 'dir'),
      color: parseColorValue(outerShdw),
    };
  }
  return undefined;
}

export function parseColorValue(parentNode: XmlNode): ColorValue {
  const srgb = getElement(parentNode, 'a:srgbClr') as XmlNode | null;
  if (srgb) return { type: 'srgb', value: getAttr(srgb, 'val') || '000000', transforms: parseColorTransforms(srgb) };

  const scheme = getElement(parentNode, 'a:schemeClr') as XmlNode | null;
  if (scheme) return { type: 'scheme', value: getAttr(scheme, 'val') || 'tx1', transforms: parseColorTransforms(scheme) };

  const preset = getElement(parentNode, 'a:prstClr') as XmlNode | null;
  if (preset) return { type: 'preset', value: getAttr(preset, 'val') || 'black', transforms: parseColorTransforms(preset) };

  const sys = getElement(parentNode, 'a:sysClr') as XmlNode | null;
  if (sys) return { type: 'srgb', value: getAttr(sys, 'lastClr') || getAttr(sys, 'val') || '000000', transforms: parseColorTransforms(sys) };

  return { type: 'srgb', value: '000000' };
}

export function parseColorTransforms(colorNode: XmlNode): ColorTransform | undefined {
  const transforms: ColorTransform = {};
  let hasTransforms = false;
  const tryGet = (tag: string, key: keyof ColorTransform) => {
    const el = getElement(colorNode, tag) as XmlNode | null;
    if (el) {
      const val = getNumAttr(el, 'val');
      if (val != null) { (transforms as Record<string, unknown>)[key] = val; hasTransforms = true; }
    }
  };
  tryGet('a:tint', 'tint'); tryGet('a:shade', 'shade'); tryGet('a:alpha', 'alpha');
  tryGet('a:lumMod', 'lumMod'); tryGet('a:lumOff', 'lumOff'); tryGet('a:satMod', 'satMod');
  tryGet('a:satOff', 'satOff'); tryGet('a:hueMod', 'hueMod'); tryGet('a:hueOff', 'hueOff');
  return hasTransforms ? transforms : undefined;
}

export function parseTextBody(txBody: XmlNode): TextBody {
  const bodyPr = getElement(txBody, 'a:bodyPr') as XmlNode | null;
  const paragraphs: TextParagraph[] = [];
  for (const p of getElements(txBody, 'a:p')) paragraphs.push(parseParagraph(p as XmlNode));

  return {
    paragraphs,
    bodyProperties: {
      anchor: bodyPr ? getAttr(bodyPr, 'anchor') as any : 't',
      anchorCtr: bodyPr ? getAttr(bodyPr, 'anchorCtr') === '1' : false,
      wrap: bodyPr ? getAttr(bodyPr, 'wrap') as any : 'square',
      lIns: bodyPr ? getNumAttr(bodyPr, 'lIns') ?? 91440 : 91440,
      tIns: bodyPr ? getNumAttr(bodyPr, 'tIns') ?? 45720 : 45720,
      rIns: bodyPr ? getNumAttr(bodyPr, 'rIns') ?? 91440 : 91440,
      bIns: bodyPr ? getNumAttr(bodyPr, 'bIns') ?? 45720 : 45720,
      rot: bodyPr ? getNumAttr(bodyPr, 'rot') : 0,
    },
  };
}

export function parseParagraph(p: XmlNode): TextParagraph {
  const pPr = getElement(p, 'a:pPr') as XmlNode | null;
  const runs: TextRun[] = [];

  for (const r of getElements(p, 'a:r')) {
    const rNode = r as XmlNode;
    const rPr = getElement(rNode, 'a:rPr') as XmlNode | null;
    runs.push({ text: getText(getElement(rNode, 'a:t')), properties: rPr ? parseRunProperties(rPr) : undefined });
  }

  for (const br of getElements(p, 'a:br')) {
    const rPr = getElement(br as XmlNode, 'a:rPr') as XmlNode | null;
    runs.push({ text: '\n', isLineBreak: true, properties: rPr ? parseRunProperties(rPr) : undefined });
  }

  if (runs.length === 0) {
    for (const fld of getElements(p, 'a:fld')) {
      const fldNode = fld as XmlNode;
      const rPr = getElement(fldNode, 'a:rPr') as XmlNode | null;
      runs.push({ text: getText(getElement(fldNode, 'a:t')) || ' ', properties: rPr ? parseRunProperties(rPr) : undefined });
    }
  }

  if (runs.length === 0) {
    const endParaRPr = getElement(p, 'a:endParaRPr') as XmlNode | null;
    runs.push({ text: '', properties: endParaRPr ? parseRunProperties(endParaRPr) : undefined });
  }

  return { runs, properties: pPr ? parseParagraphProperties(pPr) : undefined };
}

export function parseRunProperties(rPr: XmlNode): RunProperties {
  const latin = getElement(rPr, 'a:latin') as XmlNode | null;
  const ea = getElement(rPr, 'a:ea') as XmlNode | null;
  const cs = getElement(rPr, 'a:cs') as XmlNode | null;

  const solidFill = getElement(rPr, 'a:solidFill') as XmlNode | null;
  const highlightEl = getElement(rPr, 'a:highlight') as XmlNode | null;

  return {
    fontSize: getNumAttr(rPr, 'sz'), bold: getAttr(rPr, 'b') === '1', italic: getAttr(rPr, 'i') === '1',
    underline: getAttr(rPr, 'u') as any, strike: getAttr(rPr, 'strike') as any,
    baseline: getNumAttr(rPr, 'baseline'), spacing: getNumAttr(rPr, 'spc'),
    kern: getNumAttr(rPr, 'kern'), cap: getAttr(rPr, 'cap') as any,
    color: solidFill ? parseColorValue(solidFill) : undefined,
    highlight: highlightEl ? parseColorValue(highlightEl) : undefined,
    latin: latin ? getAttr(latin, 'typeface') : undefined,
    ea: ea ? getAttr(ea, 'typeface') : undefined,
    cs: cs ? getAttr(cs, 'typeface') : undefined,
    fontFamily: latin ? getAttr(latin, 'typeface') : undefined,
  };
}

export function parseParagraphProperties(pPr: XmlNode): ParagraphProperties {
  const buNone = getElement(pPr, 'a:buNone') != null;
  const buChar = getElement(pPr, 'a:buChar') as XmlNode | null;
  const buAutoNum = getElement(pPr, 'a:buAutoNum') as XmlNode | null;
  const buFont = getElement(pPr, 'a:buFont') as XmlNode | null;
  const buClr = getElement(pPr, 'a:buClr') as XmlNode | null;
  const buSzPct = getElement(pPr, 'a:buSzPct') as XmlNode | null;

  let bullet: BulletProperties | undefined;
  if (buNone) bullet = { type: 'none' };
  else if (buChar) bullet = { type: 'char', char: getAttr(buChar, 'char') || '•', fontFamily: buFont ? getAttr(buFont, 'typeface') : undefined, color: buClr ? parseColorValue(buClr) : undefined, fontSize: buSzPct ? getNumAttr(buSzPct, 'val') : undefined };
  else if (buAutoNum) bullet = { type: 'autoNum', autoNumType: getAttr(buAutoNum, 'type'), startAt: getNumAttr(buAutoNum, 'startAt', 1) };

  const lnSpc = getElement(pPr, 'a:lnSpc') as XmlNode | null;
  const spcBef = getElement(pPr, 'a:spcBef') as XmlNode | null;
  const spcAft = getElement(pPr, 'a:spcAft') as XmlNode | null;
  const defRPr = getElement(pPr, 'a:defRPr') as XmlNode | null;

  return {
    alignment: getAttr(pPr, 'algn') as any, level: getNumAttr(pPr, 'lvl'),
    indent: getNumAttr(pPr, 'indent'), marginLeft: getNumAttr(pPr, 'marL'),
    lineSpacing: lnSpc ? parseSpacing(lnSpc) : undefined,
    spaceBefore: spcBef ? parseSpacing(spcBef) : undefined,
    spaceAfter: spcAft ? parseSpacing(spcAft) : undefined,
    bullet, defaultRunProps: defRPr ? parseRunProperties(defRPr) : undefined,
  };
}

export function parseSpacing(spacingNode: XmlNode): { type: 'percentage' | 'points'; value: number } | undefined {
  const spcPct = getElement(spacingNode, 'a:spcPct') as XmlNode | null;
  if (spcPct) return { type: 'percentage', value: getNumAttr(spcPct, 'val', 100000) ?? 100000 };
  const spcPts = getElement(spacingNode, 'a:spcPts') as XmlNode | null;
  if (spcPts) return { type: 'points', value: getNumAttr(spcPts, 'val', 0) ?? 0 };
  return undefined;
}

export function parseBg(cSld: XmlNode): Background | undefined {
  const bg = getElement(cSld, 'p:bg') as XmlNode | null;
  if (!bg) return undefined;
  const bgPr = getElement(bg, 'p:bgPr') as XmlNode | null;
  if (bgPr) return { fill: parseFill(bgPr) };
  const bgRef = getElement(bg, 'p:bgRef') as XmlNode | null;
  if (bgRef) return { fill: { type: 'solid', color: parseColorValue(bgRef) } };
  return undefined;
}

export function getNvId(nvPr: XmlNode | null): string {
  if (!nvPr) return `el_${Math.random().toString(36).substr(2, 9)}`;
  for (const key of ['p:cNvPr', 'p:nvPr']) {
    const cNvPr = getElement(nvPr, key) as XmlNode | null;
    if (cNvPr) { const id = getAttr(cNvPr, 'id'); if (id) return id; }
  }
  const directId = getAttr(nvPr, 'id');
  if (directId) return directId;
  return `el_${Math.random().toString(36).substr(2, 9)}`;
}

export function getNvName(nvPr: XmlNode | null): string | undefined {
  if (!nvPr) return undefined;
  const cNvPr = getElement(nvPr, 'p:cNvPr') as XmlNode | null;
  return cNvPr ? getAttr(cNvPr, 'name') : undefined;
}
