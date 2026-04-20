import type { Slide } from '../types/slide';
import type { ColorScheme, FontScheme } from '../types/theme';
import { resolveColor } from '../utils/colorResolver';
import { BackgroundRenderer } from './BackgroundRenderer';
import { ElementRenderer } from './ElementRenderer';

interface SlideRendererProps {
  slide: Slide;
  slideWidth: number;   // EMU
  slideHeight: number;  // EMU
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
  scale: number;
}

export const SlideRenderer: React.FC<SlideRendererProps> = ({
  slide,
  slideWidth,
  slideHeight,
  colorScheme,
  fontScheme,
  scale,
}) => {
  // Convert slide dimensions from EMU to px at base 96 DPI
  const basePxW = slideWidth / 9525;
  const basePxH = slideHeight / 9525;

  const containerStyle: React.CSSProperties = {
    position: 'relative',
    width: `${basePxW}px`,
    height: `${basePxH}px`,
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
    overflow: 'visible',
    background: '#FFFFFF',
    color: resolveColor({ type: 'scheme', value: 'tx1' }, colorScheme), // fix text color defaulting to white
    boxShadow: '0 4px 40px rgba(0, 0, 0, 0.2)',
  };

  return (
    <div style={containerStyle} className="pptx-slide">
      <BackgroundRenderer
        background={slide.background}
        colorScheme={colorScheme}
      />
      {slide.elements.map((element, index) => (
        <ElementRenderer
          key={`${element.id}_${index}`}
          element={element}
          colorScheme={colorScheme}
          fontScheme={fontScheme}
          zIndex={index + 1}
        />
      ))}
    </div>
  );
};

export default SlideRenderer;
