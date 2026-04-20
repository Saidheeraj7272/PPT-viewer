// Relationship parser: resolve rId references to file paths

import type { ZipExtractor } from './ZipExtractor';
import { parseXml, getElements, getAttr } from './XmlParser';

export interface Relationship {
  id: string;
  type: string;
  target: string;
}

/**
 * Parse a .rels file and return a map of rId → Relationship.
 */
export async function parseRelationships(
  zip: ZipExtractor,
  relsPath: string
): Promise<Map<string, Relationship>> {
  const map = new Map<string, Relationship>();
  const xml = await zip.getFileAsText(relsPath);
  if (!xml) return map;

  const doc = parseXml(xml);
  const rels = getElements(doc, 'Relationships.Relationship');

  for (const rel of rels) {
    const id = getAttr(rel, 'Id');
    const type = getAttr(rel, 'Type') || '';
    const target = getAttr(rel, 'Target') || '';
    if (id) {
      map.set(id, { id, type, target });
    }
  }

  return map;
}

/**
 * Resolve a relationship target to a full path within the ZIP.
 */
export function resolveRelTarget(basePath: string, target: string): string {
  if (target.startsWith('/')) return target.substring(1);

  // Get the directory of the base path
  const baseDir = basePath.substring(0, basePath.lastIndexOf('/') + 1);

  // Handle relative paths with ../
  let resolved = baseDir + target;
  while (resolved.includes('../')) {
    resolved = resolved.replace(/[^/]+\/\.\.\//g, '');
  }
  return resolved;
}

/**
 * Get the relationship for a specific type.
 */
export function findRelByType(
  rels: Map<string, Relationship>,
  typeSubstring: string
): Relationship | undefined {
  for (const rel of rels.values()) {
    if (rel.type.includes(typeSubstring)) return rel;
  }
  return undefined;
}
