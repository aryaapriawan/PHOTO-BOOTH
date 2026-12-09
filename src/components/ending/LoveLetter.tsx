import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, Mail } from 'lucide-react';
import { loveLetterContent } from '../../data/memories';
import confetti from 'canvas-confetti';

export const LoveLetter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleLetter = () => {
    if (!isOpen) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.75 },
        colors: ['#C98F91', '#DDA15E', '#E07A5F', '#FFFDF8'],
      });
    }
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto my-16 px-4 flex flex-col items-center">
      {/* Header */}
      <div className="text-center mb-8">
        <span className="font-handwritten text-2xl text-[#C98F91] font-bold block mb-1">
          A personal note for you
        </span>
        <h2 className="font-serif text-4xl sm:text-5xl text-[#FFFDF8] font-bold drop-shadow-sm">
          The Sealed Letter
        </h2>
      </div>

      {/* Main Interactive Envelope Container */}
      <div className="relative w-full flex justify-center items-center min-h-[360px] sm:min-h-[460px] overflow-hidden py-4">
        {/* Responsive wrapper to prevent mobile overflow */}
        <div className="scale-[0.85] xs:scale-[0.92] sm:scale-100 origin-center transition-transform">
          {/* ENVELOPE BASE — 3D Stacked Box */}
          <div
            onClick={toggleLetter}
            className="box-3d box-3d-rose relative w-80 sm:w-96 h-52 sm:h-60 bg-[#EFE3D5] rounded-2xl border-2 border-[#362925] cursor-pointer group"
          >
          {/* Inner envelope shadow */}
          <div className="absolute inset-0 bg-[#E5D5C4] rounded-2xl" />

          {/* Left and Right triangular folds */}
          <div className="absolute inset-0 border-l-[160px] sm:border-l-[192px] border-l-[#ebd8c5] border-t-[104px] sm:border-t-[120px] border-t-transparent border-b-[104px] sm:border-b-[120px] border-b-transparent left-0 z-10" />
          <div className="absolute inset-0 border-r-[160px] sm:border-r-[192px] border-r-[#ebd8c5] border-t-[104px] sm:border-t-[120px] border-t-transparent border-b-[104px] sm:border-b-[120px] border-b-transparent right-0 z-10" />

          {/* Bottom triangular fold */}
          <div className="absolute inset-x-0 bottom-0 border-b-[110px] sm:border-b-[130px] border-b-[#dfcbb7] border-l-[160px] sm:border-l-[192px] border-l-transparent border-r-[160px] sm:border-r-[192px] border-r-transparent z-10" />

          {/* Top Flap (Animated) */}
          <motion.div
            className="absolute inset-x-0 top-0 border-t-[110px] sm:border-t-[130px] border-t-[#ebd8c5] border-l-[160px] sm:border-l-[192px] border-l-transparent border-r-[160px] sm:border-r-[192px] border-r-transparent origin-top z-20"
            animate={{
              rotateX: isOpen ? 180 : 0,
              zIndex: isOpen ? 0 : 20,
            }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          />

          {/* Wax Seal with Heart (visible when closed) */}
          {!isOpen && (
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
              className="box-3d box-3d-dark absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-14 h-14 rounded-full bg-[#B24C52] border-2 border-[#362925] flex flex-col items-center justify-center cursor-pointer"
            >
              <Heart className="w-6 h-6 text-[#FFFDF8] fill-[#FFFDF8]" />
              <div className="absolute -bottom-9 whitespace-nowrap box-3d box-3d-dark bg-[#FFFDF8] px-3 py-0.5 rounded-lg border-2 border-[#362925] text-[11px] font-serif font-bold text-[#362925]">
                Click to open
              </div>
            </motion.div>
          )}

          {/* UNFOLDING LETTER CONTENT */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: -80, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.8 }}
                transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="box-3d box-3d-gold absolute -left-4 -right-4 sm:-left-8 sm:-right-8 -top-32 bg-[#FFFDF8] rounded-2xl p-6 sm:p-10 border-2 border-[#362925] z-40 text-center select-text cursor-default"
              >
                {/* Vintage Letter Inner Frame */}
                <div className="border-2 border-[#362925]/20 p-6 sm:p-8 rounded-xl relative">
                  {/* Decorative corner accents */}
                  <div className="absolute top-2 left-2 text-[#C98F91] text-xs">✤</div>
                  <div className="absolute top-2 right-2 text-[#C98F91] text-xs">✤</div>
                  <div className="absolute bottom-2 left-2 text-[#C98F91] text-xs">✤</div>
                  <div className="absolute bottom-2 right-2 text-[#C98F91] text-xs">✤</div>

                  {/* Date & Salutation */}
                  <div className="flex justify-between items-center mb-6 text-xs text-[#362925]/70 font-serif font-bold">
                    <span>{loveLetterContent.date}</span>
                    <Sparkles className="w-4 h-4 text-[#DDA15E]" />
                  </div>

                  <p className="font-serif font-bold text-2xl sm:text-3xl text-[#362925] mb-6 text-left">
                    {loveLetterContent.salutation}
                  </p>

                  {/* Body Paragraphs */}
                  <div className="space-y-4 font-serif text-base sm:text-lg text-[#362925]/90 leading-relaxed text-left">
                    {loveLetterContent.body.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>

                  {/* Signature */}
                  <div className="mt-8 text-right">
                    <p className="font-serif italic text-sm text-[#362925]/70 mb-1">
                      {loveLetterContent.closing}
                    </p>
                    <p className="font-handwritten text-3xl sm:text-4xl text-[#C98F91] font-bold">
                      {loveLetterContent.signature}
                    </p>
                  </div>
                </div>

                {/* Close/Fold Letter Button */}
                <button
                  onClick={toggleLetter}
                  className="box-3d box-3d-dark mt-5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-xs font-serif font-bold text-[#362925] hover:bg-[#EFE3D5] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Fold letter back into envelope</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  </div>
  );
};
