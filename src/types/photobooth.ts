export type PhotoboothLayout = '4-pose' | '3-pose' | '2-pose';

export interface PhotoboothPhoto {
  id: number;
  leftImage: string; // Base64 data URL for left person (Arya)
  rightImage: string; // Base64 data URL for right person (Puput)
  timestamp: number;
}

export interface PhotoboothFilter {
  id: string;
  name: string;
  cssFilter: string;
  badgeColor: string;
  description: string;
}

export interface PhotoboothFrame {
  id: string;
  name: string;
  bgClass: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  borderColor: string;
  patternType?: 'none' | 'floral' | 'grain' | 'stars' | 'instagram' | 'y2k_music' | 'grunge_scrapbook';
}

export interface PhotoboothSticker {
  id: string;
  emoji: string;
  label: string;
}

export interface PlacedSticker {
  id: string;
  emoji: string;
  xPercent: number; // 0 to 100
  yPercent: number; // 0 to 100
  size: number;
  rotation: number;
}

export type PhotoboothRole = 'left' | 'right' | 'both';

export interface PhotoboothSessionState {
  roomId: string;
  myRole: PhotoboothRole;
  partnerConnected: boolean;
  partnerRole: PhotoboothRole | null;
  currentPoseIndex: number;
  totalPoses: number;
  layout: PhotoboothLayout;
  filterId: string;
  frameId: string;
  coupleLeftName: string;
  coupleRightName: string;
  caption: string;
  dateString: string;
  photos: PhotoboothPhoto[];
  stickers: PlacedSticker[];
}

