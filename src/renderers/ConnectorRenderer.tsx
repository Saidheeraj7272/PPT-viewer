// Connector renderer: renders lines/connectors as SVG

import React from 'react';
import type { ConnectorElement } from '../types/elements';
import type { ColorScheme } from '../types/theme';
import { emuToPx, angleToDeg } from '../utils/unitConverter';
import { resolveColor } from '../utils/colorResolver';
// import { getDashStyle } from '../utils/geometryResolver';

interface ConnectorRendererProps {
  element: ConnectorElement;
  colorScheme: ColorScheme;
  zIndex?: number;
}

export const ConnectorRenderer: React.FC<ConnectorRendererProps> = ({
  element,
  colorScheme,
  zIndex,
}) => {
  const { transform } = element;
  const width = emuToPx(transform.cx) || 1;
  const height = emuToPx(transform.cy) || 1;
  const left = emuToPx(transform.x);
  const top = emuToPx(transform.y);

  const transforms: string[] = [];
  if (transform.rot) transforms.push(`rotate(${angleToDeg(transform.rot)}deg)`);
  if (transform.flipH) transforms.push('scaleX(-1)');
  if (transform.flipV) transforms.push('scaleY(-1)');

  // Line styling
  const lineWidth = element.outline?.width ? emuToPx(element.outline.width) : 1;
  const lineColor = element.outline?.fill?.type === 'solid'
    ? resolveColor(element.outline.fill.color, colorScheme)
    : '#000000';
 // const _dashStyle = getDashStyle(element.outline?.dashStyle);

  // SVG dash array
  const strokeDasharray = (() => {
    switch (element.outline?.dashStyle) {
      case 'dash': return `${lineWidth * 4} ${lineWidth * 3}`;
      case 'dot':
      case 'sysDot': return `${lineWidth} ${lineWidth * 2}`;
      case 'dashDot': return `${lineWidth * 4} ${lineWidth * 2} ${lineWidth} ${lineWidth * 2}`;
      default: return undefined;
    }
  })();

  const svgStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    transform: transforms.length > 0 ? transforms.join(' ') : undefined,
    overflow: 'visible',
    zIndex,
  };

  // Arrow marker IDs
  const markerId = `arrow_${element.id}`;
  const isCurved = typeof element.geometry === 'string' && element.geometry.toLowerCase().includes('curved');

  return (
    <svg style={svgStyle} data-element-id={element.id}>
      <defs>
        {element.endArrow?.type && element.endArrow.type !== 'none' && (
          <marker
            id={`${markerId}_end`}
            markerWidth="10"
            markerHeight="7"
            refX="10"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill={lineColor} />
          </marker>
        )}
        {element.startArrow?.type && element.startArrow.type !== 'none' && (
          <marker
            id={`${markerId}_start`}
            markerWidth="10"
            markerHeight="7"
            refX="0"
            refY="3.5"
            orient="auto"
          >
            <polygon points="10 0, 0 3.5, 10 7" fill={lineColor} />
          </marker>
        )}
      </defs>
      {isCurved ? (
        <path
          d={`M 0 0 C ${width * 0.5} 0, ${width * 0.5} ${height}, ${width} ${height}`}
          fill="none"
          stroke={lineColor}
          strokeWidth={Math.max(lineWidth, 0.5)}
          strokeDasharray={strokeDasharray}
          markerEnd={element.endArrow?.type && element.endArrow.type !== 'none' ? `url(#${markerId}_end)` : undefined}
          markerStart={element.startArrow?.type && element.startArrow.type !== 'none' ? `url(#${markerId}_start)` : undefined}
        />
      ) : (
        <line
          x1={0}
          y1={0}
          x2={width}
          y2={height}
          stroke={lineColor}
          strokeWidth={Math.max(lineWidth, 0.5)}
          strokeDasharray={strokeDasharray}
          markerEnd={element.endArrow?.type && element.endArrow.type !== 'none' ? `url(#${markerId}_end)` : undefined}
          markerStart={element.startArrow?.type && element.startArrow.type !== 'none' ? `url(#${markerId}_start)` : undefined}
        />
      )}
    </svg>
  );
};

export default ConnectorRenderer;
