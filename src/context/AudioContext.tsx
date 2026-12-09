import { createContext, useContext, useEffect, useRef } from 'react';
import { SongLyric } from '../data/lyrics';

export interface AudioActions {
  togglePlay: () => void;
  startAudio: () => void;
  pauseAudio: () => void;
  seekAudio: (time: number) => void;
}

export interface AudioState {
  isPlaying: boolean;
  activeLyricIndex: number;
  currentLyric: SongLyric;
  nextLyric: SongLyric | null;
  duration: number;
}

export interface AudioContextType extends AudioActions, AudioState {
  currentTime: number;
  subscribeTime: (callback: (time: number) => void) => () => void;
}

export const AudioContext = createContext<AudioContextType | null>(null);

/**
 * Full audio hook (backwards compatible)
 */
export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};

/**
 * Fine-grained hook for components that only need playback actions
 * (e.g., LoginGate, OpeningSection).
 * NEVER triggers re-renders on playback or lyric changes.
 */
export const useAudioActions = (): AudioActions => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudioActions must be used within an AudioProvider');
  }
  return {
    togglePlay: context.togglePlay,
    startAudio: context.startAudio,
    pauseAudio: context.pauseAudio,
    seekAudio: context.seekAudio,
  };
};

/**
 * Fine-grained hook for components that only need play state and active lyric.
 * Only re-renders when isPlaying changes or when active lyric line changes (~once every 3.6s).
 * Does NOT re-render on continuous audio time ticks!
 */
export const useAudioState = (): AudioState => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudioState must be used within an AudioProvider');
  }
  return {
    isPlaying: context.isPlaying,
    activeLyricIndex: context.activeLyricIndex,
    currentLyric: context.currentLyric,
    nextLyric: context.nextLyric,
    duration: context.duration,
  };
};

/**
 * High-performance direct subscription to audio currentTime.
 * Updates DOM or refs at 60 FPS without triggering React component re-renders!
 */
export const useAudioTime = (callback: (time: number) => void) => {
  const context = useContext(AudioContext);
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!context?.subscribeTime) return;
    const unsubscribe = context.subscribeTime((time) => {
      cbRef.current(time);
    });
    return unsubscribe;
  }, [context]);
};

