import { PhotoboothFrame, PhotoboothSticker } from '../../types/photobooth';

// Slot geometry (in % of the artwork image) so photos sit exactly inside
// the printed photo windows of each illustrated frame.
export interface ArtFrameSlot {
  left: number;
  top: number;
  width: number;
  height: number;
  rotate?: number;
  radius?: number;
}

// public/frames/grunge-film.jpg -> 675 x 1200
export const GRUNGE_POLAROID_SLOTS: ArtFrameSlot[] = [
  { left: 6.07, top: 8.67, width: 47.11, height: 27.25, rotate: 4.2, radius: 3 },
  { left: 6.0, top: 48.04, width: 48.74, height: 28.08, rotate: -8.8, radius: 3 },
];

export const GRUNGE_FILM_SLOTS: ArtFrameSlot[] = [
  { left: 63.48, top: 19.92, width: 26.0, height: 10.92, rotate: -0.8, radius: 2 },
  { left: 63.48, top: 32.17, width: 26.0, height: 10.92, rotate: -0.8, radius: 2 },
  { left: 63.48, top: 44.58, width: 26.0, height: 10.92, rotate: -0.8, radius: 2 },
  { left: 63.48, top: 56.92, width: 26.0, height: 10.92, rotate: -0.8, radius: 2 },
];

// public/frames/y2k-purple.jpg -> 716 x 974
export const Y2K_SCREEN_SLOT: ArtFrameSlot = {
  left: 17.18,
  top: 17.35,
  width: 66.06,
  height: 46.3,
  radius: 6,
};

export const Y2K_ART_ASPECT = '716 / 974';
export const GRUNGE_ART_ASPECT = '675 / 1200';

export const PHOTOBOOTH_FRAMES: PhotoboothFrame[] = [
  {
    id: 'instagram_post',
    name: 'Instagram Feed',
    bgClass: 'bg-white',
    bgColor: '#FFFFFF',
    textColor: '#262626',
    accentColor: '#E1306C',
    borderColor: '#dbdbdb',
    patternType: 'instagram',
  },
  {
    id: 'y2k_purple_player',
    name: 'Y2K Purple Player',
    bgClass: 'bg-[#120B1E]',
    bgColor: '#120B1E',
    textColor: '#F3E8FF',
    accentColor: '#C084FC',
    borderColor: '#A855F7',
    patternType: 'y2k_music',
  },
  {
    id: 'grunge_film_scrapbook',
    name: 'Grunge Film Collage',
    bgClass: 'bg-[#18181B]',
    bgColor: '#18181B',
    textColor: '#F4F4F5',
    accentColor: '#D4D4D8',
    borderColor: '#E4E4E7',
    patternType: 'grunge_scrapbook',
  },
  {
    id: 'midnight_black',
    name: 'Midnight Black',
    bgClass: 'bg-[#0f1115]',
    bgColor: '#0f1115',
    textColor: '#ffffff',
    accentColor: '#C98F91',
    borderColor: '#262930',
  },
  {
    id: 'korean_white',
    name: 'Clean Studio White',
    bgClass: 'bg-[#FFFDF8]',
    bgColor: '#FFFDF8',
    textColor: '#362925',
    accentColor: '#C98F91',
    borderColor: '#362925',
  },
  {
    id: 'polaroid_classic',
    name: 'Classic Polaroid',
    bgClass: 'bg-[#FAF9F6]',
    bgColor: '#FAF9F6',
    textColor: '#2C2A29',
    accentColor: '#8C7A6B',
    borderColor: '#E5E0D8',
  },
  {
    id: 'pastel_rose',
    name: 'Pastel Rosy Pink',
    bgClass: 'bg-[#F7D0CB]',
    bgColor: '#F7D0CB',
    textColor: '#4a2528',
    accentColor: '#B24C52',
    borderColor: '#e8aba5',
  },
  {
    id: 'coquette_ribbon',
    name: 'Coquette Cream',
    bgClass: 'bg-[#FFF0F5]',
    bgColor: '#FFF0F5',
    textColor: '#6D2E46',
    accentColor: '#D87093',
    borderColor: '#F4C2C2',
  },
  {
    id: 'sunshine_yellow',
    name: 'Sunshine Mustard',
    bgClass: 'bg-[#F9CF42]',
    bgColor: '#F9CF42',
    textColor: '#1a1915',
    accentColor: '#1a1915',
    borderColor: '#d4aa1e',
  },
  {
    id: 'matcha_sage',
    name: 'Matcha Olive Green',
    bgClass: 'bg-[#6D8A68]',
    bgColor: '#6D8A68',
    textColor: '#FFFDF8',
    accentColor: '#E9C46A',
    borderColor: '#546b50',
  },
  {
    id: 'vintage_floral',
    name: 'Forest Nature Floral',
    bgClass: 'bg-[#2B3B2B]',
    bgColor: '#2B3B2B',
    textColor: '#F5EBE1',
    accentColor: '#DDA15E',
    borderColor: '#1f2b1f',
    patternType: 'floral',
  },
  {
    id: 'kraft_paper',
    name: 'Vintage Kraft Paper',
    bgClass: 'bg-[#EBDBC9]',
    bgColor: '#EBDBC9',
    textColor: '#382b26',
    accentColor: '#C98F91',
    borderColor: '#cfbeab',
    patternType: 'grain',
  },
  {
    id: 'twilight_sunset',
    name: 'Twilight Lavender',
    bgClass: 'bg-gradient-to-b from-[#2E2042] via-[#52335C] to-[#8C526A]',
    bgColor: '#3E2850',
    textColor: '#FFFDF8',
    accentColor: '#F4A261',
    borderColor: '#52335C',
  },
  {
    id: 'ocean_breeze',
    name: 'Ocean Breeze Blue',
    bgClass: 'bg-[#D6EAF8]',
    bgColor: '#D6EAF8',
    textColor: '#1B4F72',
    accentColor: '#2E86C1',
    borderColor: '#AED6F1',
  },
  {
    id: 'cherry_soda',
    name: 'Cherry Soda Red',
    bgClass: 'bg-[#B02A37]',
    bgColor: '#B02A37',
    textColor: '#FFF8F0',
    accentColor: '#FFD166',
    borderColor: '#842029',
  },
  {
    id: 'y2k_cyber',
    name: 'Y2K Cyber Chrome',
    bgClass: 'bg-[#E2E8F0]',
    bgColor: '#E2E8F0',
    textColor: '#1E1B4B',
    accentColor: '#4F46E5',
    borderColor: '#94A3B8',
  },
  {
    id: 'film_strip',
    name: 'Retro 35mm Film',
    bgClass: 'bg-[#18181B]',
    bgColor: '#18181B',
    textColor: '#F4F4F5',
    accentColor: '#F59E0B',
    borderColor: '#3F3F46',
  },
  {
    id: 'starry_night',
    name: 'Starry Night Galaxy',
    bgClass: 'bg-[#0B1026]',
    bgColor: '#0B1026',
    textColor: '#F8FAFC',
    accentColor: '#FDE047',
    borderColor: '#1E293B',
    patternType: 'stars',
  },
  {
    id: 'newspaper_press',
    name: 'Vintage Newspaper',
    bgClass: 'bg-[#F4F1EA]',
    bgColor: '#F4F1EA',
    textColor: '#1C1917',
    accentColor: '#78716C',
    borderColor: '#D6D3D1',
    patternType: 'grain',
  },
  {
    id: 'lavender_dream',
    name: 'Lavender Dream',
    bgClass: 'bg-[#E9D5FF]',
    bgColor: '#E9D5FF',
    textColor: '#4C1D95',
    accentColor: '#9333EA',
    borderColor: '#D8B4FE',
  },
];

export const PHOTOBOOTH_STICKERS: PhotoboothSticker[] = [
  { id: 'heart', emoji: '💖', label: 'Heart' },
  { id: 'sparkles', emoji: '✨', label: 'Sparkles' },
  { id: 'icecream', emoji: '🍦', label: 'Ice Cream' },
  { id: 'donut', emoji: '🍩', label: 'Donut' },
  { id: 'cherry_blossom', emoji: '🌸', label: 'Cherry Blossom' },
  { id: 'clover', emoji: '🍀', label: 'Four Leaf Clover' },
  { id: 'rainbow', emoji: '🌈', label: 'Rainbow' },
  { id: 'cat', emoji: '🐱', label: 'Cute Cat' },
  { id: 'butterfly', emoji: '🦋', label: 'Butterfly' },
  { id: 'ribbon', emoji: '🎀', label: 'Pink Ribbon' },
  { id: 'cake', emoji: '🍰', label: 'Strawberry Cake' },
  { id: 'love_letter', emoji: '💌', label: 'Love Letter' },
  { id: 'star', emoji: '⭐', label: 'Golden Star' },
  { id: 'teddy', emoji: '🧸', label: 'Teddy Bear' },
];

