// Unit conversion utilities for OOXML EMU → CSS units

const EMU_PER_INCH = 914400;
const EMU_PER_POINT = 12700;
const DPI = 96;
const EMU_PER_PX = EMU_PER_INCH / DPI; // 9525

/**
 * Convert EMU (English Metric Units) to pixels at 96 DPI.
 */
export function emuToPx(emu: number): number {
  return Math.round((emu / EMU_PER_PX) * 100) / 100;
}

/**
 * Convert EMU to points.
 */
export function emuToPt(emu: number): number {
  return emu / EMU_PER_POINT;
}

/**
 * Convert points to pixels (at 96 DPI: 1pt = 1.333px).
 */
export function ptToPx(pt: number): number {
  return Math.round((pt * DPI / 72) * 100) / 100;
}

/**
 * Font sizes in OOXML are in 100ths of a point.
 * Convert to CSS px.
 */
export function hundredthPtToPx(hpt: number): number {
  const pt = hpt / 100;
  return ptToPx(pt);
}

/**
 * Font sizes in OOXML are in 100ths of a point.
 * Convert to CSS pt.
 */
export function hundredthPtToPt(hpt: number): number {
  return hpt / 100;
}

/**
 * OOXML angles are in 60,000ths of a degree.
 * Convert to CSS degrees.
 */
export function angleToDeg(angle: number): number {
  return angle / 60000;
}

/**
 * Convert percentage values stored as 1000ths (e.g. 50000 = 50%).
 */
export function thousandthToPercent(val: number): number {
  return val / 1000;
}

/**
 * Convert OOXML line spacing values.
 * Percentage: 100000 = 100% (single spacing)
 * Points: value in 100ths of a point
 */
export function lineSpacingToCss(type: 'percentage' | 'points', value: number): string {
  if (type === 'percentage') {
    return `${(value / 100000) * 1.2}`; // normalize: 100% = 1.2 line-height
  }
  return `${hundredthPtToPx(value)}px`;
}

/**
 * Convert spacing before/after to CSS px.
 */
export function spacingToPx(type: 'percentage' | 'points', value: number, fontSize: number): number {
  if (type === 'points') {
    return hundredthPtToPx(value);
  }
  // Percentage of font size
  return (value / 100000) * fontSize;
}
