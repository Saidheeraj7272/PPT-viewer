// Font resolution: theme font references → actual font families

import type { FontScheme } from '../types/theme';

/**
 * Windows → Web font substitution map.
 * PowerPoint files commonly reference fonts not available on the web.
 */
const FONT_SUBSTITUTIONS: Record<string, string> = {
  'Calibri': "'Calibri', 'Carlito', 'Arial', sans-serif",
  'Calibri Light': "'Calibri Light', 'Carlito', 'Arial', sans-serif",
  'Cambria': "'Cambria', 'Caladea', 'Georgia', serif",
  'Cambria Math': "'Cambria Math', 'STIX Two Math', serif",
  'Arial': "'Arial', 'Liberation Sans', sans-serif",
  'Arial Black': "'Arial Black', 'Liberation Sans', sans-serif",
  'Times New Roman': "'Times New Roman', 'Liberation Serif', serif",
  'Courier New': "'Courier New', 'Liberation Mono', monospace",
  'Verdana': "'Verdana', 'DejaVu Sans', sans-serif",
  'Georgia': "'Georgia', 'Liberation Serif', serif",
  'Tahoma': "'Tahoma', 'DejaVu Sans', sans-serif",
  'Trebuchet MS': "'Trebuchet MS', 'Liberation Sans', sans-serif",
  'Comic Sans MS': "'Comic Sans MS', 'Comic Neue', cursive",
  'Impact': "'Impact', 'Anton', sans-serif",
  'Segoe UI': "'Segoe UI', system-ui, sans-serif",
  'Consolas': "'Consolas', 'Liberation Mono', monospace",
  'Palatino Linotype': "'Palatino Linotype', 'Palatino', serif",
  'Book Antiqua': "'Book Antiqua', 'Palatino', serif",
  'Garamond': "'Garamond', 'EB Garamond', serif",
  'Century Gothic': "'Century Gothic', 'URW Gothic', sans-serif",
  'Franklin Gothic Medium': "'Franklin Gothic Medium', 'Libre Franklin', sans-serif",
};

/**
 * Resolve a font family from OOXML to a CSS font-family string.
 * Handles theme font references (+mj-lt, +mn-lt) and substitutions.
 */
export function resolveFont(
  fontName: string | undefined,
  fontScheme: FontScheme | undefined
): string {
  if (!fontName) {
    return "'Calibri', 'Arial', sans-serif";
  }

  // Theme font references
  if (fontName === '+mj-lt' || fontName === '+mj-ea' || fontName === '+mj-cs') {
    if (!fontScheme) return "'Arial', sans-serif";
    const key = fontName === '+mj-lt' ? 'latin' :
                fontName === '+mj-ea' ? 'ea' : 'cs';
    return resolveFont(fontScheme.majorFont[key].typeface, undefined);
  }

  if (fontName === '+mn-lt' || fontName === '+mn-ea' || fontName === '+mn-cs') {
    if (!fontScheme) return "'Arial', sans-serif";
    const key = fontName === '+mn-lt' ? 'latin' :
                fontName === '+mn-ea' ? 'ea' : 'cs';
    return resolveFont(fontScheme.minorFont[key].typeface, undefined);
  }

  // Check substitution map
  if (FONT_SUBSTITUTIONS[fontName]) {
    return FONT_SUBSTITUTIONS[fontName];
  }

  // Fallback: use the font name directly with a sans-serif fallback
  return `'${fontName}', sans-serif`;
}

/**
 * Get the CSS font-weight from OOXML bold property.
 */
export function getFontWeight(bold?: boolean): string {
  return bold ? '700' : '400';
}

/**
 * Get CSS font-style from OOXML italic property.
 */
export function getFontStyle(italic?: boolean): string {
  return italic ? 'italic' : 'normal';
}

/**
 * Get CSS text-decoration from OOXML underline and strikethrough.
 */
export function getTextDecoration(
  underline?: string,
  strike?: string
): string {
  const parts: string[] = [];
  if (underline && underline !== 'none') {
    parts.push('underline');
  }
  if (strike && strike !== 'noStrike') {
    parts.push('line-through');
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}
