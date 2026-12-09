import React from 'react';
import { motion } from 'framer-motion';
import { coupleNames } from '../../data/memories';
import { Heart, Sparkles, ChevronDown, Camera } from 'lucide-react';
import { useAudioActions } from '../../context/AudioContext';

interface OpeningSectionProps {
  onOpenStory: () => void;
  isOpen: boolean;
  onOpenPhotobooth?: () => void;
}

export const OpeningSection: React.FC<OpeningSectionProps> = ({ onOpenStory, onOpenPhotobooth }) => {
  const { startAudio } = useAudioActions();

  const handleOpen = () => {
    startAudio();
    onOpenStory();
  };
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 sm:px-6 overflow-hidden bg-transparent">

      {/* Floating Sparkles */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-[#DDA15E]/40 pointer-events-none select-none"
          initial={{
            x: `${15 + i * 16}%`,
            y: `${22 + (i % 3) * 22}%`,
            opacity: 0.25,
          }}
          animate={{
            y: [`${22 + (i % 3) * 22}%`, `${18 + (i % 3) * 22}%`, `${22 + (i % 3) * 22}%`],
            opacity: [0.25, 0.6, 0.25],
          }}
          transition={{
            duration: 5 + i,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <Sparkles className="w-4 h-4" />
        </motion.div>
      ))}

      {/* Center Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 flex flex-col items-center text-center max-w-2xl mx-auto py-12"
      >
        {/* Top Tag — 3D Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="box-3d box-3d-rose inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-[11px] sm:text-sm font-serif font-bold text-[#362925] mb-5 sm:mb-6"
        >
          <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C98F91] fill-[#C98F91]" />
          <span>{coupleNames.person1} & {coupleNames.person2} • Est. {coupleNames.since}</span>
        </motion.div>

        {/* Main Title */}
        <h1 className="font-serif text-4xl sm:text-6xl md:text-8xl font-bold text-[#362925] tracking-tight mb-3 sm:mb-4 leading-[1.1] sm:leading-[1.08]">
          {coupleNames.title}
        </h1>

        {/* Subtitle */}
        <p className="font-serif italic text-lg sm:text-2xl text-[#362925]/80 max-w-lg mb-6 sm:mb-8 leading-relaxed px-2">
          "{coupleNames.subtitle}"
        </p>

        {/* Envelope — 3D Box */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 300 }}
          className="box-3d box-3d-coral relative my-3 sm:my-4 cursor-pointer rounded-2xl bg-[#F3E7D7] border-2 border-[#362925] p-1.5 max-w-[85vw]"
          onClick={handleOpen}
        >
          <div className="w-48 sm:w-60 h-32 sm:h-38 bg-[#EFE3D5] rounded-xl border-2 border-[#362925]/30 relative flex items-center justify-center overflow-hidden">

            {/* Envelope flap lines */}
            <div className="absolute inset-0 border-t-[60px] sm:border-t-[75px] border-t-[#ebd8c5] border-l-[96px] sm:border-l-[120px] border-l-transparent border-r-[96px] sm:border-r-[120px] border-r-transparent top-0" />
            <div className="absolute inset-0 border-b-[68px] sm:border-b-[82px] border-b-[#dfcbb7] border-l-[96px] sm:border-l-[120px] border-l-transparent border-r-[96px] sm:border-r-[120px] border-r-transparent bottom-0" />

            {/* Wax Seal */}
            <div className="box-3d box-3d-dark relative z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#B24C52] border-2 border-[#362925] flex items-center justify-center">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFFDF8] fill-[#FFFDF8]" />
            </div>
          </div>

          <span className="font-handwritten text-lg sm:text-xl font-bold text-[#362925] mt-1.5 sm:mt-2 block">
            our story inside ♡
          </span>
        </motion.div>

        {/* Action Buttons: "Open Our Story" & "Bilik Foto LDR Online" */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-5 sm:mt-6 w-full px-4 max-w-sm sm:max-w-none">
          <motion.button
            onClick={handleOpen}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="box-3d box-3d-dark group relative w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl bg-[#DDA15E] text-[#362925] font-serif font-bold text-base sm:text-lg border-2 border-[#362925] hover:bg-[#c98e4d] transition-colors cursor-pointer shadow-md"
          >
            <span>Open Our Story</span>
            <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
          </motion.button>

          {onOpenPhotobooth && (
            <motion.button
              onClick={onOpenPhotobooth}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="box-3d box-3d-rose group relative w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl bg-[#FFFDF8] text-[#362925] font-serif font-bold text-base sm:text-lg border-2 border-[#362925] hover:bg-[#FEEAE6] transition-colors cursor-pointer shadow-md"
            >
              <Camera className="w-5 h-5 text-[#C98F91] group-hover:rotate-12 transition-transform" />
              <span>Bilik Foto LDR</span>
              <span className="w-2 h-2 rounded-full bg-[#588157] animate-ping" />
            </motion.button>
          )}
        </div>
      </motion.div>
    </section>
  );
};
