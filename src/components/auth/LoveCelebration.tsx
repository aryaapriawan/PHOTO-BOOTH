import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';

interface LoveCelebrationProps {
  onComplete: () => void;
}

export const LoveCelebration: React.FC<LoveCelebrationProps> = ({ onComplete }) => {
  // Auto-advance gently after flower has fully bloomed (3.4 seconds)
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3400);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090C12]/95 text-[#FFFDF8] px-4 select-none overflow-hidden"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Soft warm romantic ambient radial backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,143,145,0.18)_0%,rgba(9,12,18,0.98)_70%)] pointer-events-none" />

      {/* Subtle organic garden aura */}
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#588157]/10 blur-3xl pointer-events-none" />

      {/* BLOOMING FLOWER SVG (Dari Batang Sampai Bunganya Mekar - Silky Smooth 60 FPS) */}
      <div className="relative w-64 h-72 sm:w-72 sm:h-80 flex items-center justify-center">
        <svg
          viewBox="0 0 200 260"
          className="w-full h-full overflow-visible"
        >
          <defs>
            {/* Gradients for Petals & Stem */}
            <linearGradient id="stemGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#3F5338" />
              <stop offset="60%" stopColor="#588157" />
              <stop offset="100%" stopColor="#7E9971" />
            </linearGradient>

            <linearGradient id="leafGradLeft" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#4A6546" />
              <stop offset="100%" stopColor="#7E9971" />
            </linearGradient>

            <linearGradient id="leafGradRight" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4A6546" />
              <stop offset="100%" stopColor="#8EA980" />
            </linearGradient>

            <linearGradient id="outerPetalGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#B25059" />
              <stop offset="60%" stopColor="#C98F91" />
              <stop offset="100%" stopColor="#F5CDCF" />
            </linearGradient>

            <linearGradient id="midPetalGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#C2606A" />
              <stop offset="70%" stopColor="#E29DA0" />
              <stop offset="100%" stopColor="#FFF0F1" />
            </linearGradient>

            <linearGradient id="corePetalGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#DDA15E" />
              <stop offset="60%" stopColor="#F28482" />
              <stop offset="100%" stopColor="#FFFDF8" />
            </linearGradient>
          </defs>

          {/* 1. SEED / GROUND ROOT BASE */}
          <motion.circle
            cx="100"
            cy="245"
            r="4"
            fill="#588157"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.85 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />

          {/* 2. GROWING STEM (Batang Tumbuh dari Bawah ke Atas Secara Natural) */}
          <motion.path
            d="M 100 245 C 98 200, 105 160, 100 110"
            fill="none"
            stroke="url(#stemGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 } as any}
            animate={{ pathLength: 1 } as any}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* 3. LEAF 1 (Daun Kiri Bawah) */}
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.42, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '100px 195px' }}
          >
            <path
              d="M 100 195 C 75 198, 60 178, 76 168 C 90 173, 98 185, 100 195 Z"
              fill="url(#leafGradLeft)"
              stroke="#3F5338"
              strokeWidth="0.8"
            />
            {/* Leaf Vein */}
            <path
              d="M 100 195 Q 86 183 76 168"
              fill="none"
              stroke="#2E3F29"
              strokeWidth="0.6"
              opacity="0.5"
            />
          </motion.g>

          {/* 4. LEAF 2 (Daun Kanan Tengah) */}
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.65, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '100px 155px' }}
          >
            <path
              d="M 100 155 C 125 158, 140 138, 124 128 C 110 133, 102 145, 100 155 Z"
              fill="url(#leafGradRight)"
              stroke="#3F5338"
              strokeWidth="0.8"
            />
            {/* Leaf Vein */}
            <path
              d="M 100 155 Q 114 143 124 128"
              fill="none"
              stroke="#2E3F29"
              strokeWidth="0.6"
              opacity="0.5"
            />
          </motion.g>

          {/* 5. SEPAL / CALYX (Kelopak Daun Penyangga Kuntum Bunga) */}
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.4, ease: 'easeOut' }}
            style={{ transformOrigin: '100px 110px' }}
          >
            <path
              d="M 92 114 Q 100 120 108 114 Q 100 108 92 114 Z"
              fill="#4A6546"
            />
            <path
              d="M 94 112 Q 88 102 85 96 Q 92 102 96 110"
              fill="#588157"
            />
            <path
              d="M 106 112 Q 112 102 115 96 Q 108 102 104 110"
              fill="#588157"
            />
          </motion.g>

          {/* 6. THE FLOWER BLOOM (BUNGA MEKAR LAPIS DEMI LAPIS) */}
          <g transform="translate(100, 88)">
            
            {/* LAYER 1: OUTER BLOOMING PETALS (Mekar Melingkar Keluar) */}
            {[0, 60, 120, 180, 240, 300].map((angle, idx) => (
              <motion.g
                key={`outer-${angle}`}
                initial={{ scale: 0, rotate: angle - 20, opacity: 0 }}
                animate={{ scale: 1, rotate: angle, opacity: 0.95 }}
                transition={{
                  delay: 0.95 + idx * 0.04,
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: '0px 0px' }}
              >
                <path
                  d="M 0 0 C -18 -20, -18 -45, 0 -55 C 18 -45, 18 -20, 0 0 Z"
                  fill="url(#outerPetalGrad)"
                  stroke="#A8444D"
                  strokeWidth="0.6"
                />
              </motion.g>
            ))}

            {/* LAYER 2: MIDDLE PETALS (Mekar Lapisan Kedua Lebih Terbuka) */}
            {[30, 90, 150, 210, 270, 330].map((angle, idx) => (
              <motion.g
                key={`mid-${angle}`}
                initial={{ scale: 0, rotate: angle - 15, opacity: 0 }}
                animate={{ scale: 0.82, rotate: angle, opacity: 1 }}
                transition={{
                  delay: 1.15 + idx * 0.04,
                  duration: 0.65,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: '0px 0px' }}
              >
                <path
                  d="M 0 0 C -15 -18, -15 -38, 0 -48 C 15 -38, 15 -18, 0 0 Z"
                  fill="url(#midPetalGrad)"
                  stroke="#C98F91"
                  strokeWidth="0.5"
                />
              </motion.g>
            ))}

            {/* LAYER 3: INNER PETAL SWIRL (Kelopak Kuncup Bagian Dalam) */}
            {[15, 75, 135, 195, 255, 315].map((angle, idx) => (
              <motion.g
                key={`inner-${angle}`}
                initial={{ scale: 0, rotate: angle, opacity: 0 }}
                animate={{ scale: 0.58, rotate: angle + 10, opacity: 1 }}
                transition={{
                  delay: 1.35 + idx * 0.03,
                  duration: 0.6,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: '0px 0px' }}
              >
                <path
                  d="M 0 0 C -12 -14, -12 -30, 0 -38 C 12 -30, 12 -14, 0 0 Z"
                  fill="url(#corePetalGrad)"
                />
              </motion.g>
            ))}

            {/* LAYER 4: CENTER GOLDEN GLOWING PISTIL & HEART CORE */}
            <motion.g
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.15, 1], opacity: 1 }}
              transition={{ delay: 1.6, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Soft radial golden stamen aura */}
              <circle cx="0" cy="0" r="16" fill="#F4A261" opacity="0.25" />
              <circle cx="0" cy="0" r="11" fill="#FFFDF8" />
              <circle cx="0" cy="0" r="8.5" fill="#DDA15E" />
              
              {/* Little Center Heart */}
              <path
                d="M 0 3 C -4 0, -6 -3, -3 -6 C -1 -7, 0 -5, 0 -3 C 0 -5, 1 -7, 3 -6 C 6 -3, 4 0, 0 3 Z"
                fill="#B24C52"
              />
            </motion.g>

            {/* 7. FLOATING GOLDEN SPARKLES AROUND BLOOM (Cahaya Bunga Mekar) */}
            {[
              { x: -35, y: -45, delay: 1.7 },
              { x: 38,  y: -40, delay: 1.85 },
              { x: -25, y: 25,  delay: 1.95 },
              { x: 30,  y: 20,  delay: 1.8 },
            ].map((sp, idx) => (
              <motion.g
                key={`sparkle-${idx}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.25, 1], opacity: [0, 1, 0.85] }}
                transition={{ delay: sp.delay, duration: 0.45, ease: 'easeOut' }}
                transform={`translate(${sp.x}, ${sp.y})`}
              >
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#DDA15E"
                  fontSize="12"
                  fontWeight="bold"
                >
                  ✦
                </text>
              </motion.g>
            ))}

          </g>
        </svg>
      </div>

      {/* ROMANTIC WELCOME TEXT (Fade In Lembut Setelah Bunga Mekar) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.8, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mt-3 z-20 max-w-sm px-4"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-serif font-bold uppercase tracking-widest text-[#DDA15E] mb-2">
          <Sparkles className="w-3 h-3 text-[#DDA15E]" />
          <span>Cinta Kita Yang Terus Mekar</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#FFFDF8]">
          Arya & Puput ♡
        </h2>

        <p className="font-handwritten text-xl sm:text-2xl text-[#C98F91] font-semibold mt-1">
          "Seperti bunga yang mekar, kisah ini abadi..."
        </p>

        {/* Enter Album Button */}
        <motion.button
          onClick={onComplete}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.1, duration: 0.4, ease: 'easeOut' }}
          className="box-3d box-3d-gold mt-4 px-5 py-2 rounded-xl bg-[#DDA15E] border-2 border-[#362925] text-[#362925] font-serif font-bold text-xs sm:text-sm hover:bg-[#c98e4d] transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-95 shadow-md"
        >
          <span>Masuk ke Semesta Kita</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </motion.button>
      </motion.div>
    </motion.div>
  );
};
