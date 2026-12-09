import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { synchronizedLyrics, SONG_DURATION } from '../data/lyrics';
import { AudioContext } from './AudioContext';

const AUTH_STORAGE_KEY = 'our_little_universe_auth';

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLyricIndex, setActiveLyricIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasStartedRef = useRef(false);

  // Set of subscribers for direct 60 FPS time updates (zero React re-renders)
  const timeSubscribersRef = useRef<Set<(time: number) => void>>(new Set());

  const subscribeTime = useCallback((callback: (time: number) => void) => {
    timeSubscribersRef.current.add(callback);
    return () => {
      timeSubscribersRef.current.delete(callback);
    };
  }, []);

  // Check if currently authenticated
  const checkIsAuth = () => {
    if (typeof window === 'undefined') return false;
    return (
      sessionStorage.getItem(AUTH_STORAGE_KEY) === 'granted' ||
      localStorage.getItem(AUTH_STORAGE_KEY) === 'granted'
    );
  };

  const currentLyric = synchronizedLyrics[activeLyricIndex] || synchronizedLyrics[0];
  const nextLyric = synchronizedLyrics[activeLyricIndex + 1] || null;

  const startAudio = useCallback(() => {
    // STRICT RULE: Never play audio if on login screen / not logged in
    if (!checkIsAuth()) {
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = false;
    audio.volume = 1.0;
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        hasStartedRef.current = true;
      })
      .catch((err) => {
        console.warn('Audio waiting for user gesture:', err);
      });
  }, []);

  const pauseAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  }, []);

  const seekAudio = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const safeTime = Math.max(0, Math.min(time, SONG_DURATION - 0.1));
    audio.currentTime = safeTime;
    setCurrentTime(safeTime);

    // Update active lyric index immediately
    const newIdx = synchronizedLyrics.findIndex(
      (l) => safeTime >= l.startTime && safeTime < l.endTime
    );
    if (newIdx !== -1) {
      setActiveLyricIndex(newIdx);
    }

    // Broadcast to time subscribers
    timeSubscribersRef.current.forEach((cb) => cb(safeTime));

    if (audio.paused && checkIsAuth()) {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (!checkIsAuth()) return;

    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.muted = false;
      audio.volume = 1.0;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((e) => console.error('Play error:', e));
    }
  }, [isPlaying]);

  // High-performance animation frame loop:
  // 1. Broadcasts raw time to direct DOM subscribers (progress bars) at 60 FPS without React re-renders.
  // 2. Only triggers a React state update for activeLyricIndex when the song moves to a new line (~once every 3.6s)!
  useEffect(() => {
    let animId: number;
    let lastIdx = -1;
    let lastStateTime = 0;

    const tick = (now: number) => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        const t = audio.currentTime;

        // Broadcast to fast DOM subscribers
        timeSubscribersRef.current.forEach((cb) => cb(t));

        // Find active lyric index
        const idx = synchronizedLyrics.findIndex(
          (l) => t >= l.startTime && t < l.endTime
        );
        const resolvedIdx = idx !== -1 ? idx : 0;
        if (resolvedIdx !== lastIdx) {
          lastIdx = resolvedIdx;
          setActiveLyricIndex(resolvedIdx);
        }

        // Throttle state currentTime updates to 300ms for fallback useAudio consumers
        if (now - lastStateTime >= 300) {
          setCurrentTime(t);
          lastStateTime = now;
        }
      }
      animId = requestAnimationFrame(tick);
    };

    if (isPlaying) {
      animId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying]);

  // Handle looping & audio events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      audio.currentTime = 0;
      setCurrentTime(0);
      setActiveLyricIndex(0);
      timeSubscribersRef.current.forEach((cb) => cb(0));
      if (checkIsAuth()) {
        audio.play().catch(() => {});
      }
    };

    const handlePause = () => {
      if (!audio.seeking) {
        setIsPlaying(false);
      }
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
    };
  }, []);

  // If already authenticated on load, start audio on first gesture
  useEffect(() => {
    if (!checkIsAuth()) return;

    const handleFirstInteraction = () => {
      if (!hasStartedRef.current && checkIsAuth()) {
        startAudio();
      }
    };

    window.addEventListener('click', handleFirstInteraction, { passive: true, once: true });
    window.addEventListener('scroll', handleFirstInteraction, { passive: true, once: true });
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true, once: true });

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('scroll', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, [startAudio]);

  const contextValue = useMemo(
    () => ({
      isPlaying,
      activeLyricIndex,
      currentTime,
      duration: SONG_DURATION,
      currentLyric,
      nextLyric,
      togglePlay,
      startAudio,
      pauseAudio,
      seekAudio,
      subscribeTime,
    }),
    [
      isPlaying,
      activeLyricIndex,
      currentTime,
      currentLyric,
      nextLyric,
      togglePlay,
      startAudio,
      pauseAudio,
      seekAudio,
      subscribeTime,
    ]
  );

  return (
    <AudioContext.Provider value={contextValue}>
      {/* Hidden Global Audio Element pointing to user's uploaded song */}
      <audio
        ref={audioRef}
        loop
        preload="auto"
        playsInline
      >
        <source src="/music/song.mp4" type="audio/mp4" />
        <source src="/music/background.mp3" type="audio/mpeg" />
        <source src="/music.mp4" type="audio/mp4" />
        <source src="/SOUND LAGU BUAT WEB INI 1.mp4" type="audio/mp4" />
      </audio>

      {children}
    </AudioContext.Provider>
  );
};
