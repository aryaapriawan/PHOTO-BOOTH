import React, { useState } from 'react';
import { Memory } from '../../types';
import { WashiTape } from '../common/WashiTape';
import { PushPin } from '../common/PushPin';
import { PerchedCoupleCats } from '../common/PerchedCoupleCats';
import { Heart, Calendar } from 'lucide-react';

interface PolaroidFrameProps {
  memory: Memory;
  className?: string;
  shadowColor?: string;
}

const colorVariants = ['box-3d-rose', 'box-3d-gold', 'box-3d-green', 'box-3d-coral'];

export const PolaroidFrame: React.FC<PolaroidFrameProps> = ({ memory, className = '', shadowColor }) => {
  const [imgError, setImgError] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const colorClass = shadowColor || colorVariants[(memory.id - 1) % colorVariants.length];

  return (
    <div
      className={`relative group inline-block ${className}`}
      style={{
        transform: `rotate(${memory.rotation}deg)`,
      }}
    >
      {/* Tape or Pin Decoration at Top */}
      {memory.tape && memory.tape !== 'none' && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30">
          <WashiTape type={memory.tape} angle={memory.tapeAngle || 0} width="w-28" />
        </div>
      )}

      {memory.pin && memory.pin !== 'none' && (
        <div className="absolute -top-2 left-6 z-30">
          <PushPin type={memory.pin} />
        </div>
      )}

      {/* ADORABLE PERCHED COUPLE CATS (Kucing Orange & Putih Bertengger Berduaan) */}
      <div className="absolute -top-10 sm:-top-13 right-2 sm:right-6 z-40 pointer-events-none group-hover:scale-105 group-hover:-translate-y-0.5 transition-all duration-300">
        <PerchedCoupleCats size="md" />
      </div>

      {/* Main Polaroid Card Container — 3D Stacked Solid Border */}
      <div className={`box-3d ${colorClass} bg-[#FFFDF8] p-3 sm:p-4 pb-4.5 sm:pb-6 rounded-2xl border-2 border-[#362925] relative overflow-hidden`}>
        
        {/* Polaroid Inner Frame / Image Container */}
        <div className="relative aspect-[4/3] sm:aspect-[4/3.5] w-[72vw] sm:w-80 md:w-96 max-w-[285px] sm:max-w-none overflow-hidden rounded-xl bg-[#EFE3D5] border-2 border-[#362925]/20">
          {!imgError ? (
            <img
              src={memory.image}
              alt={memory.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 filter contrast-[1.02] brightness-[0.98]"
              loading="lazy"
              decoding="async"
            />
          ) : (
            /* Fallback aesthetic illustration when image is loading or missing */
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFE3D5] to-[#E8C9C5]/30 p-6 text-center">
              <Heart className="w-10 h-10 text-romantic-accent/60 mb-2 animate-pulse" />
              <p className="font-serif text-lg text-romantic-text font-medium">{memory.title}</p>
              <span className="font-handwritten text-sm text-romantic-muted mt-1">{memory.date}</span>
            </div>
          )}

          {/* Vignette / Warm Photo Film Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-30 pointer-events-none" />

          {/* Like Heart Button on Polaroid */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsLiked(!isLiked);
            }}
            aria-label="Favorite memory"
            className="box-3d box-3d-dark absolute bottom-2.5 right-2.5 p-1.5 rounded-full bg-white text-[#C98F91] border-2 border-[#362925] hover:scale-110 active:scale-95 transition-all"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isLiked ? 'fill-[#C98F91] text-[#C98F91]' : 'text-[#C98F91]'
              }`}
            />
          </button>
        </div>

        {/* Polaroid Bottom Notes & Date Stamp */}
        <div className="mt-3.5 px-1 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            {/* Handwritten Note */}
            <p className="font-handwritten text-xl sm:text-2xl text-[#362925] font-semibold tracking-wide">
              {memory.note || memory.title}
            </p>

            {/* Vintage Postmark / Stamp */}
            {memory.stamp && (
              <span className="box-3d box-3d-dark text-[10px] font-bold uppercase font-mono tracking-widest px-2 py-0.5 bg-[#FFFDF8] border-2 border-[#362925] text-[#362925] rounded-md -rotate-2 select-none">
                {memory.stamp}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-[#362925]/70 mt-2 pt-2 border-t-2 border-[#362925]/15">
            <span className="flex items-center gap-1 font-serif font-bold text-xs">
              <Calendar className="w-3.5 h-3.5 text-[#C98F91]" />
              {memory.date}
            </span>
            {memory.location && (
              <span className="text-[11px] font-sans font-medium truncate max-w-[140px] text-[#362925]/75">
                📍 {memory.location}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
