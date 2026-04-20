// Slide types

import type { SlideElement, Fill } from './elements';

export interface Background {
  fill?: Fill;
}

export interface Slide {
  id: string;
  index: number;
  elements: SlideElement[];
  background?: Background;
  layoutRelId?: string;
  layoutPath?: string;
}

export interface SlideLayout {
  path: string;
  name?: string;
  type?: string;
  masterRelId?: string;
  masterPath?: string;
  elements: SlideElement[];
  background?: Background;
}

export interface SlideMaster {
  path: string;
  name?: string;
  themeRelId?: string;
  themePath?: string;
  elements: SlideElement[];
  background?: Background;
}
