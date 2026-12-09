import { PhotoboothFilter } from '../../types/photobooth';

export const PHOTOBOOTH_FILTERS: PhotoboothFilter[] = [
  {
    id: 'normal',
    name: 'Normal HD',
    cssFilter: 'contrast(1.02) brightness(1)',
    badgeColor: 'bg-zinc-800 text-white',
    description: 'Warna asli natural & jernih',
  },
  {
    id: 'korean_rose',
    name: 'Korean Rosy',
    cssFilter: 'contrast(1.06) brightness(1.08) saturate(1.2) hue-rotate(-5deg)',
    badgeColor: 'bg-rose-500 text-white',
    description: 'Pastel cerah merona ala Photoism & Haru Film',
  },
  {
    id: 'vintage90',
    name: 'Vintage 90s',
    cssFilter: 'sepia(0.28) contrast(1.12) brightness(0.96) saturate(1.15)',
    badgeColor: 'bg-amber-700 text-white',
    description: 'Kamera film analog hangat & nostalgia',
  },
  {
    id: 'bw_noir',
    name: 'Classic B&W',
    cssFilter: 'grayscale(1) contrast(1.25) brightness(1.02)',
    badgeColor: 'bg-neutral-900 text-white',
    description: 'Hitam putih monokrom elegan abadi',
  },
  {
    id: 'golden_hour',
    name: 'Golden Sunset',
    cssFilter: 'sepia(0.35) saturate(1.4) brightness(1.06) contrast(1.1)',
    badgeColor: 'bg-amber-500 text-neutral-900',
    description: 'Cahaya keemasan senja romantis',
  },
  {
    id: 'fairy_dream',
    name: 'Fairy Glow',
    cssFilter: 'brightness(1.12) contrast(0.96) saturate(1.25)',
    badgeColor: 'bg-pink-400 text-white',
    description: 'Sentuhan lembut aura manis bercahaya',
  },
  {
    id: 'lofi_vhs',
    name: 'Retro Lo-Fi',
    cssFilter: 'contrast(1.28) saturate(1.3) brightness(0.92)',
    badgeColor: 'bg-purple-700 text-white',
    description: 'Gaya kaset VHS jadul berkarakter',
  },
  {
    id: 'cinnamon',
    name: 'Cinnamon Warmth',
    cssFilter: 'sepia(0.42) saturate(1.12) hue-rotate(-15deg) contrast(1.06)',
    badgeColor: 'bg-amber-900 text-white',
    description: 'Nuansa coklat latte hangat & estetik',
  },
  {
    id: 'emerald_analog',
    name: 'Emerald Green',
    cssFilter: 'hue-rotate(28deg) saturate(1.15) contrast(1.14)',
    badgeColor: 'bg-emerald-700 text-white',
    description: 'Sentuhan hijau vintage film indie',
  },
  {
    id: 'cyberpunk',
    name: 'Midnight Neon',
    cssFilter: 'contrast(1.25) hue-rotate(190deg) saturate(1.35)',
    badgeColor: 'bg-cyan-600 text-white',
    description: 'Mood biru malam kota gemerlap',
  },
];

