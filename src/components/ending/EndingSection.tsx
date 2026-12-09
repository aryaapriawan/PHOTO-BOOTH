import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ArrowUp, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { coupleNames } from '../../data/memories';

export const EndingSection: React.FC = () => {
  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 100,
      origin: { y: 0.8 },
      colors: ['#C98F91', '#DDA15E', '#E07A5F', '#588157', '#FFFDF8'],
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative w-full py-24 sm:py-32 px-4 sm:px-6 bg-transparent text-center overflow-hidden border-t-2 border-white/10 backdrop-blur-[2px]">
      <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
        {/* Animated Heart Pulsing — 3D Box */}
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="box-3d box-3d-rose w-16 h-16 rounded-2xl bg-[#FFFDF8] border-2 border-[#362925] flex items-center justify-center mb-6 cursor-pointer"
          onClick={triggerConfetti}
        >
          <Heart className="w-8 h-8 text-[#C98F91] fill-[#C98F91]" />
        </motion.div>

        {/* Main Ending Title */}
        <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#FFFDF8] font-bold mb-4 leading-tight drop-shadow-md">
          This is not the end of our story.
        </h2>

        {/* Subtitle */}
        <p className="font-serif italic text-xl sm:text-2xl text-[#E8C9C5] max-w-lg mb-8 leading-relaxed">
          "There are still countless memories waiting to be made."
        </p>

        {/* Celebrate / Send Love Button — 3D Stacked Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-14">
          <button
            onClick={triggerConfetti}
            className="box-3d box-3d-dark inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#DDA15E] text-[#362925] border-2 border-[#362925] font-serif font-bold text-base hover:bg-[#c98e4d] transition-all"
          >
            <Sparkles className="w-4 h-4 text-[#362925]" />
            <span>Send Love & Sparkles</span>
          </button>

          <button
            onClick={scrollToTop}
            className="box-3d box-3d-dark inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FFFDF8] text-[#362925] border-2 border-[#362925] font-serif font-bold text-base hover:bg-[#EFE3D5] transition-all"
          >
            <ArrowUp className="w-4 h-4 text-[#C98F91]" />
            <span>Back to Beginning</span>
          </button>
        </div>

        {/* Scrapbook Sign-off Footnote Card — 3D Stacked Bar */}
        <div className="box-3d box-3d-rose p-4 px-6 rounded-2xl bg-[#FFFDF8] border-2 border-[#362925] w-full flex flex-col sm:flex-row items-center justify-between text-xs text-[#362925] font-sans gap-2">
          <p className="font-handwritten text-xl font-bold text-[#362925]">
            {coupleNames.person1} & {coupleNames.person2} — Forever & Always ♡
          </p>
          <p className="font-serif font-bold italic text-[#362925]/70">
            Handcrafted with love • Our Little Universe
          </p>
        </div>
      </div>
    </footer>
  );
};
