// Color resolution utilities: scheme colors → hex, color transforms

import type { ColorValue, ColorScheme, ColorTransform } from '../types/theme';

/**
 * Resolve a ColorValue to a CSS-compatible hex/rgba color string.
 */
export function resolveColor(color: ColorValue | undefined, scheme: ColorScheme): string {
  if (!color) return 'transparent';

  let hex: string;

  switch (color.type) {
    case 'srgb':
      hex = color.value;
      break;
    case 'scheme':
      hex = resolveSchemeColor(color.value, scheme);
      break;
    case 'preset':
      hex = resolvePresetColor(color.value);
      break;
    case 'system':
      hex = resolveSystemColor(color.value);
      break;
    case 'hsl':
      hex = color.value; // already processed during parsing
      break;
    default:
      return '#000000';
  }

  if (color.transforms) {
    return applyColorTransforms(hex, color.transforms);
  }

  return `#${hex}`;
}

/**
 * Map OOXML scheme color names to the theme's color scheme.
 */
function resolveSchemeColor(name: string, scheme: ColorScheme): string {
  const map: Record<string, string> = {
    dk1: scheme.dk1,
    dk2: scheme.dk2,
    lt1: scheme.lt1,
    lt2: scheme.lt2,
    accent1: scheme.accent1,
    accent2: scheme.accent2,
    accent3: scheme.accent3,
    accent4: scheme.accent4,
    accent5: scheme.accent5,
    accent6: scheme.accent6,
    hlink: scheme.hlink,
    folHlink: scheme.folHlink,
    // Common aliases
    tx1: scheme.dk1,  // text 1 = dark 1
    tx2: scheme.dk2,  // text 2 = dark 2
    bg1: scheme.lt1,  // background 1 = light 1
    bg2: scheme.lt2,  // background 2 = light 2
    phClr: scheme.accent1, // placeholder color
  };
  return map[name] || '000000';
}

/**
 * Resolve preset color names to hex values.
 */
function resolvePresetColor(name: string): string {
  const presets: Record<string, string> = {
    aliceBlue: 'F0F8FF', antiqueWhite: 'FAEBD7', aqua: '00FFFF',
    aquamarine: '7FFFD4', azure: 'F0FFFF', beige: 'F5F5DC',
    bisque: 'FFE4C4', black: '000000', blanchedAlmond: 'FFEBCD',
    blue: '0000FF', blueViolet: '8A2BE2', brown: 'A52A2A',
    burlyWood: 'DEB887', cadetBlue: '5F9EA0', chartreuse: '7FFF00',
    chocolate: 'D2691E', coral: 'FF7F50', cornflowerBlue: '6495ED',
    cornsilk: 'FFF8DC', crimson: 'DC143C', cyan: '00FFFF',
    darkBlue: '00008B', darkCyan: '008B8B', darkGoldenrod: 'B8860B',
    darkGray: 'A9A9A9', darkGreen: '006400', darkKhaki: 'BDB76B',
    darkMagenta: '8B008B', darkOliveGreen: '556B2F', darkOrange: 'FF8C00',
    darkOrchid: '9932CC', darkRed: '8B0000', darkSalmon: 'E9967A',
    darkSeaGreen: '8FBC8F', darkSlateBlue: '483D8B', darkSlateGray: '2F4F4F',
    darkTurquoise: '00CED1', darkViolet: '9400D3', deepPink: 'FF1493',
    deepSkyBlue: '00BFFF', dimGray: '696969', dodgerBlue: '1E90FF',
    firebrick: 'B22222', floralWhite: 'FFFAF0', forestGreen: '228B22',
    fuchsia: 'FF00FF', gainsboro: 'DCDCDC', ghostWhite: 'F8F8FF',
    gold: 'FFD700', goldenrod: 'DAA520', gray: '808080',
    green: '008000', greenYellow: 'ADFF2F', honeydew: 'F0FFF0',
    hotPink: 'FF69B4', indianRed: 'CD5C5C', indigo: '4B0082',
    ivory: 'FFFFF0', khaki: 'F0E68C', lavender: 'E6E6FA',
    lavenderBlush: 'FFF0F5', lawnGreen: '7CFC00', lemonChiffon: 'FFFACD',
    lightBlue: 'ADD8E6', lightCoral: 'F08080', lightCyan: 'E0FFFF',
    lightGoldenrodYellow: 'FAFAD2', lightGray: 'D3D3D3', lightGreen: '90EE90',
    lightPink: 'FFB6C1', lightSalmon: 'FFA07A', lightSeaGreen: '20B2AA',
    lightSkyBlue: '87CEFA', lightSlateGray: '778899', lightSteelBlue: 'B0C4DE',
    lightYellow: 'FFFFE0', lime: '00FF00', limeGreen: '32CD32',
    linen: 'FAF0E6', magenta: 'FF00FF', maroon: '800000',
    mediumAquamarine: '66CDAA', mediumBlue: '0000CD', mediumOrchid: 'BA55D3',
    mediumPurple: '9370DB', mediumSeaGreen: '3CB371', mediumSlateBlue: '7B68EE',
    mediumSpringGreen: '00FA9A', mediumTurquoise: '48D1CC',
    mediumVioletRed: 'C71585', midnightBlue: '191970', mintCream: 'F5FFFA',
    mistyRose: 'FFE4E1', moccasin: 'FFE4B5', navajoWhite: 'FFDEAD',
    navy: '000080', oldLace: 'FDF5E6', olive: '808000',
    oliveDrab: '6B8E23', orange: 'FFA500', orangeRed: 'FF4500',
    orchid: 'DA70D6', paleGoldenrod: 'EEE8AA', paleGreen: '98FB98',
    paleTurquoise: 'AFEEEE', paleVioletRed: 'DB7093', papayaWhip: 'FFEFD5',
    peachPuff: 'FFDAB9', peru: 'CD853F', pink: 'FFC0CB',
    plum: 'DDA0DD', powderBlue: 'B0E0E6', purple: '800080',
    red: 'FF0000', rosyBrown: 'BC8F8F', royalBlue: '4169E1',
    saddleBrown: '8B4513', salmon: 'FA8072', sandyBrown: 'F4A460',
    seaGreen: '2E8B57', seaShell: 'FFF5EE', sienna: 'A0522D',
    silver: 'C0C0C0', skyBlue: '87CEEB', slateBlue: '6A5ACD',
    slateGray: '708090', snow: 'FFFAFA', springGreen: '00FF7F',
    steelBlue: '4682B4', tan: 'D2B48C', teal: '008080',
    thistle: 'D8BFD8', tomato: 'FF6347', turquoise: '40E0D0',
    violet: 'EE82EE', wheat: 'F5DEB3', white: 'FFFFFF',
    whiteSmoke: 'F5F5F5', yellow: 'FFFF00', yellowGreen: '9ACD32',
  };
  return presets[name] || '000000';
}

/**
 * Resolve system colors (Windows system colors).
 */
function resolveSystemColor(name: string): string {
  const sys: Record<string, string> = {
    windowText: '000000',
    window: 'FFFFFF',
    buttonFace: 'F0F0F0',
    buttonText: '000000',
    highlight: '0078D7',
    highlightText: 'FFFFFF',
    grayText: '6D6D6D',
    captionText: '000000',
  };
  return sys[name] || '000000';
}

/**
 * Apply color transforms (tint, shade, alpha, luminance, saturation).
 */
function applyColorTransforms(hex: string, transforms: ColorTransform): string {
  let [r, g, b] = hexToRgb(hex);
  let alpha = 1;

  if (transforms.tint != null) {
    const tintFactor = transforms.tint / 100000;
    r = Math.round(r + (255 - r) * tintFactor);
    g = Math.round(g + (255 - g) * tintFactor);
    b = Math.round(b + (255 - b) * tintFactor);
  }

  if (transforms.shade != null) {
    const shadeFactor = transforms.shade / 100000;
    r = Math.round(r * shadeFactor);
    g = Math.round(g * shadeFactor);
    b = Math.round(b * shadeFactor);
  }

  if (transforms.lumMod != null || transforms.lumOff != null) {
    let [h, s, l] = rgbToHsl(r, g, b);
    if (transforms.lumMod != null) {
      l = l * (transforms.lumMod / 100000);
    }
    if (transforms.lumOff != null) {
      l = l + (transforms.lumOff / 100000);
    }
    l = Math.max(0, Math.min(1, l));
    [r, g, b] = hslToRgb(h, s, l);
  }

  if (transforms.satMod != null) {
    const [h, s, l] = rgbToHsl(r, g, b);
    const newS = Math.max(0, Math.min(1, s * (transforms.satMod / 100000)));
    [r, g, b] = hslToRgb(h, newS, l);
  }

  if (transforms.alpha != null) {
    alpha = transforms.alpha / 100000;
  }

  if (alpha < 1) {
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
  }
  return `#${rgbToHex(r, g, b)}`;
}

// ─── Color math helpers ───────────────────────

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return [r, g, b].map(c =>
    Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')
  ).join('');
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
    case g: h = ((b - r) / d + 2) / 6; break;
    case b: h = ((r - g) / d + 4) / 6; break;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1/3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1/3) * 255),
  ];
}
