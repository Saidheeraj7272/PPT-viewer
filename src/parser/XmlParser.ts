// XML parsing wrapper using fast-xml-parser with OOXML-specific config

import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  isArray: (_name: string, jPathOrMatcher: any) => {
    const _jpath = typeof jPathOrMatcher === 'string' ? jPathOrMatcher : '';
    // Force certain elements to always be arrays for consistent access
    const arrayPaths = [
      'p:sld.p:cSld.p:spTree.p:sp',
      'p:sld.p:cSld.p:spTree.p:pic',
      'p:sld.p:cSld.p:spTree.p:grpSp',
      'p:sld.p:cSld.p:spTree.p:cxnSp',
      'p:sld.p:cSld.p:spTree.p:graphicFrame',
      'a:p', 'a:r', 'a:br',
      'a:tbl.a:tr', 'a:tr.a:tc',
      'a:gradFill.a:gsLst.a:gs',
    ];
    if (arrayPaths.some(p => _jpath.endsWith(p))) return true;
    return false;
  },
  stopNodes: [],
  parseTagValue: true,
  trimValues: false,
  processEntities: true,
  allowBooleanAttributes: true,
});

/**
 * Parse XML string into a JS object.
 */
export function parseXml(xml: string): Record<string, unknown> {
  return parser.parse(xml) as Record<string, unknown>;
}

// ─── Helper accessors ───────────────────────────

type XmlNode = Record<string, unknown>;

/**
 * Safely get a nested element from an XML node.
 * Supports dot-notation paths like 'p:spTree.p:sp'
 */
export function getElement(node: unknown, path: string): unknown | null {
  if (!node || typeof node !== 'object') return null;
  const parts = path.split('.');
  let current: unknown = node;
  for (const part of parts) {
    if (!current || typeof current !== 'object') return null;
    current = (current as XmlNode)[part];
  }
  return current ?? null;
}

/**
 * Get an element as an array (wraps single items).
 */
export function getElements(node: unknown, path: string): unknown[] {
  const el = getElement(node, path);
  if (el == null) return [];
  return Array.isArray(el) ? el : [el];
}

/**
 * Get an attribute value from a node.
 */
export function getAttr(node: unknown, attr: string): string | undefined {
  if (!node || typeof node !== 'object') return undefined;
  return (node as XmlNode)[`@_${attr}`] as string | undefined;
}

/**
 * Get text content from a node.
 */
export function getText(node: unknown): string {
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (typeof node === 'object' && '#text' in (node as XmlNode)) {
    return String((node as XmlNode)['#text']);
  }
  return '';
}

/**
 * Get numeric attribute, with optional default.
 */
export function getNumAttr(node: unknown, attr: string, defaultVal?: number): number | undefined {
  const val = getAttr(node, attr);
  if (val == null) return defaultVal;
  const num = Number(val);
  return isNaN(num) ? defaultVal : num;
}

/**
 * Check if an attribute exists and equals a specific value.
 */
export function attrEquals(node: unknown, attr: string, value: string): boolean {
  return getAttr(node, attr) === value;
}
