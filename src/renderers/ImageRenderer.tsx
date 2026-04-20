// Image renderer: positioned images with crop support

import React from 'react';
import type { ImageElement } from '../types/elements';
import { emuToPx, angleToDeg } from '../utils/unitConverter';
import { getGeometryStyles } from '../utils/geometryResolver';

interface ImageRendererProps {
  element: ImageElement;
  zIndex?: number;
}

export const ImageRenderer: React.FC<ImageRendererProps> = ({ element, zIndex }) => {
  const { transform, imageData, srcRect } = element;
  const width = emuToPx(transform.cx);
  const height = emuToPx(transform.cy);
  const left = emuToPx(transform.x);
  const top = emuToPx(transform.y);

  const transforms: string[] = [];
  if (transform.rot) transforms.push(`rotate(${angleToDeg(transform.rot)}deg)`);
  if (transform.flipH) transforms.push('scaleX(-1)');
  if (transform.flipV) transforms.push('scaleY(-1)');

  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    transform: transforms.length > 0 ? transforms.join(' ') : undefined,
    overflow: 'hidden',
    zIndex,
  };

  if (element.geometry) {
    Object.assign(containerStyle, getGeometryStyles(element.geometry, width, height));
  }

  if (!imageData) {
    // Placeholder for missing image
    return (
      <div style={{
        ...containerStyle,
        backgroundColor: '#f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#999',
        fontSize: '12px',
        border: '1px dashed #ccc',
      }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
      </div>
    );
  }

  // Handle crop
  const imgStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'fill' as const,
    display: 'block',
  };

  if (srcRect) {
    const cropT = (srcRect.t || 0) / 1000;
    const cropB = (srcRect.b || 0) / 1000;
    const cropL = (srcRect.l || 0) / 1000;
    const cropR = (srcRect.r || 0) / 1000;

    if (cropT > 0 || cropB > 0 || cropL > 0 || cropR > 0) {
      containerStyle.overflow = 'hidden';
      const scaleX = 100 / (100 - cropL - cropR);
      const scaleY = 100 / (100 - cropT - cropB);
      imgStyle.width = `${scaleX * 100}%`;
      imgStyle.height = `${scaleY * 100}%`;
      imgStyle.objectFit = 'fill';
      imgStyle.marginLeft = `-${cropL * scaleX}%`;
      imgStyle.marginTop = `-${cropT * scaleY}%`;
    }
  }

  return (
    <div style={containerStyle} data-element-id={element.id}>
      <img
        src={imageData}
        alt={element.name || 'Slide image'}
        style={imgStyle}
        draggable={false}
      />
    </div>
  );
};

export default ImageRenderer;
