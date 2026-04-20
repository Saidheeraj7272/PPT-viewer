// PPTViewer: Main public component for viewing PPTX files

import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { Presentation } from './types/presentation';
import { usePptxParser } from './hooks/usePptxParser';
import { SlideRenderer } from './renderers/SlideRenderer';
import './styles/viewer.css';

interface PPTViewerProps {
  file: File | ArrayBuffer | null;
  initialSlide?: number;
  showThumbnails?: boolean;
  showControls?: boolean;
  className?: string;
}

export const PPTViewer: React.FC<PPTViewerProps> = ({
  file,
  initialSlide = 0,
  showThumbnails = true,
  showControls = true,
  className = '',
}) => {
  const { presentation, loading, error } = usePptxParser(file);
  const [currentSlide, setCurrentSlide] = useState(initialSlide);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate scale to fit container
  const calculateScale = useCallback(() => {
    if (!containerRef.current || !presentation) return;
    const container = containerRef.current;
    const slideW = presentation.slideWidth / 9525;
    const slideH = presentation.slideHeight / 9525;

    const availW = container.clientWidth - (showThumbnails ? 200 : 0) - 60;
    const availH = container.clientHeight - (showControls ? 70 : 0) - 40;

    const scaleX = availW / slideW;
    const scaleY = availH / slideH;
    setScale(Math.min(scaleX, scaleY, 1.5));
  }, [presentation, showThumbnails, showControls]);

  useEffect(() => {
    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, [calculateScale]);

  // Reset slide index when file changes
  useEffect(() => { setCurrentSlide(initialSlide); }, [file, initialSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!presentation) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setCurrentSlide(s => Math.min(s + 1, presentation.slides.length - 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setCurrentSlide(s => Math.max(s - 1, 0));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentSlide(presentation.slides.length - 1);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [presentation]);

  if (loading) {
    return (
      <div className={`pptx-viewer pptx-viewer--loading ${className}`}>
        <div className="pptx-loader">
          <div className="pptx-loader__spinner" />
          <div className="pptx-loader__text">Parsing presentation...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`pptx-viewer pptx-viewer--error ${className}`}>
        <div className="pptx-error">
          <div className="pptx-error__icon">⚠</div>
          <div className="pptx-error__title">Failed to load presentation</div>
          <div className="pptx-error__message">{error.message}</div>
        </div>
      </div>
    );
  }

  if (!presentation) {
    return (
      <div className={`pptx-viewer pptx-viewer--empty ${className}`}>
        <div className="pptx-empty">No file loaded</div>
      </div>
    );
  }

  const slide = presentation.slides[currentSlide];
  if (!slide) return null;

  const slideW = presentation.slideWidth / 9525;
  const slideH = presentation.slideHeight / 9525;

  return (
    <div className={`pptx-viewer ${className}`} ref={containerRef}>
      {/* Thumbnail sidebar */}
      {showThumbnails && (
        <ThumbnailSidebar
          presentation={presentation}
          currentSlide={currentSlide}
          onSlideSelect={setCurrentSlide}
        />
      )}

      {/* Main slide area */}
      <div className="pptx-viewer__main">
        <div className="pptx-viewer__slide-container">
          <div
            className="pptx-viewer__slide-wrapper"
            style={{
              width: `${slideW * scale}px`,
              height: `${slideH * scale}px`,
            }}
          >
            <SlideRenderer
              slide={slide}
              slideWidth={presentation.slideWidth}
              slideHeight={presentation.slideHeight}
              colorScheme={presentation.theme.colorScheme}
              fontScheme={presentation.theme.fontScheme}
              scale={scale}
            />
          </div>
        </div>

        {/* Controls */}
        {showControls && (
          <div className="pptx-controls">
            <button
              className="pptx-controls__btn"
              onClick={() => setCurrentSlide(s => Math.max(s - 1, 0))}
              disabled={currentSlide === 0}
              title="Previous slide (←)"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div className="pptx-controls__counter">
              <span className="pptx-controls__current">{currentSlide + 1}</span>
              <span className="pptx-controls__sep">/</span>
              <span className="pptx-controls__total">{presentation.slides.length}</span>
            </div>

            <button
              className="pptx-controls__btn"
              onClick={() => setCurrentSlide(s => Math.min(s + 1, presentation.slides.length - 1))}
              disabled={currentSlide === presentation.slides.length - 1}
              title="Next slide (→)"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            <div className="pptx-controls__divider" />

            <button
              className="pptx-controls__btn"
              onClick={() => setScale(s => Math.min(s + 0.1, 2))}
              title="Zoom in"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /><line x1="11" y1="8" x2="11" y2="14" /><line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </button>

            <span className="pptx-controls__zoom">{Math.round(scale * 100)}%</span>

            <button
              className="pptx-controls__btn"
              onClick={() => setScale(s => Math.max(s - 0.1, 0.2))}
              title="Zoom out"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /><line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </button>

            <button
              className="pptx-controls__btn"
              onClick={calculateScale}
              title="Fit to window"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Thumbnail Sidebar ─────────────────────────────

interface ThumbnailSidebarProps {
  presentation: Presentation;
  currentSlide: number;
  onSlideSelect: (index: number) => void;
}

const ThumbnailSidebar: React.FC<ThumbnailSidebarProps> = ({
  presentation,
  currentSlide,
  onSlideSelect,
}) => {
  const thumbScale = 160 / (presentation.slideWidth / 9525);

  return (
    <div className="pptx-thumbnails">
      <div className="pptx-thumbnails__header">Slides</div>
      <div className="pptx-thumbnails__list">
        {presentation.slides.map((slide, index) => (
          <div
            key={index}
            className={`pptx-thumbnail ${index === currentSlide ? 'pptx-thumbnail--active' : ''}`}
            onClick={() => onSlideSelect(index)}
          >
            <div className="pptx-thumbnail__number">{index + 1}</div>
            <div
              className="pptx-thumbnail__preview"
              style={{
                width: `${(presentation.slideWidth / 9525) * thumbScale}px`,
                height: `${(presentation.slideHeight / 9525) * thumbScale}px`,
                overflow: 'hidden',
              }}
            >
              <SlideRenderer
                slide={slide}
                slideWidth={presentation.slideWidth}
                slideHeight={presentation.slideHeight}
                colorScheme={presentation.theme.colorScheme}
                fontScheme={presentation.theme.fontScheme}
                scale={thumbScale}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PPTViewer;
