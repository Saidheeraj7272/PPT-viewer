// Theme-related types for OOXML PowerPoint themes

export interface ColorTransform {
  tint?: number;       // 0-100000
  shade?: number;      // 0-100000
  alpha?: number;      // 0-100000
  lumMod?: number;     // luminance modulation
  lumOff?: number;     // luminance offset
  satMod?: number;     // saturation modulation
  satOff?: number;     // saturation offset
  hueMod?: number;
  hueOff?: number;
}

export interface ColorValue {
  type: 'srgb' | 'scheme' | 'hsl' | 'preset' | 'system';
  value: string;       // hex for srgb, scheme name for scheme, etc.
  transforms?: ColorTransform;
}

export interface GradientStop {
  position: number;    // 0-100000
  color: ColorValue;
}

export interface GradientFill {
  type: 'linear' | 'radial' | 'path';
  angle?: number;      // in 60000ths of a degree
  stops: GradientStop[];
  rotWithShape?: boolean;
}

export interface ColorScheme {
  dk1: string;    // dark 1
  dk2: string;    // dark 2
  lt1: string;    // light 1
  lt2: string;    // light 2
  accent1: string;
  accent2: string;
  accent3: string;
  accent4: string;
  accent5: string;
  accent6: string;
  hlink: string;  // hyperlink
  folHlink: string; // followed hyperlink
}

export interface FontInfo {
  typeface: string;
  panose?: string;
  pitchFamily?: number;
  charset?: number;
}

export interface FontScheme {
  name: string;
  majorFont: {
    latin: FontInfo;
    ea: FontInfo;
    cs: FontInfo;
  };
  minorFont: {
    latin: FontInfo;
    ea: FontInfo;
    cs: FontInfo;
  };
}

export interface Theme {
  name: string;
  colorScheme: ColorScheme;
  fontScheme: FontScheme;
}
