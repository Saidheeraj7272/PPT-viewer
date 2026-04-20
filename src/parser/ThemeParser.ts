// Theme parser: extract color scheme, font scheme from theme1.xml

import type { Theme, ColorScheme, FontScheme, FontInfo } from '../types/theme';
import type { ZipExtractor } from './ZipExtractor';
import { parseXml, getElement, getAttr } from './XmlParser';

/**
 * Parse a theme XML file and extract the color and font schemes.
 */
export async function parseTheme(
  zip: ZipExtractor,
  themePath: string
): Promise<Theme> {
  const xml = await zip.getFileAsText(themePath);
  if (!xml) return getDefaultTheme();

  const doc = parseXml(xml);
  const themeEl = getElement(doc, 'a:theme') as Record<string, unknown> | null;
  if (!themeEl) return getDefaultTheme();

  const themeElements = getElement(themeEl, 'a:themeElements') as Record<string, unknown> | null;
  if (!themeElements) return getDefaultTheme();

  const colorScheme = parseColorScheme(themeElements);
  const fontScheme = parseFontScheme(themeElements);

  return {
    name: getAttr(themeEl, 'name') || 'Default',
    colorScheme,
    fontScheme,
  };
}

function parseColorScheme(themeElements: Record<string, unknown>): ColorScheme {
  const clrScheme = getElement(themeElements, 'a:clrScheme') as Record<string, unknown> | null;
  if (!clrScheme) return getDefaultColorScheme();

  const getColor = (name: string): string => {
    const el = getElement(clrScheme, name) as Record<string, unknown> | null;
    if (!el) return '000000';

    // Try srgbClr first
    const srgb = getElement(el, 'a:srgbClr') as Record<string, unknown> | null;
    if (srgb) {
      return getAttr(srgb, 'val') || '000000';
    }

    // Try sysClr
    const sys = getElement(el, 'a:sysClr') as Record<string, unknown> | null;
    if (sys) {
      return getAttr(sys, 'lastClr') || getAttr(sys, 'val') || '000000';
    }

    return '000000';
  };

  return {
    dk1: getColor('a:dk1'),
    dk2: getColor('a:dk2'),
    lt1: getColor('a:lt1'),
    lt2: getColor('a:lt2'),
    accent1: getColor('a:accent1'),
    accent2: getColor('a:accent2'),
    accent3: getColor('a:accent3'),
    accent4: getColor('a:accent4'),
    accent5: getColor('a:accent5'),
    accent6: getColor('a:accent6'),
    hlink: getColor('a:hlink'),
    folHlink: getColor('a:folHlink'),
  };
}

function parseFontScheme(themeElements: Record<string, unknown>): FontScheme {
  const fntScheme = getElement(themeElements, 'a:fontScheme') as Record<string, unknown> | null;
  if (!fntScheme) return getDefaultFontScheme();

  const parseFont = (path: string): FontInfo => {
    const fontEl = getElement(fntScheme, path) as Record<string, unknown> | null;
    if (!fontEl) return { typeface: 'Arial' };

    const latin = getElement(fontEl, 'a:latin') as Record<string, unknown> | null;
    return {
      typeface: (latin && getAttr(latin, 'typeface')) || 'Arial',
    };
  };

  const parseScriptFonts = (basePath: string) => ({
    latin: parseFont(basePath),
    ea: (() => {
      const fontEl = getElement(fntScheme, basePath.replace('a:latin', '')) as Record<string, unknown> | null;
      if (!fontEl) return { typeface: '' };
      const ea = getElement(fontEl, 'a:ea') as Record<string, unknown> | null;
      return { typeface: ea ? (getAttr(ea, 'typeface') || '') : '' };
    })(),
    cs: (() => {
      const fontEl = getElement(fntScheme, basePath.replace('a:latin', '')) as Record<string, unknown> | null;
      if (!fontEl) return { typeface: '' };
      const cs = getElement(fontEl, 'a:cs') as Record<string, unknown> | null;
      return { typeface: cs ? (getAttr(cs, 'typeface') || '') : '' };
    })(),
  });

  const majorFont = (() => {
    const majorEl = getElement(fntScheme, 'a:majorFont') as Record<string, unknown> | null;
    if (!majorEl) return { latin: { typeface: 'Calibri Light' }, ea: { typeface: '' }, cs: { typeface: '' } };
    const latin = getElement(majorEl, 'a:latin') as Record<string, unknown> | null;
    const ea = getElement(majorEl, 'a:ea') as Record<string, unknown> | null;
    const cs = getElement(majorEl, 'a:cs') as Record<string, unknown> | null;
    return {
      latin: { typeface: latin ? (getAttr(latin, 'typeface') || 'Calibri Light') : 'Calibri Light' },
      ea: { typeface: ea ? (getAttr(ea, 'typeface') || '') : '' },
      cs: { typeface: cs ? (getAttr(cs, 'typeface') || '') : '' },
    };
  })();

  const minorFont = (() => {
    const minorEl = getElement(fntScheme, 'a:minorFont') as Record<string, unknown> | null;
    if (!minorEl) return { latin: { typeface: 'Calibri' }, ea: { typeface: '' }, cs: { typeface: '' } };
    const latin = getElement(minorEl, 'a:latin') as Record<string, unknown> | null;
    const ea = getElement(minorEl, 'a:ea') as Record<string, unknown> | null;
    const cs = getElement(minorEl, 'a:cs') as Record<string, unknown> | null;
    return {
      latin: { typeface: latin ? (getAttr(latin, 'typeface') || 'Calibri') : 'Calibri' },
      ea: { typeface: ea ? (getAttr(ea, 'typeface') || '') : '' },
      cs: { typeface: cs ? (getAttr(cs, 'typeface') || '') : '' },
    };
  })();

  // cleanup unused
  void parseScriptFonts;

  return {
    name: getAttr(fntScheme, 'name') || 'Default',
    majorFont,
    minorFont,
  };
}

function getDefaultColorScheme(): ColorScheme {
  return {
    dk1: '000000', dk2: '44546A',
    lt1: 'FFFFFF', lt2: 'E7E6E6',
    accent1: '4472C4', accent2: 'ED7D31',
    accent3: 'A5A5A5', accent4: 'FFC000',
    accent5: '5B9BD5', accent6: '70AD47',
    hlink: '0563C1', folHlink: '954F72',
  };
}

function getDefaultFontScheme(): FontScheme {
  return {
    name: 'Office',
    majorFont: {
      latin: { typeface: 'Calibri Light' },
      ea: { typeface: '' },
      cs: { typeface: '' },
    },
    minorFont: {
      latin: { typeface: 'Calibri' },
      ea: { typeface: '' },
      cs: { typeface: '' },
    },
  };
}

function getDefaultTheme(): Theme {
  return {
    name: 'Default',
    colorScheme: getDefaultColorScheme(),
    fontScheme: getDefaultFontScheme(),
  };
}
