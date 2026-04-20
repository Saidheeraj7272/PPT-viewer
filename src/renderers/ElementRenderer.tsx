// Element dispatcher: routes elements to their type-specific renderer

import React from 'react';
import type { SlideElement } from '../types/elements';
import type { ColorScheme, FontScheme } from '../types/theme';
import { ShapeRenderer } from './ShapeRenderer';
import { ImageRenderer } from './ImageRenderer';
import { TableRenderer } from './TableRenderer';
import { GroupRenderer } from './GroupRenderer';
import { ConnectorRenderer } from './ConnectorRenderer';

interface ElementRendererProps {
  element: SlideElement;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
  zIndex?: number;
}

export const ElementRenderer: React.FC<ElementRendererProps> = ({
  element,
  colorScheme,
  fontScheme,
  zIndex,
}) => {
  switch (element.type) {
    case 'shape':
      return (
        <ShapeRenderer
          element={element}
          colorScheme={colorScheme}
          fontScheme={fontScheme}
          zIndex={zIndex}
        />
      );

    case 'image':
      return <ImageRenderer element={element} zIndex={zIndex} />;

    case 'table':
      return (
        <TableRenderer
          element={element}
          colorScheme={colorScheme}
          fontScheme={fontScheme}
          zIndex={zIndex}
        />
      );

    case 'group':
      return (
        <GroupRenderer
          element={element}
          colorScheme={colorScheme}
          fontScheme={fontScheme}
          zIndex={zIndex}
        />
      );

    case 'connector':
      return (
        <ConnectorRenderer
          element={element}
          colorScheme={colorScheme}
          zIndex={zIndex}
        />
      );

    default:
      return null;
  }
};

export default ElementRenderer;
