// Element types for OOXML PowerPoint slide content

import type { ColorValue, GradientFill } from './theme';

// ═══════════════════════════════════════════════
// Transform & Geometry
// ═══════════════════════════════════════════════

export interface Transform {
  x: number;      // EMU - offset from left
  y: number;      // EMU - offset from top
  cx: number;     // EMU - width
  cy: number;     // EMU - height
  rot?: number;   // rotation in 60000ths of a degree
  flipH?: boolean;
  flipV?: boolean;
}

export interface GroupTransform {
  off: { x: number; y: number };
  ext: { cx: number; cy: number };
  chOff: { x: number; y: number };
  chExt: { cx: number; cy: number };
}

// ═══════════════════════════════════════════════
// Fill & Outline
// ═══════════════════════════════════════════════

export interface SolidFill {
  type: 'solid';
  color: ColorValue;
}

export interface GradientFillDef {
  type: 'gradient';
  gradient: GradientFill;
}

export interface ImageFill {
  type: 'image';
  imageId: string;   // relationship ID
  stretch?: boolean;
  tile?: boolean;
}

export interface NoFill {
  type: 'none';
}

export type Fill = SolidFill | GradientFillDef | ImageFill | NoFill;

export interface Outline {
  width?: number;     // EMU
  fill?: Fill;
  dashStyle?: 'solid' | 'dash' | 'dot' | 'dashDot' | 'dashDotDot' | 'lgDash' | 'lgDashDot' | 'sysDash' | 'sysDot';
  capType?: 'flat' | 'round' | 'square';
  joinType?: 'round' | 'bevel' | 'miter';
  headEnd?: ArrowHead;
  tailEnd?: ArrowHead;
}

export interface ArrowHead {
  type?: 'none' | 'triangle' | 'stealth' | 'diamond' | 'oval' | 'arrow';
  width?: 'sm' | 'med' | 'lg';
  length?: 'sm' | 'med' | 'lg';
}

// ═══════════════════════════════════════════════
// Text
// ═══════════════════════════════════════════════

export interface RunProperties {
  fontSize?: number;       // 100ths of a point
  fontFamily?: string;
  fontFamilyEA?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: 'none' | 'sng' | 'dbl' | 'heavy' | 'dotted' | 'dash' | 'wavy';
  strike?: 'noStrike' | 'sngStrike' | 'dblStrike';
  color?: ColorValue;
  highlight?: ColorValue;
  baseline?: number;       // superscript/subscript percentage
  spacing?: number;        // character spacing in 100ths of a point
  kern?: number;
  cap?: 'none' | 'small' | 'all';
  latin?: string;          // latin font typeface override
  ea?: string;             // east asian font
  cs?: string;             // complex script font
}

export interface TextRun {
  text: string;
  properties?: RunProperties;
  isLineBreak?: boolean;
}

export interface BulletProperties {
  type: 'none' | 'char' | 'autoNum';
  char?: string;
  autoNumType?: string;   // e.g. 'arabicPeriod', 'romanUcPeriod'
  startAt?: number;
  color?: ColorValue;
  fontSize?: number;       // 100ths of a point, or percentage
  fontFamily?: string;
}

export interface ParagraphProperties {
  alignment?: 'l' | 'ctr' | 'r' | 'just' | 'dist';
  level?: number;          // bullet/indent level (0-8)
  indent?: number;         // EMU, hanging indent
  marginLeft?: number;     // EMU left margin
  lineSpacing?: {
    type: 'percentage' | 'points';
    value: number;         // percentage (e.g. 100000 = 100%) or points in 100ths
  };
  spaceBefore?: {
    type: 'percentage' | 'points';
    value: number;
  };
  spaceAfter?: {
    type: 'percentage' | 'points';
    value: number;
  };
  bullet?: BulletProperties;
  defaultRunProps?: RunProperties;
}

export interface TextParagraph {
  runs: TextRun[];
  properties?: ParagraphProperties;
}

export interface TextBody {
  paragraphs: TextParagraph[];
  bodyProperties?: {
    anchor?: 't' | 'ctr' | 'b';        // vertical alignment
    anchorCtr?: boolean;
    wrap?: 'square' | 'none';
    lIns?: number;                       // left inset EMU
    tIns?: number;                       // top inset EMU
    rIns?: number;                       // right inset EMU
    bIns?: number;                       // bottom inset EMU
    numCol?: number;
    spcCol?: number;
    rtlCol?: boolean;
    autoFit?: 'normal' | 'shrink' | 'none';
    rot?: number;
  };
}

// ═══════════════════════════════════════════════
// Shapes
// ═══════════════════════════════════════════════

export type PresetGeometry =
  | 'rect' | 'roundRect' | 'ellipse' | 'triangle' | 'rtTriangle'
  | 'diamond' | 'parallelogram' | 'trapezoid' | 'pentagon' | 'hexagon'
  | 'octagon' | 'star4' | 'star5' | 'star6' | 'star8'
  | 'rightArrow' | 'leftArrow' | 'upArrow' | 'downArrow'
  | 'leftRightArrow' | 'upDownArrow'
  | 'chevron' | 'homePlate' | 'notchedRightArrow'
  | 'cloud' | 'heart' | 'lightningBolt' | 'sun' | 'moon'
  | 'smileyFace' | 'irregularSeal1' | 'irregularSeal2'
  | 'foldedCorner' | 'frame' | 'plaque'
  | 'can' | 'cube' | 'ribbon' | 'ribbon2'
  | 'callout1' | 'callout2' | 'callout3'
  | 'wedgeRoundRectCallout' | 'wedgeEllipseCallout' | 'wedgeRectCallout'
  | 'line' | 'straightConnector1'
  | 'flowChartProcess' | 'flowChartDecision' | 'flowChartTerminator'
  | 'flowChartDocument' | 'flowChartInputOutput'
  | 'blockArc' | 'donut' | 'pie' | 'arc'
  | 'bracketPair' | 'bracePair'
  | 'mathPlus' | 'mathMinus' | 'mathMultiply' | 'mathDivide' | 'mathEqual'
  | string; // fallback for any preset

export interface ShapeProperties {
  transform: Transform;
  geometry?: PresetGeometry;
  fill?: Fill;
  outline?: Outline;
  shadow?: Shadow;
}

export interface Shadow {
  type?: 'outer' | 'inner';
  blurRadius?: number;    // EMU
  distance?: number;      // EMU
  direction?: number;     // 60000ths degree
  color?: ColorValue;
}

// ═══════════════════════════════════════════════
// Slide Elements
// ═══════════════════════════════════════════════

export interface BaseElement {
  id: string;
  name?: string;
  type: string;
  transform: Transform;
  hidden?: boolean;
}

export interface ShapeElement extends BaseElement {
  type: 'shape';
  geometry?: PresetGeometry;
  fill?: Fill;
  outline?: Outline;
  shadow?: Shadow;
  textBody?: TextBody;
  placeholderType?: string;
  placeholderIdx?: number;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  imageRelId: string;
  imageData?: string;       // base64 data URL
  fill?: Fill;
  outline?: Outline;
  geometry?: PresetGeometry;
  srcRect?: {
    t?: number; b?: number; l?: number; r?: number; // percentages in 1000ths
  };
}

export interface TableCell {
  textBody?: TextBody;
  fill?: Fill;
  borders?: {
    top?: Outline;
    bottom?: Outline;
    left?: Outline;
    right?: Outline;
  };
  gridSpan?: number;     // horizontal merge
  rowSpan?: number;       // vertical merge
  hMerge?: boolean;       // is this merged into a left cell
  vMerge?: boolean;       // is this merged into a top cell
  vert?: string;          // text rotation
  marL?: number;          // margins in EMU
  marR?: number;
  marT?: number;
  marB?: number;
}

export interface TableRow {
  height: number;     // EMU
  cells: TableCell[];
}

export interface TableElement extends BaseElement {
  type: 'table';
  rows: TableRow[];
  colWidths: number[];  // EMU per column
  fill?: Fill;
}

export interface GroupElement extends BaseElement {
  type: 'group';
  groupTransform: GroupTransform;
  children: SlideElement[];
}

export interface ConnectorElement extends BaseElement {
  type: 'connector';
  geometry?: PresetGeometry;
  outline?: Outline;
  startArrow?: ArrowHead;
  endArrow?: ArrowHead;
}

export type SlideElement =
  | ShapeElement
  | ImageElement
  | TableElement
  | GroupElement
  | ConnectorElement;
