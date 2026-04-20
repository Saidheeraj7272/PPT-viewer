// Geometry utilities: preset shape → CSS clip-path / SVG path

import type { PresetGeometry } from '../types/elements';

/**
 * Map preset geometries to CSS clip-path polygons or border-radius values.
 * Returns an object with CSS properties to apply to the shape div.
 */
export function getGeometryStyles(
  geometry: PresetGeometry | undefined,
  width: number,
  height: number
): React.CSSProperties {
  if (!geometry) return {};

  switch (geometry) {
    case 'rect':
    case 'flowChartProcess':
      return {}; // simple rectangle, no clip needed

    case 'roundRect':
      return { borderRadius: `${Math.min(width, height) * 0.1667}px` };

    case 'ellipse':
    case 'oval':
    case 'circle':
      return { borderRadius: '50%' };

    case 'triangle':
      return {
        clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
        borderRadius: '0',
      };

    case 'rtTriangle':
      return {
        clipPath: 'polygon(0% 0%, 100% 100%, 0% 100%)',
      };

    case 'diamond':
    case 'flowChartDecision':
      return {
        clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
      };

    case 'parallelogram':
      return {
        clipPath: 'polygon(15% 0%, 100% 0%, 85% 100%, 0% 100%)',
      };

    case 'trapezoid':
      return {
        clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)',
      };

    case 'pentagon':
      return {
        clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
      };

    case 'hexagon':
      return {
        clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
      };

    case 'octagon':
      return {
        clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
      };

    case 'star4':
      return {
        clipPath: 'polygon(50% 0%, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0% 50%, 37% 37%)',
      };

    case 'star5':
      return {
        clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
      };

    case 'rightArrow':
      return {
        clipPath: 'polygon(0% 20%, 70% 20%, 70% 0%, 100% 50%, 70% 100%, 70% 80%, 0% 80%)',
      };

    case 'leftArrow':
      return {
        clipPath: 'polygon(30% 0%, 30% 20%, 100% 20%, 100% 80%, 30% 80%, 30% 100%, 0% 50%)',
      };

    case 'upArrow':
      return {
        clipPath: 'polygon(50% 0%, 100% 30%, 80% 30%, 80% 100%, 20% 100%, 20% 30%, 0% 30%)',
      };

    case 'downArrow':
      return {
        clipPath: 'polygon(20% 0%, 80% 0%, 80% 70%, 100% 70%, 50% 100%, 0% 70%, 20% 70%)',
      };

    case 'chevron':
      return {
        clipPath: 'polygon(0% 0%, 85% 0%, 100% 50%, 85% 100%, 0% 100%, 15% 50%)',
      };

    case 'homePlate':
      return {
        clipPath: 'polygon(0% 0%, 85% 0%, 100% 50%, 85% 100%, 0% 100%)',
      };

    case 'heart':
      return {
        clipPath: 'polygon(50% 100%, 2% 35%, 2% 18%, 12% 2%, 30% 0%, 50% 15%, 70% 0%, 88% 2%, 98% 18%, 98% 35%)',
      };

    case 'cloud':
      return { borderRadius: '50% / 40%' };

    case 'donut':
      return { borderRadius: '50%' };

    case 'can':
      return { borderRadius: `${width * 0.05}px / ${height * 0.15}px` };

    case 'foldedCorner':
      return {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 85%, 85% 100%, 0% 100%)',
      };

    case 'frame':
      return { border: `${Math.min(width, height) * 0.1}px solid`, boxSizing: 'border-box' as const };

    case 'plaque':
      return {
        borderRadius: `${Math.min(width, height) * 0.1667}px`,
      };

    case 'flowChartTerminator':
      return {
        borderRadius: `${height / 2}px`,
      };

    case 'flowChartDocument':
      return {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 85%, 85% 100%, 50% 90%, 15% 100%, 0% 85%)',
      };

    case 'flowChartInputOutput':
      return {
        clipPath: 'polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)',
      };

    case 'wedgeRoundRectCallout':
    case 'wedgeRectCallout':
    case 'wedgeEllipseCallout':
    case 'callout1':
    case 'callout2':
    case 'callout3':
      // Callouts - render as rounded rect for now
      return { borderRadius: `${Math.min(width, height) * 0.08}px` };

    case 'bracketPair':
      return {
        border: '2px solid',
        borderRadius: `${Math.min(width, height) * 0.15}px`,
        background: 'transparent',
      };

    case 'bracePair':
      return {
        border: '2px solid',
        borderRadius: `${Math.min(width, height) * 0.2}px`,
        background: 'transparent',
      };

    case 'pie':
    case 'arc':
    case 'blockArc':
      return { borderRadius: '50%' };

    default:
      // For any unrecognized geometry, render as rectangle
      return {};
  }
}

/**
 * Map dash style names to CSS border-style or SVG stroke-dasharray.
 */
export function getDashStyle(dash?: string): string {
  switch (dash) {
    case 'dash': return 'dashed';
    case 'dot':
    case 'sysDot': return 'dotted';
    case 'dashDot':
    case 'lgDashDot': return 'dashed';
    case 'solid':
    default: return 'solid';
  }
}
