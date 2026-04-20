// Main presentation parser: orchestrates ZIP extraction → XML parsing → data model

import type { Presentation } from '../types/presentation';
import type { Slide } from '../types/slide';
import type { Theme } from '../types/theme';
import { ZipExtractor } from './ZipExtractor';
import { parseXml, getElement, getElements, getAttr, getNumAttr } from './XmlParser';
import { parseRelationships, resolveRelTarget, findRelByType } from './RelationshipParser';
import { parseTheme } from './ThemeParser';
import { parseSlide } from './SlideParser';

type XmlNode = Record<string, unknown>;

/**
 * Parse a .pptx file into a Presentation data model.
 */
export async function parsePptx(
  input: File | ArrayBuffer | Blob
): Promise<Presentation> {
  const zip = new ZipExtractor();
  await zip.load(input);

  // 1. Parse root relationships
  const rootRels = await parseRelationships(zip, '_rels/.rels');
  const presentationRel = findRelByType(rootRels, 'officeDocument');
  const presentationPath = presentationRel?.target || 'ppt/presentation.xml';

  // 2. Parse presentation.xml
  const presXml = await zip.getFileAsText(presentationPath);
  if (!presXml) throw new Error('Could not find presentation.xml');

  const presDoc = parseXml(presXml);
  const presentation = getElement(presDoc, 'p:presentation') as XmlNode | null;
  if (!presentation) throw new Error('Invalid presentation XML');

  // 3. Get slide dimensions
  const sldSz = getElement(presentation, 'p:sldSz') as XmlNode | null;
  const slideWidth = getNumAttr(sldSz, 'cx', 9144000) || 9144000;
  const slideHeight = getNumAttr(sldSz, 'cy', 6858000) || 6858000;

  // 4. Parse presentation relationships
  const presRelsPath = presentationPath.replace('ppt/', 'ppt/_rels/').replace('.xml', '.xml.rels');
  const presRels = await parseRelationships(zip, presRelsPath);

  // 5. Parse theme
  const themeRel = findRelByType(presRels, 'theme');
  let theme: Theme;
  if (themeRel) {
    const themePath = resolveRelTarget(presentationPath, themeRel.target);
    theme = await parseTheme(zip, themePath);
  } else {
    theme = await parseTheme(zip, 'ppt/theme/theme1.xml');
  }

  // 6. Collect media files
  const mediaFiles = new Map<string, string>();
  const allFiles = zip.listFiles();
  for (const filePath of allFiles) {
    if (filePath.startsWith('ppt/media/')) {
      const ext = filePath.split('.').pop()?.toLowerCase() || '';
      const mimeTypes: Record<string, string> = {
        png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
        gif: 'image/gif', svg: 'image/svg+xml', bmp: 'image/bmp',
        tif: 'image/tiff', tiff: 'image/tiff', emf: 'image/emf',
        wmf: 'image/wmf', webp: 'image/webp',
      };
      const mime = mimeTypes[ext] || 'application/octet-stream';
      const base64 = await zip.getFileAsBase64(filePath);
      if (base64) {
        mediaFiles.set(filePath, `data:${mime};base64,${base64}`);
      }
    }
  }

  // 7. Parse slides
  const sldIdLst = getElement(presentation, 'p:sldIdLst') as XmlNode | null;
  const sldIds = sldIdLst ? getElements(sldIdLst, 'p:sldId') : [];

  const slides: Slide[] = [];
  for (let i = 0; i < sldIds.length; i++) {
    const sldId = sldIds[i] as XmlNode;
    const rId = getAttr(sldId, 'r:id') || '';
    const slideRel = presRels.get(rId);
    if (!slideRel) continue;

    const slidePath = resolveRelTarget(presentationPath, slideRel.target);
    const slideXml = await zip.getFileAsText(slidePath);
    if (!slideXml) continue;

    // Parse slide relationships for images
    const slideRelsPath = slidePath.replace('ppt/slides/', 'ppt/slides/_rels/') + '.rels';
    const slideRels = await parseRelationships(zip, slideRelsPath);

    const slide = parseSlide(slideXml, rId, i, slideRels);

    // Resolve image data for each image element
    resolveImageData(slide, slideRels, slidePath, mediaFiles);

    slides.push(slide);
  }

  return {
    slideWidth,
    slideHeight,
    slides,
    theme,
    masters: [],
    layouts: [],
    mediaFiles,
  };
}

/**
 * Walk through slide elements and resolve image data URLs.
 */
function resolveImageData(
  slide: Slide,
  rels: Map<string, { id: string; type: string; target: string }>,
  slidePath: string,
  mediaFiles: Map<string, string>
): void {
  for (const el of slide.elements) {
    if (el.type === 'image') {
      const rel = rels.get(el.imageRelId);
      if (rel) {
        const imagePath = resolveRelTarget(slidePath, rel.target);
        el.imageData = mediaFiles.get(imagePath);
      }
    } else if (el.type === 'group') {
      // Recurse into groups
      const fakeSlide: Slide = { id: '', index: 0, elements: el.children };
      resolveImageData(fakeSlide, rels, slidePath, mediaFiles);
    }
  }
}
