// Background renderer

import React from 'react';
import type { Background } from '../types/slide';
import type { Fill } from '../types/elements';
import type { ColorScheme } from '../types/theme';
import { resolveColor } from '../utils/colorResolver';
import { angleToDeg } from '../utils/unitConverter';

interface BackgroundRendererProps {
  background?: Background;
  colorScheme: ColorScheme;
}

export const BackgroundRenderer: React.FC<BackgroundRendererProps> = ({
  background,
  colorScheme,
}) => {
  const style: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
  };

  if (!background?.fill) {
    style.backgroundColor = '#FFFFFF';
    return <div style={style} />;
  }

  Object.assign(style, getFillStyle(background.fill, colorScheme));

  return <div style={style} />;
};

export function getFillStyle(
  fill: Fill | undefined,
  colorScheme: ColorScheme
): React.CSSProperties {
  if (!fill) return {};

  switch (fill.type) {
    case 'solid':
      return { backgroundColor: resolveColor(fill.color, colorScheme) };

    case 'gradient': {
      const { gradient } = fill;
      const stops = gradient.stops
        .sort((a, b) => a.position - b.position)
        .map(s => `${resolveColor(s.color, colorScheme)} ${(s.position / 1000)}%`)
        .join(', ');

      if (gradient.type === 'linear') {
        const angle = gradient.angle ? angleToDeg(gradient.angle) : 0;
        return { background: `linear-gradient(${angle + 90}deg, ${stops})` };
      }
      return { background: `radial-gradient(ellipse at center, ${stops})` };
    }

    case 'none':
      return { backgroundColor: 'transparent' };

    default:
      return {};
  }
}

export default BackgroundRenderer;
