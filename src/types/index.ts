export type TapeType = 'grid' | 'kraft' | 'pink' | 'none';
export type PinType = 'brass' | 'safety' | 'none';

export interface Memory {
  id: number;
  chapter: string;
  chapterTitle: string;
  title: string;
  date: string;
  description: string;
  image: string;
  position: 'left' | 'right';
  rotation: number;
  note?: string;
  tape?: TapeType;
  tapeAngle?: number;
  pin?: PinType;
  stamp?: string;
  location?: string;
}

export interface ChapterSection {
  chapter: string;
  title: string;
  memories: Memory[];
}

