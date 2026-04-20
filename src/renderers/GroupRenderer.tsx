// Group renderer: renders a group of elements with coordinate remapping

import React from 'react';
import type { GroupElement } from '../types/elements';
import type { ColorScheme, FontScheme } from '../types/theme';
import { emuToPx, angleToDeg } from '../utils/unitConverter';
import { ElementRenderer } from './ElementRenderer';

interface GroupRendererProps {
  element: GroupElement;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
  zIndex?: number;
}

export const GroupRenderer: React.FC<GroupRendererProps> = ({
  element,
  colorScheme,
  fontScheme,
  zIndex,
}) => {
  const { transform } = element;
  const width = emuToPx(transform.cx);
  const height = emuToPx(transform.cy);
  const left = emuToPx(transform.x);
  const top = emuToPx(transform.y);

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
    pointerEvents: 'none',
    zIndex,
  };

  const scaleX = transform.cx / (element.groupTransform.chExt.cx || 1);
  const scaleY = transform.cy / (element.groupTransform.chExt.cy || 1);
  const offsetX = -emuToPx(element.groupTransform.chOff.x);
  const offsetY = -emuToPx(element.groupTransform.chOff.y);

  const innerStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: `${emuToPx(element.groupTransform.chExt.cx)}px`,
    height: `${emuToPx(element.groupTransform.chExt.cy)}px`,
    transformOrigin: '0 0',
    transform: `scale(${scaleX}, ${scaleY}) translate(${offsetX}px, ${offsetY}px)`,
  };

  return (
    <div style={style} data-element-id={element.id}>
      <div style={innerStyle}>
        {element.children.map((child, i) => (
          <ElementRenderer
            key={i}
            element={child}
            colorScheme={colorScheme}
            fontScheme={fontScheme}
            zIndex={i + 1}
          />
        ))}
      </div>
    </div>
  );
};

export default GroupRenderer;
