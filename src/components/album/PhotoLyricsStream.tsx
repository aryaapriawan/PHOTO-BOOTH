import React, { useRef } from 'react';
import { useAudioState, useAudioActions, useAudioTime } from '../../context/AudioContext';
import { synchronizedLyrics, memoryLyricsMap } from '../../data/lyrics';
import { WashiTape } from '../common/WashiTape';
import { Music, Sparkles } from 'lucide-react';

interface PhotoLyricsStreamProps {
  memoryId: number;
  rotation?: number;
  offsetX?: number;
  tapeType?: 'pink' | 'grid' | 'kraft';
  accent?: string;
}

const PhotoLyricsStreamComponent: React.FC<PhotoLyricsStreamProps> = ({
  memoryId,
  rotation = -2,
  offsetX = 0,
  tapeType = 'pink',
  accent = 'box-3d-gold',
}) => {
  const { isPlaying, activeLyricIndex } = useAudioState();
  const { seekAudio } = useAudioActions();

  const progressBarRef = useRef<HTMLDivElement>(null);
  const timeLabelRef = useRef<HTMLSpanElement>(null);

  // Direct 60 FPS DOM updates for progress bar & timestamp — ZERO React re-renders!
  useAudioTime((time) => {
    if (progressBarRef.current) {
      const pct = Math.min(100, Math.max(0, (time / 54) * 100));
      progressBarRef.current.style.width = `${pct}%`;
    }
    if (timeLabelRef.current) {
      const mins = Math.floor(time / 60);
      const secs = Math.floor(time % 60);
      timeLabelRef.current.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs} / 0:54`;
    }
  });

  const currentIdx = activeLyricIndex;

  // Photo's special assigned lyric focus
  const photoLyricIds = memoryLyricsMap[memoryId] || [1];
  const photoFocusLine = synchronizedLyrics.find((l) => photoLyricIds.includes(l.id)) || synchronizedLyrics[0];
  const isPhotoFocusActive = photoLyricIds.includes(synchronizedLyrics[currentIdx]?.id);

  // 3 Stable, Immutable-Height Lines (Previous, Current, Next)
  // This guarantees ZERO Layout Shift (CLS = 0) and eliminates screen shifting/shaking!
  const prevLine = currentIdx > 0 ? synchronizedLyrics[currentIdx - 1] : null;
  const currentLine = synchronizedLyrics[currentIdx] || synchronizedLyrics[0];
  const nextLine = currentIdx < synchronizedLyrics.length - 1 ? synchronizedLyrics[currentIdx + 1] : null;

  // Soften offset on mobile screens so it never overflows viewport
  const isMobile = typeof window !== 'undefined' ? window.innerWidth < 640 : false;
  const effectiveOffsetX = isMobile ? Math.max(-6, Math.min(6, offsetX * 0.35)) : offsetX;

  return (
    <div
      className="relative z-30 mt-4 sm:mt-5 w-full max-w-[285px] sm:max-w-[380px] select-none"
      style={{
        transform: `rotate(${rotation}deg) translateX(${effectiveOffsetX}px)`,
      }}
    >
      {/* Washi Tape holding the lyric card */}
      <WashiTape
        type={tapeType}
        angle={rotation > 0 ? -3 : 4}
        width="w-20"
        className="absolute -top-3 left-6 z-40 pointer-events-none"
      />

      {/* Spotify-style Lyrics Container (Neo-Brutalist 3D Box) - IMMUTABLE FIXED HEIGHT */}
      <div
        className={`box-3d ${accent} bg-[#FFFDF8] p-3.5 sm:p-4 rounded-2xl border-2 border-[#362925] shadow-lg flex flex-col justify-between h-[215px] min-h-[215px] max-h-[215px] overflow-hidden`}
      >
        {/* Header with audio progress & badge */}
        <div className="h-6 min-h-[24px] max-h-[24px] flex items-center justify-between border-b border-[#362925]/15 pb-1">
          <div className="flex items-center gap-1.5 text-[11px] font-sans font-bold uppercase tracking-wider text-[#362925]/75">
            <Music className="w-3.5 h-3.5 text-[#C98F91] shrink-0" />
            <span>Spotify Lyrics Stream</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#C98F91]">
            {isPlaying && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#C98F91] animate-ping shrink-0" />
            )}
            <span ref={timeLabelRef}>0:00 / 0:54</span>
          </div>
        </div>

        {/* Mini 3D Progress Bar */}
        <div className="w-full h-1.5 bg-[#362925]/10 rounded-full overflow-hidden border border-[#362925]/20 shrink-0">
          <div
            ref={progressBarRef}
            className="h-full bg-gradient-to-r from-[#C98F91] to-[#DDA15E] transition-all duration-150"
            style={{ width: '0%' }}
          />
        </div>

        {/* Multi-line Dynamic Lyrics Stream (Spotify Style) - FIXED 3 STABLE ROWS */}
        <div className="flex flex-col space-y-1.5 my-0.5 h-[104px] min-h-[104px] max-h-[104px] overflow-hidden justify-center shrink-0">
          {/* Row 1: Previous line */}
          <button
            type="button"
            disabled={!prevLine}
            onClick={() => prevLine && seekAudio(prevLine.startTime)}
            className="w-full h-8 min-h-[32px] max-h-[32px] text-left rounded-xl px-2.5 flex items-center gap-2 transition-colors duration-150 hover:bg-[#362925]/5 text-[#362925]/45 cursor-pointer disabled:cursor-default"
          >
            <span className="w-2 h-2 rounded-full shrink-0 bg-[#362925]/20" />
            <p className="font-sans font-medium text-xs sm:text-sm tracking-tight truncate leading-none">
              {prevLine ? prevLine.text : '♪ Beautiful in White'}
            </p>
          </button>

          {/* Row 2: Current active singing line */}
          <button
            type="button"
            onClick={() => seekAudio(currentLine.startTime)}
            className="w-full h-8 min-h-[32px] max-h-[32px] text-left rounded-xl px-2.5 flex items-center gap-2 bg-[#362925]/10 border border-[#362925]/20 text-[#362925] transition-colors duration-150 cursor-pointer shadow-xs"
          >
            <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-[#C98F91] ring-2 ring-[#C98F91]/40" />
            <p className="font-sans font-bold text-xs sm:text-sm tracking-tight truncate leading-none text-[#362925]">
              {currentLine.text}
            </p>
          </button>

          {/* Row 3: Next upcoming line */}
          <button
            type="button"
            disabled={!nextLine}
            onClick={() => nextLine && seekAudio(nextLine.startTime)}
            className="w-full h-8 min-h-[32px] max-h-[32px] text-left rounded-xl px-2.5 flex items-center gap-2 transition-colors duration-150 hover:bg-[#362925]/5 text-[#362925]/65 cursor-pointer disabled:cursor-default"
          >
            <span className="w-2 h-2 rounded-full shrink-0 bg-[#DDA15E]/50" />
            <p className="font-sans font-medium text-xs sm:text-sm tracking-tight truncate leading-none">
              {nextLine ? nextLine.text : '♪ ...'}
            </p>
          </button>
        </div>

        {/* Footer Status: Photo Special Dedication - FIXED 24px HEIGHT */}
        <div className="h-6 min-h-[24px] max-h-[24px] pt-1 border-t border-[#362925]/10 flex items-center justify-between text-[11px] font-sans overflow-hidden shrink-0">
          {isPhotoFocusActive ? (
            <div className="flex items-center gap-1.5 text-[#588157] font-bold truncate">
              <Sparkles className="w-3.5 h-3.5 text-[#588157] shrink-0" />
              <span className="truncate">♫ Momen Ini Sedang Dinyanyikan ♡</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[#362925]/60 font-medium truncate">
              <span className="text-[#C98F91] font-bold shrink-0">Kisah #{memoryId}:</span>
              <span className="truncate italic">"{photoFocusLine.text}"</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const PhotoLyricsStream = React.memo(PhotoLyricsStreamComponent);
