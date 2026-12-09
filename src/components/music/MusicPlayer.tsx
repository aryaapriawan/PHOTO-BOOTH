import React from 'react';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';
import { useAudioState, useAudioActions } from '../../context/AudioContext';

export const MusicPlayer: React.FC = () => {
  const { isPlaying } = useAudioState();
  const { togglePlay } = useAudioActions();

  return (
    <div className="fixed bottom-3.5 right-3 sm:bottom-6 sm:right-5 z-40">
      <div
        onClick={togglePlay}
        className="box-3d box-3d-dark flex items-center gap-1.5 sm:gap-2 bg-[#FFFDF8] px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl border-2 border-[#362925] text-[#362925] cursor-pointer select-none hover:bg-amber-50/50 transition-colors shadow-lg"
      >
        {/* Animated equalizer bars indicator */}
        <div className="flex items-end gap-[3px] h-3.5 w-4 mr-1">
          <span
            className={`w-[3px] bg-[#C98F91] rounded-full transition-all duration-300 ${
              isPlaying ? 'animate-[bounce_0.8s_infinite]' : 'h-1'
            }`}
            style={{ height: isPlaying ? '100%' : '20%' }}
          />
          <span
            className={`w-[3px] bg-[#C98F91] rounded-full transition-all duration-300 ${
              isPlaying ? 'animate-[bounce_1.1s_infinite_0.2s]' : 'h-1'
            }`}
            style={{ height: isPlaying ? '70%' : '30%' }}
          />
          <span
            className={`w-[3px] bg-[#C98F91] rounded-full transition-all duration-300 ${
              isPlaying ? 'animate-[bounce_0.9s_infinite_0.4s]' : 'h-1'
            }`}
            style={{ height: isPlaying ? '85%' : '15%' }}
          />
        </div>

        {/* Play / Pause button */}
        <button
          className="flex items-center gap-1.5 text-xs font-serif font-bold tracking-wide hover:text-[#C98F91] transition-colors"
          aria-label={isPlaying ? 'Pause romantic background music' : 'Play romantic background music'}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[#C98F91]" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-[#C98F91] fill-[#C98F91]" />
              <span>Play Song</span>
            </>
          )}
        </button>

        {/* Small volume indicator icon */}
        <div className="text-[#362925]/60 ml-0.5">
          {isPlaying ? <Volume2 className="w-3.5 h-3.5 text-[#588157]" /> : <VolumeX className="w-3.5 h-3.5" />}
        </div>
      </div>
    </div>
  );
};
