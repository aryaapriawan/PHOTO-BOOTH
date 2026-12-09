import React from 'react';

interface PerchedCoupleCatsProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const PerchedCoupleCats: React.FC<PerchedCoupleCatsProps> = ({
  className = '',
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-20 h-14',
    md: 'w-24 sm:w-28 h-16 sm:h-18',
    lg: 'w-32 h-20',
  };

  return (
    <div
      className={`relative select-none pointer-events-none drop-shadow-md ${sizeClasses[size]} ${className}`}
      title="Kucing orange & putih bertengger berduaan ♡"
    >
      <svg
        viewBox="0 0 140 90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          {/* Gradients */}
          <linearGradient id="gingerCatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8A155" />
            <stop offset="100%" stopColor="#E27330" />
          </linearGradient>

          <linearGradient id="whiteCatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F5ECE4" />
          </linearGradient>

          <linearGradient id="earPink" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFCCD5" />
            <stop offset="100%" stopColor="#FCA5A5" />
          </linearGradient>
        </defs>

        {/* ==============================================================
            FLOATING LOVE HEART BETWEEN THEM
            ============================================================== */}
        <g className="cat-love-heart">
          <path
            d="M 69 16 C 69 11, 64 7, 59 10 C 56 12, 59 16, 69 24 C 79 16, 82 12, 79 10 C 74 7, 69 11, 69 16 Z"
            fill="#FF4D6D"
            opacity="0.9"
          />
        </g>

        {/* Tiny Sparkle */}
        <text x="82" y="16" fill="#F59E0B" fontSize="9" fontWeight="bold" className="cat-sparkle">
          ✦
        </text>

        {/* ==============================================================
            1. ORANGE CAT (KUCING ORANGE / GINGER) - SEBELAH KIRI
            ============================================================== */}
        <g className="cat-orange-group">
          {/* Swishing Tail */}
          <path
            d="M 32 68 C 18 64, 10 50, 16 38 C 19 32, 25 36, 22 42 C 17 50, 24 58, 35 60 Z"
            fill="url(#gingerCatGrad)"
            stroke="#362925"
            strokeWidth="1.8"
            className="cat-orange-tail"
          />

          {/* Body */}
          <ellipse
            cx="48"
            cy="58"
            rx="22"
            ry="18"
            fill="url(#gingerCatGrad)"
            stroke="#362925"
            strokeWidth="2"
          />

          {/* Body Back Stripes */}
          <path d="M 38 48 Q 44 52 42 62" stroke="#BF531B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 32 54 Q 38 58 37 66" stroke="#BF531B" strokeWidth="2" strokeLinecap="round" />

          {/* Left Ear */}
          <polygon
            points="32,32 38,15 48,27"
            fill="url(#gingerCatGrad)"
            stroke="#362925"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="35,29 39,18 46,26" fill="url(#earPink)" />

          {/* Right Ear */}
          <polygon
            points="54,26 62,14 68,30"
            fill="url(#gingerCatGrad)"
            stroke="#362925"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="56,25 62,17 66,28" fill="url(#earPink)" />

          {/* Head */}
          <ellipse
            cx="50"
            cy="37"
            rx="18"
            ry="15"
            fill="url(#gingerCatGrad)"
            stroke="#362925"
            strokeWidth="2"
          />

          {/* Forehead Stripes */}
          <path d="M 50 24 L 50 30" stroke="#BF531B" strokeWidth="2" strokeLinecap="round" />
          <path d="M 45 25 L 47 30" stroke="#BF531B" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 55 25 L 53 30" stroke="#BF531B" strokeWidth="1.8" strokeLinecap="round" />

          {/* Cheek Fluffs */}
          <ellipse cx="43" cy="40" rx="3.5" ry="2" fill="#FFAAA6" opacity="0.6" />

          {/* Eyes (Happy Closed Cuddling Eyes ^_^) */}
          <path
            d="M 40 37 Q 44 33 47 37"
            fill="none"
            stroke="#362925"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 53 37 Q 56 33 60 37"
            fill="none"
            stroke="#362925"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Cute Nose & Mouth */}
          <polygon points="49,41 51,41 50,43" fill="#FF8FA3" stroke="#362925" strokeWidth="0.8" />
          <path
            d="M 47 44 Q 50 46 53 44"
            fill="none"
            stroke="#362925"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Whiskers */}
          <path d="M 33 39 L 26 38" stroke="#362925" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M 33 42 L 25 43" stroke="#362925" strokeWidth="1.2" strokeLinecap="round" />

          {/* Paws Resting / Hanging Over Frame Edge */}
          {/* Left Paw */}
          <rect
            x="38"
            y="70"
            width="9"
            height="11"
            rx="4.5"
            fill="#FFFFFF"
            stroke="#362925"
            strokeWidth="1.8"
          />
          <line x1="41" y1="76" x2="41" y2="79" stroke="#362925" strokeWidth="1" strokeLinecap="round" />
          <line x1="44" y1="76" x2="44" y2="79" stroke="#362925" strokeWidth="1" strokeLinecap="round" />

          {/* Right Paw */}
          <rect
            x="50"
            y="70"
            width="9"
            height="11"
            rx="4.5"
            fill="#FFFFFF"
            stroke="#362925"
            strokeWidth="1.8"
          />
          <line x1="53" y1="76" x2="53" y2="79" stroke="#362925" strokeWidth="1" strokeLinecap="round" />
          <line x1="56" y1="76" x2="56" y2="79" stroke="#362925" strokeWidth="1" strokeLinecap="round" />
        </g>

        {/* ==============================================================
            2. WHITE CAT (KUCING PUTIH) - SEBELAH KANAN (LEANING SWEETLY)
            ============================================================== */}
        <g className="cat-white-group">
          {/* Swishing Tail */}
          <path
            d="M 104 68 C 118 64, 126 50, 120 38 C 117 32, 111 36, 114 42 C 119 50, 112 58, 101 60 Z"
            fill="url(#whiteCatGrad)"
            stroke="#362925"
            strokeWidth="1.8"
            className="cat-white-tail"
          />

          {/* Body */}
          <ellipse
            cx="88"
            cy="58"
            rx="22"
            ry="18"
            fill="url(#whiteCatGrad)"
            stroke="#362925"
            strokeWidth="2"
          />

          {/* Left Ear */}
          <polygon
            points="70,29 76,14 84,26"
            fill="url(#whiteCatGrad)"
            stroke="#362925"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="73,27 77,17 83,25" fill="url(#earPink)" />

          {/* Right Ear */}
          <polygon
            points="90,27 100,15 106,32"
            fill="url(#whiteCatGrad)"
            stroke="#362925"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="92,26 99,18 103,29" fill="url(#earPink)" />

          {/* Head (Sweetly tilted towards orange cat) */}
          <ellipse
            cx="85"
            cy="38"
            rx="18"
            ry="15"
            fill="url(#whiteCatGrad)"
            stroke="#362925"
            strokeWidth="2"
          />

          {/* Blush Cheeks */}
          <ellipse cx="76" cy="41" rx="4" ry="2.2" fill="#FFAAA6" opacity="0.65" />
          <ellipse cx="94" cy="41" rx="4" ry="2.2" fill="#FFAAA6" opacity="0.65" />

          {/* Eyes (Happy Closed Blushing Eyes ^_^) */}
          <path
            d="M 75 37 Q 79 33 82 37"
            fill="none"
            stroke="#362925"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 88 37 Q 91 33 95 37"
            fill="none"
            stroke="#362925"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Cute Nose & Mouth */}
          <polygon points="84,41 86,41 85,43" fill="#FF8FA3" stroke="#362925" strokeWidth="0.8" />
          <path
            d="M 82 44 Q 85 46 88 44"
            fill="none"
            stroke="#362925"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Whiskers */}
          <path d="M 102 39 L 110 38" stroke="#362925" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M 102 42 L 111 43" stroke="#362925" strokeWidth="1.2" strokeLinecap="round" />

          {/* Paws Resting / Hanging Over Frame Edge */}
          {/* Left Paw */}
          <rect
            x="76"
            y="70"
            width="9"
            height="11"
            rx="4.5"
            fill="#FFFFFF"
            stroke="#362925"
            strokeWidth="1.8"
          />
          <line x1="79" y1="76" x2="79" y2="79" stroke="#362925" strokeWidth="1" strokeLinecap="round" />
          <line x1="82" y1="76" x2="82" y2="79" stroke="#362925" strokeWidth="1" strokeLinecap="round" />

          {/* Right Paw */}
          <rect
            x="88"
            y="70"
            width="9"
            height="11"
            rx="4.5"
            fill="#FFFFFF"
            stroke="#362925"
            strokeWidth="1.8"
          />
          <line x1="91" y1="76" x2="91" y2="79" stroke="#362925" strokeWidth="1" strokeLinecap="round" />
          <line x1="94" y1="76" x2="94" y2="79" stroke="#362925" strokeWidth="1" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};

