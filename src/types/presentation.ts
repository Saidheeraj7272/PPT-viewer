// Top-level presentation types

import type { Slide, SlideLayout, SlideMaster } from './slide';
import type { Theme } from './theme';

export interface Presentation {
  slideWidth: number;    // EMU
  slideHeight: number;   // EMU
  slides: Slide[];
  theme: Theme;
  masters: SlideMaster[];
  layouts: SlideLayout[];
  mediaFiles: Map<string, string>; // path → base64 data URL
}
