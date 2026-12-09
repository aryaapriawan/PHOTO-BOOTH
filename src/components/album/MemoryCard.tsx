import React from 'react';
import { Memory } from '../../types';
import { PolaroidFrame } from './PolaroidFrame';
import { PhotoLyricsStream } from './PhotoLyricsStream';
import { Sparkles } from 'lucide-react';

interface MemoryCardProps {
  memory: Memory;
  index: number;
}

const accentCycle = ['box-3d-gold', 'box-3d-green', 'box-3d-coral', 'box-3d-rose'];

const scatterStyles = [
  { rotation: -3.2, offsetX: -12, tapeType: 'pink' as const, accent: 'box-3d-rose' },
  { rotation: 3.5, offsetX: 14, tapeType: 'grid' as const, accent: 'box-3d-gold' },
  { rotation: -2.2, offsetX: -8, tapeType: 'kraft' as const, accent: 'box-3d-green' },
  { rotation: 2.8, offsetX: 12, tapeType: 'pink' as const, accent: 'box-3d-coral' },
  { rotation: -3.4, offsetX: -15, tapeType: 'grid' as const, accent: 'box-3d-gold' },
  { rotation: 2.5, offsetX: 10, tapeType: 'kraft' as const, accent: 'box-3d-rose' },
  { rotation: -2.8, offsetX: -10, tapeType: 'pink' as const, accent: 'box-3d-green' },
];

export const MemoryCard: React.FC<MemoryCardProps> = ({ memory, index }) => {
  const isLeft = memory.position === 'left';
  const textAccent = accentCycle[index % accentCycle.length];
  const polaroidAccent = accentCycle[(index + 2) % accentCycle.length];
  const scatter = scatterStyles[index % scatterStyles.length];

  return (
    <div
      id={`memory-${memory.id}`}
      data-memory-id={memory.id}
      className="relative w-full max-w-6xl mx-auto py-10 sm:py-16 px-4 sm:px-8 memory-card-section"
    >
      <div
        className={`flex flex-col ${
          isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
        } items-center justify-between gap-8 sm:gap-14 md:gap-20`}
      >
        {/* POLAROID + SPOTIFY-STYLE LYRICS STREAM COLUMN */}
        <div className="w-full md:w-1/2 flex flex-col items-center justify-center polaroid-container">
          {/* Main Polaroid Frame */}
          <div className="relative memory-polaroid-anchor" data-memory-anchor={memory.id}>
            <PolaroidFrame memory={memory} shadowColor={polaroidAccent} />
          </div>

          {/* SPOTIFY-STYLE RUNNING LYRICS STREAM UNDER PHOTO */}
          <PhotoLyricsStream
            memoryId={memory.id}
            rotation={scatter.rotation}
            offsetX={scatter.offsetX}
            tapeType={scatter.tapeType}
            accent={scatter.accent}
          />
        </div>

        {/* NARRATIVE TEXT CARD — Tactile 3D Solid Stacked Box */}
        <div
          className={`box-3d ${textAccent} w-full md:w-1/2 flex flex-col items-start space-y-4 p-6 sm:p-8 rounded-2xl bg-[#FFFDF8] border-2 border-[#362925] memory-text-container`}
        >
          {/* Chapter Badge */}
          <div className="box-3d box-3d-dark inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-xs tracking-wider uppercase font-serif font-bold text-[#362925]">
            <Sparkles className="w-3.5 h-3.5 text-[#C98F91]" />
            <span>Chapter {memory.chapter}</span>
          </div>

          <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#362925] tracking-tight leading-tight">
            {memory.title}
          </h3>

          <p className="font-handwritten text-2xl sm:text-3xl text-[#C98F91] font-semibold tracking-wide">
            {memory.date}
          </p>

          <p className="font-sans text-base sm:text-lg text-[#362925]/85 leading-relaxed font-normal max-w-xl">
            {memory.description}
          </p>

          <div className="w-20 h-1 bg-[#362925]/20 rounded-full mt-2" />
        </div>
      </div>
    </div>
  );
};
