// Shape renderer: positioned shapes with geometry, fill, outline, and text

import React from 'react';
import type { ShapeElement } from '../types/elements';
import type { ColorScheme, FontScheme } from '../types/theme';
import { emuToPx, angleToDeg } from '../utils/unitConverter';
import { resolveColor } from '../utils/colorResolver';
import { getGeometryStyles, getDashStyle } from '../utils/geometryResolver';
import { getFillStyle } from './BackgroundRenderer';
import { TextRenderer } from './TextRenderer';

interface ShapeRendererProps {
  element: ShapeElement;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
  zIndex?: number;
}

export const ShapeRenderer: React.FC<ShapeRendererProps> = ({
  element,
  colorScheme,
  fontScheme,
  zIndex,
}) => {
  if (element.hidden) return null;

  const { transform } = element;
  const width = emuToPx(transform.cx);
  const height = emuToPx(transform.cy);
  const left = emuToPx(transform.x);
  const top = emuToPx(transform.y);

  // Build transform string
  const transforms: string[] = [];
  if (transform.rot) transforms.push(`rotate(${angleToDeg(transform.rot)}deg)`);
  if (transform.flipH) transforms.push('scaleX(-1)');
  if (transform.flipV) transforms.push('scaleY(-1)');

  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    transform: transforms.length > 0 ? transforms.join(' ') : undefined,
    overflow: 'visible',
    boxSizing: 'border-box',
    zIndex,
  };

  // Apply fill
  if (element.fill) {
    Object.assign(style, getFillStyle(element.fill, colorScheme));
  }

  // Apply outline
  if (element.outline) {
    const lineWidth = element.outline.width ? emuToPx(element.outline.width) : 1;
    const lineColor = element.outline.fill?.type === 'solid'
      ? resolveColor(element.outline.fill.color, colorScheme)
      : '#000000';
    const dash = getDashStyle(element.outline.dashStyle);
    style.border = `${Math.max(lineWidth, 0.5)}px ${dash} ${lineColor}`;
  }

  // Apply geometry (clip-path, border-radius)
  const geomStyles = getGeometryStyles(element.geometry, width, height);
  Object.assign(style, geomStyles);

  // Apply shadow
  if (element.shadow) {
    const shadowColor = element.shadow.color
      ? resolveColor(element.shadow.color, colorScheme)
      : 'rgba(0,0,0,0.3)';
    const blur = element.shadow.blurRadius ? emuToPx(element.shadow.blurRadius) : 4;
    const dist = element.shadow.distance ? emuToPx(element.shadow.distance) : 2;
    const dir = element.shadow.direction ? angleToDeg(element.shadow.direction) : 45;
    const xOff = Math.round(dist * Math.cos((dir * Math.PI) / 180));
    const yOff = Math.round(dist * Math.sin((dir * Math.PI) / 180));
    style.boxShadow = `${xOff}px ${yOff}px ${blur}px ${shadowColor}`;
  }

  return (
    <div style={style} data-element-id={element.id} data-element-name={element.name}>
      {element.textBody && (
        <TextRenderer
          textBody={element.textBody}
          colorScheme={colorScheme}
          fontScheme={fontScheme}
        />
      )}
    </div>
  );
};

export default ShapeRenderer;
