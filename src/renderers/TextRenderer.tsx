// Text renderer: renders OOXML text paragraphs and runs as styled HTML

import React from 'react';
import type { TextBody, TextParagraph, TextRun, RunProperties, ParagraphProperties } from '../types/elements';
import type { ColorScheme, FontScheme } from '../types/theme';
import { resolveColor } from '../utils/colorResolver';
import { resolveFont, getFontWeight, getFontStyle, getTextDecoration } from '../utils/fontResolver';
import { hundredthPtToPx, emuToPx } from '../utils/unitConverter';

interface TextRendererProps {
  textBody: TextBody;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
  defaultFontSize?: number;
}

export const TextRenderer: React.FC<TextRendererProps> = ({
  textBody,
  colorScheme,
  fontScheme,
  defaultFontSize = 1800,
}) => {
  const { paragraphs, bodyProperties } = textBody;

  const containerStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxSizing: 'border-box',
  };

  // Body property insets
  if (bodyProperties) {
    if (bodyProperties.lIns != null) containerStyle.paddingLeft = `${emuToPx(bodyProperties.lIns)}px`;
    if (bodyProperties.tIns != null) containerStyle.paddingTop = `${emuToPx(bodyProperties.tIns)}px`;
    if (bodyProperties.rIns != null) containerStyle.paddingRight = `${emuToPx(bodyProperties.rIns)}px`;
    if (bodyProperties.bIns != null) containerStyle.paddingBottom = `${emuToPx(bodyProperties.bIns)}px`;

    // Vertical alignment
    if (bodyProperties.anchor === 'ctr') containerStyle.justifyContent = 'center';
    else if (bodyProperties.anchor === 'b') containerStyle.justifyContent = 'flex-end';
    else containerStyle.justifyContent = 'flex-start';
  }

  return (
    <div style={containerStyle}>
      {paragraphs.map((para, i) => (
        <ParagraphRenderer
          key={i}
          paragraph={para}
          colorScheme={colorScheme}
          fontScheme={fontScheme}
          defaultFontSize={defaultFontSize}
          paragraphIndex={i}
        />
      ))}
    </div>
  );
};

// ─── Paragraph ────────────────────────────────────

interface ParagraphRendererProps {
  paragraph: TextParagraph;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
  defaultFontSize: number;
  paragraphIndex: number;
}

const ParagraphRenderer: React.FC<ParagraphRendererProps> = ({
  paragraph,
  colorScheme,
  fontScheme,
  defaultFontSize,
  paragraphIndex,
}) => {
  const { runs, properties } = paragraph;

  const style: React.CSSProperties = {
    margin: 0,
    whiteSpace: 'pre-wrap',
    wordWrap: 'break-word',
    minHeight: '1em',
  };

  if (properties) {
    // Text alignment
    switch (properties.alignment) {
      case 'ctr': style.textAlign = 'center'; break;
      case 'r': style.textAlign = 'right'; break;
      case 'just':
      case 'dist': style.textAlign = 'justify'; break;
      default: style.textAlign = 'left';
    }

    // Line spacing
    if (properties.lineSpacing) {
      if (properties.lineSpacing.type === 'percentage') {
        style.lineHeight = `${(properties.lineSpacing.value / 100000) * 1.2}`;
      } else {
        style.lineHeight = `${hundredthPtToPx(properties.lineSpacing.value)}px`;
      }
    }

    // Space before/after
    if (properties.spaceBefore) {
      if (properties.spaceBefore.type === 'points') {
        style.paddingTop = `${hundredthPtToPx(properties.spaceBefore.value)}px`;
      } else {
        style.paddingTop = `${(properties.spaceBefore.value / 100000)}em`;
      }
    }

    if (properties.spaceAfter) {
      if (properties.spaceAfter.type === 'points') {
        style.paddingBottom = `${hundredthPtToPx(properties.spaceAfter.value)}px`;
      } else {
        style.paddingBottom = `${(properties.spaceAfter.value / 100000)}em`;
      }
    }

    // Indent and margin
    if (properties.marginLeft) {
      style.marginLeft = `${emuToPx(properties.marginLeft)}px`;
    }

    if (properties.indent) {
      style.textIndent = `${emuToPx(properties.indent)}px`;
    }

    // Default para font size
    if (properties.defaultRunProps?.fontSize) {
      style.fontSize = `${hundredthPtToPx(properties.defaultRunProps.fontSize)}px`;
    }
  }

  // Bullet rendering
  const bulletContent = renderBullet(properties, colorScheme, fontScheme, paragraphIndex);

  // Check if paragraph is entirely empty
  const allEmpty = runs.every(r => r.text === '' && !r.isLineBreak);
  if (allEmpty && !bulletContent) {
    const emptyStyle = { ...style, minHeight: `${hundredthPtToPx(defaultFontSize)}px` };
    return <div style={emptyStyle}>&nbsp;</div>;
  }

  return (
    <div style={style}>
      {bulletContent}
      {runs.map((run, i) => (
        <RunRenderer
          key={i}
          run={run}
          colorScheme={colorScheme}
          fontScheme={fontScheme}
          defaultFontSize={properties?.defaultRunProps?.fontSize || defaultFontSize}
        />
      ))}
    </div>
  );
};

function renderBullet(
  props: ParagraphProperties | undefined,
  colorScheme: ColorScheme,
  _fontScheme: FontScheme,
  _index: number
): React.ReactNode {
  if (!props?.bullet || props.bullet.type === 'none') return null;

  const bulletStyle: React.CSSProperties = {
    display: 'inline',
    marginRight: '4px',
  };

  if (props.bullet.color) {
    bulletStyle.color = resolveColor(props.bullet.color, colorScheme);
  }

  if (props.bullet.type === 'char') {
    return <span style={bulletStyle}>{props.bullet.char || '•'} </span>;
  }

  if (props.bullet.type === 'autoNum') {
    const startAt = props.bullet.startAt || 1;
    return <span style={bulletStyle}>{startAt + _index}. </span>;
  }

  return null;
}

// ─── Run ──────────────────────────────────────────

interface RunRendererProps {
  run: TextRun;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
  defaultFontSize: number;
}

const RunRenderer: React.FC<RunRendererProps> = ({
  run,
  colorScheme,
  fontScheme,
  defaultFontSize,
}) => {
  if (run.isLineBreak) return <br />;
  if (!run.text && !run.isLineBreak) return null;

  const style = getRunStyle(run.properties, colorScheme, fontScheme, defaultFontSize);

  return <span style={style}>{run.text}</span>;
};

function getRunStyle(
  props: RunProperties | undefined,
  colorScheme: ColorScheme,
  fontScheme: FontScheme,
  defaultFontSize: number
): React.CSSProperties {
  const style: React.CSSProperties = {};

  if (!props) {
    style.fontSize = `${hundredthPtToPx(defaultFontSize)}px`;
    return style;
  }

  // Font size
  const fontSize = props.fontSize || defaultFontSize;
  style.fontSize = `${hundredthPtToPx(fontSize)}px`;

  // Font family
  const fontName = props.latin || props.fontFamily;
  if (fontName) {
    style.fontFamily = resolveFont(fontName, fontScheme);
  } else {
    style.fontFamily = resolveFont(undefined, fontScheme);
  }

  // Bold / italic
  style.fontWeight = getFontWeight(props.bold);
  style.fontStyle = getFontStyle(props.italic);

  // Text decoration (underline + strikethrough)
  style.textDecoration = getTextDecoration(props.underline, props.strike);

  // Color
  if (props.color) {
    style.color = resolveColor(props.color, colorScheme);
  }

  // Baseline (superscript/subscript)
  if (props.baseline) {
    if (props.baseline > 0) {
      style.verticalAlign = 'super';
      style.fontSize = `${hundredthPtToPx(fontSize) * 0.65}px`;
    } else {
      style.verticalAlign = 'sub';
      style.fontSize = `${hundredthPtToPx(fontSize) * 0.65}px`;
    }
  }

  // Character spacing
  if (props.spacing) {
    style.letterSpacing = `${props.spacing / 100}px`;
  }

  // Caps
  if (props.cap === 'all') {
    style.textTransform = 'uppercase';
  } else if (props.cap === 'small') {
    style.fontVariant = 'small-caps';
  }

  // Highlight
  if (props.highlight) {
    style.backgroundColor = resolveColor(props.highlight, colorScheme);
  }

  return style;
}

export default TextRenderer;
