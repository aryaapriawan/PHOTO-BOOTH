import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, Sparkles, CheckCircle2, AlertCircle, Palette, Sliders, ArrowRight, RefreshCw, Video, Maximize2, Minimize2 } from 'lucide-react';
import { PhotoboothRole, PhotoboothFilter, PhotoboothFrame, PhotoboothLayout } from '../../types/photobooth';
import { playCountdownBeep, playShutterClick } from '../../utils/photoboothAudio';
import { PHOTOBOOTH_FILTERS } from './PhotoboothFilters';
import { PHOTOBOOTH_FRAMES } from './PhotoboothFrames';

// Mobile-safe camera constraints with progressive fallback for Android & iOS
export const requestUserCamera = async (): Promise<MediaStream> => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Browser Anda tidak mendukung akses kamera.');
  }

  const constraintOptions: MediaStreamConstraints[] = [
    {
      video: {
        facingMode: 'user',
        width: { ideal: 720 },
        height: { ideal: 960 },
      },
      audio: false,
    },
    {
      video: {
        facingMode: 'user',
      },
      audio: false,
    },
    {
      video: {
        facingMode: { ideal: 'user' },
      },
      audio: false,
    },
    {
      video: true,
      audio: false,
    },
  ];

  let lastErr: any = null;
  for (const constraints of constraintOptions) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      return stream;
    } catch (err: any) {
      lastErr = err;
      console.warn('Constraint fallback attempt:', constraints, err);
    }
  }

  throw lastErr || new Error('Tidak dapat mengaktifkan kamera.');
};

interface PhotoboothCameraProps {
  myRole: PhotoboothRole;
  onRoleChange: (newRole: PhotoboothRole) => void;
  coupleLeftName: string;
  coupleRightName: string;
  activeFilter: PhotoboothFilter;
  onFilterChange: (filter: PhotoboothFilter) => void;
  activeFrame: PhotoboothFrame;
  onFrameChange: (frame: PhotoboothFrame) => void;
  layout: PhotoboothLayout;
  onLayoutChange: (layout: PhotoboothLayout) => void;
  currentPoseIndex: number;
  totalPoses: number;
  isPartnerConnected: boolean;
  partnerName?: string;
  remoteStream: MediaStream | null;
  remoteLiveFrame?: string | null;
  localStream: MediaStream | null;
  onLocalStreamChange: (stream: MediaStream | null) => void;
  onSnapCapture: (leftDataUrl: string, rightDataUrl: string) => void;
  onStartSyncCountdown: () => void;
  isCountdownActive: boolean;
  onGoToPreview: () => void;
  capturedCount: number;
  onReconnect?: () => void;
  onSendLiveFrame?: (frameDataUrl: string) => void;
}

export const PhotoboothCamera: React.FC<PhotoboothCameraProps> = ({
  myRole,
  onRoleChange,
  coupleLeftName,
  coupleRightName,
  activeFilter,
  onFilterChange,
  activeFrame,
  onFrameChange,
  layout,
  onLayoutChange,
  currentPoseIndex,
  totalPoses,
  isPartnerConnected,
  partnerName,
  remoteStream,
  remoteLiveFrame,
  localStream,
  onLocalStreamChange,
  onSnapCapture,
  onStartSyncCountdown,
  isCountdownActive,
  onGoToPreview,
  capturedCount,
  onReconnect,
  onSendLiveFrame,
}) => {
  const [isCameraFullscreen, setIsCameraFullscreen] = useState(false);
  const cameraBoxRef = useRef<HTMLDivElement | null>(null);

  const toggleCameraFullscreen = async () => {
    try {
      if (!isCameraFullscreen) {
        if (cameraBoxRef.current?.requestFullscreen) {
          await cameraBoxRef.current.requestFullscreen();
        }
        try {
          await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.('landscape');
        } catch {
          // Ignore if browser/OS disallows orientation lock
        }
        setIsCameraFullscreen(true);
      } else {
        try {
          (screen.orientation as unknown as { unlock?: () => void })?.unlock?.();
        } catch {
          // Ignore
        }
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
        setIsCameraFullscreen(false);
      }
    } catch {
      setIsCameraFullscreen((prev) => !prev);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        try {
          (screen.orientation as unknown as { unlock?: () => void })?.unlock?.();
        } catch {
          // Ignore
        }
        setIsCameraFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isActivatingCamera, setIsActivatingCamera] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);

  // Manual fallback photos (if camera off or uploaded)
  const [leftManualPhoto, setLeftManualPhoto] = useState<string | null>(null);
  const [rightManualPhoto, setRightManualPhoto] = useState<string | null>(null);

  const leftVideoRef = useRef<HTMLVideoElement | null>(null);
  const rightVideoRef = useRef<HTMLVideoElement | null>(null);

  // Synchronize a stream to a video element safely (supporting Android & iOS WebKit)
  const syncVideoStream = useCallback((
    videoEl: HTMLVideoElement | null,
    stream: MediaStream | null
  ) => {
    if (!videoEl) return;
    if (stream) {
      if (videoEl.srcObject !== stream) {
        videoEl.srcObject = stream;
      }
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      videoEl.playsInline = true;
      videoEl.setAttribute('playsinline', 'true');
      videoEl.setAttribute('webkit-playsinline', 'true');
      videoEl.setAttribute('muted', 'true');

      const tryPlay = () => {
        if (videoEl && videoEl.paused) {
          videoEl.play().catch(() => {});
        }
      };

      videoEl.onloadedmetadata = tryPlay;
      videoEl.oncanplay = tryPlay;
      tryPlay();
    } else {
      videoEl.srcObject = null;
    }
  }, []);

  // Start webcam with progressive mobile fallback
  const startCamera = useCallback(async () => {
    try {
      setIsActivatingCamera(true);
      setCameraError(null);
      const stream = await requestUserCamera();
      onLocalStreamChange(stream);
    } catch (err: any) {
      console.warn('Camera access denied or unavailable:', err);
      setCameraError('Izin kamera belum aktif. Ketuk "Izinkan & Aktifkan Kamera" atau periksa izin browser.');
    } finally {
      setIsActivatingCamera(false);
    }
  }, [onLocalStreamChange]);

  useEffect(() => {
    if (!localStream) {
      startCamera();
    }
  }, [localStream, startCamera]);

  // Update both video elements immediately whenever localStream, remoteStream, or myRole changes!
  useEffect(() => {
    const leftTarget = (myRole === 'left' || myRole === 'both') ? localStream : remoteStream;
    const rightTarget = (myRole === 'right' || myRole === 'both') ? localStream : (myRole === 'left' ? remoteStream : null);

    syncVideoStream(leftVideoRef.current, leftTarget);
    syncVideoStream(rightVideoRef.current, rightTarget);
  }, [localStream, remoteStream, myRole, syncVideoStream]);

  // Callback ref for left video ensures immediate stream binding when mounted
  const setLeftVideoRef = useCallback((el: HTMLVideoElement | null) => {
    leftVideoRef.current = el;
    const leftTarget = (myRole === 'left' || myRole === 'both') ? localStream : remoteStream;
    syncVideoStream(el, leftTarget);
  }, [myRole, localStream, remoteStream, syncVideoStream]);

  // Callback ref for right video ensures immediate stream binding when mounted
  const setRightVideoRef = useCallback((el: HTMLVideoElement | null) => {
    rightVideoRef.current = el;
    const rightTarget = (myRole === 'right' || myRole === 'both') ? localStream : (myRole === 'left' ? remoteStream : null);
    syncVideoStream(el, rightTarget);
  }, [myRole, localStream, remoteStream, syncVideoStream]);

  // Continuous high-frequency live frame broadcasting (8-9 FPS / 120ms)
  // This guarantees an instant, silky-smooth live feed across devices!
  useEffect(() => {
    if (!onSendLiveFrame) return;

    let isBusy = false;
    const interval = setInterval(async () => {
      if (isBusy) return;
      isBusy = true;

      try {
        const activeVideo = (myRole === 'left' || myRole === 'both') ? leftVideoRef.current : rightVideoRef.current;
        let frame: string | null = null;

        // Option 1: Canvas capture from active HTMLVideoElement
        if (activeVideo && activeVideo.videoWidth > 0 && activeVideo.readyState >= 1) {
          const canvas = document.createElement('canvas');
          canvas.width = 180;
          canvas.height = 135;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(activeVideo, 0, 0, 180, 135);
            frame = canvas.toDataURL('image/jpeg', 0.4);
          }
        }
        // Option 2: Fallback direct hardware grab via ImageCapture API
        else if (localStream && (window as any).ImageCapture) {
          const videoTrack = localStream.getVideoTracks()[0];
          if (videoTrack && videoTrack.readyState === 'live') {
            try {
              const ic = new (window as any).ImageCapture(videoTrack);
              const bitmap = await ic.grabFrame();
              const canvas = document.createElement('canvas');
              canvas.width = 180;
              canvas.height = 135;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.drawImage(bitmap, 0, 0, 180, 135);
                frame = canvas.toDataURL('image/jpeg', 0.4);
              }
            } catch (e) {}
          }
        }

        if (frame) {
          onSendLiveFrame(frame);
        }
      } catch (e) {
      } finally {
        isBusy = false;
      }
    }, 120);

    return () => clearInterval(interval);
  }, [myRole, localStream, onSendLiveFrame]);

  // Capture frame from video element
  const captureVideoFrame = (videoEl: HTMLVideoElement | null): string => {
    if (!videoEl || !videoEl.videoWidth) return '';
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    // Mirror horizontally so it looks natural like a mirror / selfie
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.92);
  };

  // Perform snapshot capture
  const executeSnap = useCallback(() => {
    setIsFlashing(true);
    playShutterClick();

    setTimeout(() => {
      setIsFlashing(false);

      const leftSnap = captureVideoFrame(leftVideoRef.current);
      const rightSnap = captureVideoFrame(rightVideoRef.current);

      let finalLeft = leftManualPhoto;
      let finalRight = rightManualPhoto;

      if (myRole === 'left') {
        // Left is Arya (Local), Right is Puput (Remote)
        finalLeft = finalLeft || leftSnap;
        finalRight = finalRight || (remoteStream ? rightSnap : remoteLiveFrame || '');
      } else if (myRole === 'right') {
        // Left is Arya (Remote), Right is Puput (Local)
        finalLeft = finalLeft || (remoteStream ? leftSnap : remoteLiveFrame || '');
        finalRight = finalRight || rightSnap;
      } else {
        // Both / Foto Bersama (1 Kamera): cukup 1 foto!
        finalLeft = finalLeft || leftSnap;
        finalRight = '';
      }

      onSnapCapture(finalLeft || '', finalRight || '');
    }, 150);
  }, [myRole, leftManualPhoto, rightManualPhoto, remoteStream, remoteLiveFrame, onSnapCapture]);

  // Countdown timer trigger
  useEffect(() => {
    if (!isCountdownActive) {
      setCountdown(null);
      return;
    }

    let count = 3;
    setCountdown(count);
    playCountdownBeep(880);

    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        playCountdownBeep(880 + (4 - count) * 110);
      } else if (count === 0) {
        setCountdown(0);
        playCountdownBeep(1320, 0.15);
        clearInterval(timer);
        executeSnap();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isCountdownActive, executeSnap]);

  // Handle manual photo upload for left or right slot
  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>, slot: 'left' | 'right') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (slot === 'left') setLeftManualPhoto(dataUrl);
      if (slot === 'right') setRightManualPhoto(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // Check if remote stream has active video track
  const hasLiveRemoteStream = Boolean(
    remoteStream &&
    remoteStream.getVideoTracks().length > 0 &&
    remoteStream.getVideoTracks()[0].readyState === 'live'
  );

  return (
    <div className="relative w-full flex flex-col items-center space-y-4">
      {/* Top Status & Controls */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#FFFDF8] border-2 border-[#362925] rounded-2xl box-3d box-3d-rose">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#588157] animate-pulse" />
          <span className="text-xs font-mono font-bold text-[#362925]">
            POSE {currentPoseIndex + 1} / {totalPoses}
          </span>
          <span className="text-[11px] font-sans text-[#362925]/60">
            ({capturedCount} foto tersimpan)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeFrame.patternType === 'grunge_scrapbook' || activeFrame.patternType === 'y2k_music' ? (
            <span className="text-[11px] font-serif font-bold text-[#362925] bg-[#DDA15E]/20 border border-[#DDA15E]/50 rounded-lg px-2.5 py-0.5">
              {activeFrame.patternType === 'grunge_scrapbook' ? '6 Pose (Frame Grunge)' : '1 Foto (Frame Y2K)'}
            </span>
          ) : (
            <>
              <span className="text-xs font-serif font-bold text-[#362925]">
                Layout:
              </span>
              <div className="inline-flex rounded-lg bg-neutral-100 p-0.5 border border-[#362925]/30">
                {[
                  { id: '4-pose', label: '4 Pose' },
                  { id: '3-pose', label: '3 Pose' },
                  { id: '2-pose', label: '2 Pose' },
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onLayoutChange(l.id as PhotoboothLayout)}
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-serif font-bold transition-all cursor-pointer ${
                      layout === l.id
                        ? 'bg-[#DDA15E] text-[#362925] shadow-xs'
                        : 'text-[#362925]/60 hover:text-[#362925]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-serif font-bold text-[#C98F91]">
          {isPartnerConnected ? (
            <span className="inline-flex items-center gap-1.5 text-[#588157] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{partnerName ? `${partnerName} Live` : 'Pasangan Live Video'} ♡</span>
            </span>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-[#362925]/60 text-[11px]">
                {myRole === 'both' ? 'Mode Kamera Solo' : 'Menunggu pasangan di room...'}
              </span>
              {onReconnect && myRole !== 'both' && (
                <button
                  type="button"
                  onClick={onReconnect}
                  title="Hubungkan ulang"
                  className="p-1 rounded-md bg-neutral-100 hover:bg-neutral-200 text-[#362925] border border-[#362925]/20 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* DUAL CAMERA VIEWFINDER (Arya di Kiri & Puput di Kanan — Live Video Call) */}
      <div
        ref={cameraBoxRef}
        className={
          isCameraFullscreen
            ? 'fixed inset-0 z-50 w-screen h-screen bg-black flex items-center justify-center overflow-hidden'
            : 'relative w-full aspect-[4/3] sm:aspect-[16/9] max-w-4xl bg-[#14161B] rounded-2xl border-2 sm:border-4 border-[#362925] overflow-hidden shadow-2xl flex'
        }
      >
        {/* Fullscreen Toggle Button — top-right of camera */}
        <button
          type="button"
          onClick={toggleCameraFullscreen}
          title={isCameraFullscreen ? 'Keluar Mode Layar Penuh' : 'Perlebar Kamera (Layar Penuh)'}
          className="absolute top-3 right-3 z-30 p-2 rounded-xl bg-black/55 hover:bg-black/75 text-white border border-white/25 backdrop-blur-xs transition-all cursor-pointer shadow-lg"
        >
          {isCameraFullscreen ? <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />}
        </button>
        {/* Shutter Flash Overlay */}
        {isFlashing && (
          <div className="absolute inset-0 bg-white z-50 animate-out fade-out duration-200 pointer-events-none" />
        )}

        {/* Big Countdown Overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/45 backdrop-blur-xs pointer-events-none">
            <div className="scale-110 sm:scale-125 animate-bounce">
              <span className="font-serif text-7xl sm:text-9xl font-extrabold text-[#FFFDF8] drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)]">
                {countdown > 0 ? countdown : 'SMILE! ♡'}
              </span>
            </div>
            <p className="font-handwritten text-xl sm:text-3xl text-[#DDA15E] font-bold mt-1 sm:mt-2 text-center px-2">
              Pasang pose termanis kalian! ✨
            </p>
          </div>
        )}

        {/* =========================================================================
            LEFT VIEWPORT (Arya / Pasangan 1)
            - Jika myRole === 'left': Kamera Lokal Arya
            - Jika myRole === 'right': Live Video Call Arya dari Remote
            - Jika myRole === 'both': Kamera Lokal (Solo)
            ========================================================================= */}
        <div className={`relative h-full bg-neutral-900 overflow-hidden flex flex-col items-center justify-center ${myRole === 'both' ? 'w-full' : 'w-1/2 border-r-2 border-white/20'}`}>
          {/* Label Badge */}
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-20 px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg bg-black/60 backdrop-blur-xs border border-white/20 text-[10px] sm:text-[11px] font-serif font-bold text-white flex items-center gap-1 sm:gap-1.5 shadow-md">
            <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${myRole === 'left' || myRole === 'both' ? 'bg-[#588157]' : 'bg-[#C98F91]'}`} />
            <span>{myRole === 'both' ? 'Foto Bersama (1 Kamera)' : coupleLeftName}</span>
            {myRole === 'left' ? (
              <span className="text-[9px] sm:text-[10px] text-amber-300 font-mono font-bold">
                (Anda - Kamera Aktif)
              </span>
            ) : myRole === 'right' ? (
              <span className="text-[9px] sm:text-[10px] text-emerald-300 font-mono flex items-center gap-1">
                <Video className="w-2.5 h-2.5" />
                {hasLiveRemoteStream ? '(Live HD)' : remoteLiveFrame ? '(Live Stream)' : isPartnerConnected ? '(Terhubung)' : '(Menunggu)'}
              </span>
            ) : (
              <span className="text-[9px] sm:text-[10px] text-amber-300 font-mono">
                (Solo)
              </span>
            )}
          </div>

          {/* Left Visual Content */}
          {leftManualPhoto ? (
            <img
              src={leftManualPhoto}
              alt={coupleLeftName}
              className={`w-full h-full ${isCameraFullscreen ? 'object-contain' : 'object-cover'}`}
              style={{ filter: activeFilter.cssFilter }}
            />
          ) : (myRole === 'left' || myRole === 'both') ? (
            // Kamera Lokal Arya
            localStream ? (
              <video
                ref={setLeftVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full transform -scale-x-100 ${isCameraFullscreen ? 'object-contain' : 'object-cover'}`}
                style={{ filter: activeFilter.cssFilter }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-3 text-center text-white/80">
                <Camera className="w-8 h-8 mb-2 text-amber-300 animate-pulse" />
                <p className="text-xs font-serif font-bold">Kamera Belum Aktif</p>
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={isActivatingCamera}
                  className="mt-2 text-xs font-serif font-bold bg-[#DDA15E] hover:bg-[#c98e4d] text-[#362925] px-3 py-1.5 rounded-xl border border-[#362925] transition-all cursor-pointer shadow-md"
                >
                  {isActivatingCamera ? 'Membuka Kamera...' : '📸 Aktifkan Kamera HP'}
                </button>
              </div>
            )
          ) : (
            // Remote Video Call / Live Stream Viewport Arya
            <div className="relative w-full h-full flex items-center justify-center">
              {/* 30 FPS Live HD WebRTC Video Element */}
              <video
                ref={setLeftVideoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 w-full h-full transform -scale-x-100 transition-opacity duration-200 ${isCameraFullscreen ? 'object-contain' : 'object-cover'} ${
                  hasLiveRemoteStream ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }`}
                style={{ filter: activeFilter.cssFilter }}
              />

              {/* Fast 10 FPS Realtime Live Frame Stream (Silky smooth fallback) */}
              {remoteLiveFrame && !hasLiveRemoteStream && (
                <img
                  src={remoteLiveFrame}
                  alt={coupleLeftName}
                  className={`absolute inset-0 w-full h-full transform -scale-x-100 ${isCameraFullscreen ? 'object-contain' : 'object-cover'}`}
                  style={{ filter: activeFilter.cssFilter }}
                />
              )}

              {/* Placeholder when neither stream nor frame is available */}
              {!hasLiveRemoteStream && !remoteLiveFrame && (
                <div className="flex flex-col items-center justify-center p-3 text-center text-white/70">
                  <Camera className="w-7 h-7 sm:w-8 sm:h-8 mb-1.5 opacity-50" />
                  <p className="text-xs font-serif font-semibold">Kamera {coupleLeftName}</p>
                  <p className="text-[10px] text-white/50 mt-0.5">
                    {isPartnerConnected ? 'Menghubungkan video...' : 'Menunggu Arya di HP/Laptop miliknya...'}
                  </p>
                  {onReconnect && (
                    <button
                      type="button"
                      onClick={onReconnect}
                      className="mt-2 text-[10px] sm:text-[11px] font-serif font-bold text-amber-300 hover:text-amber-200 bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg border border-amber-300/40 transition-all cursor-pointer shadow-xs flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Refresh Video</span>
                    </button>
                  )}
                  <label className="mt-1.5 text-[10px] underline cursor-pointer hover:text-white text-white/50">
                    Atau Upload Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadPhoto(e, 'left')}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          )}
        </div>

        {/* =========================================================================
            RIGHT VIEWPORT (Puput / Pasangan 2)
            - Jika myRole === 'right': Kamera Lokal Puput
            - Jika myRole === 'left': Live Video Call Puput dari Remote
            - Jika myRole === 'both': Kamera Lokal (Solo)
            ========================================================================= */}
        {myRole !== 'both' && (
        <div className="relative w-1/2 h-full bg-neutral-900 overflow-hidden flex flex-col items-center justify-center">
          {/* Label Badge */}
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg bg-black/60 backdrop-blur-xs border border-white/20 text-[10px] sm:text-[11px] font-serif font-bold text-white flex items-center gap-1 sm:gap-1.5 shadow-md">
            <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${myRole === 'right' ? 'bg-[#588157]' : 'bg-[#DDA15E]'}`} />
            <span>{coupleRightName}</span>
            {myRole === 'right' ? (
              <span className="text-[9px] sm:text-[10px] text-amber-300 font-mono font-bold">
                (Anda - Kamera Aktif)
              </span>
            ) : myRole === 'left' ? (
              <span className="text-[9px] sm:text-[10px] text-emerald-300 font-mono flex items-center gap-1">
                <Video className="w-2.5 h-2.5" />
                {hasLiveRemoteStream ? '(Live HD 30 FPS)' : remoteLiveFrame ? '(Live Stream Lancar)' : isPartnerConnected ? '(Terhubung)' : '(Menunggu)'}
              </span>
            ) : (
              <span className="text-[9px] sm:text-[10px] text-amber-300 font-mono">
                (Solo)
              </span>
            )}
          </div>

          {/* Right Visual Content */}
          {rightManualPhoto ? (
            <img
              src={rightManualPhoto}
              alt={coupleRightName}
              className={`w-full h-full ${isCameraFullscreen ? 'object-contain' : 'object-cover'}`}
              style={{ filter: activeFilter.cssFilter }}
            />
          ) : myRole === 'right' ? (
            // Kamera Lokal Puput
            localStream ? (
              <video
                ref={setRightVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full transform -scale-x-100 ${isCameraFullscreen ? 'object-contain' : 'object-cover'}`}
                style={{ filter: activeFilter.cssFilter }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-3 text-center text-white/80">
                <Camera className="w-8 h-8 mb-2 text-rose-300 animate-pulse" />
                <p className="text-xs font-serif font-bold">Kamera Belum Aktif</p>
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={isActivatingCamera}
                  className="mt-2 text-xs font-serif font-bold bg-[#C98F91] hover:bg-[#b57a7c] text-white px-3 py-1.5 rounded-xl border border-[#362925] transition-all cursor-pointer shadow-md"
                >
                  {isActivatingCamera ? 'Membuka Kamera...' : '📸 Aktifkan Kamera HP'}
                </button>
              </div>
            )
          ) : (
            // Remote Video Call / Live Stream Viewport Puput
            <div className="relative w-full h-full flex items-center justify-center">
              {/* 30 FPS Live HD WebRTC Video Element */}
              <video
                ref={setRightVideoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 w-full h-full transform -scale-x-100 transition-opacity duration-200 ${isCameraFullscreen ? 'object-contain' : 'object-cover'} ${
                  hasLiveRemoteStream ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }`}
                style={{ filter: activeFilter.cssFilter }}
              />

              {/* Fast 10 FPS Realtime Live Frame Stream (Silky smooth fallback) */}
              {remoteLiveFrame && !hasLiveRemoteStream && (
                <img
                  src={remoteLiveFrame}
                  alt={coupleRightName}
                  className={`absolute inset-0 w-full h-full transform -scale-x-100 ${isCameraFullscreen ? 'object-contain' : 'object-cover'}`}
                  style={{ filter: activeFilter.cssFilter }}
                />
              )}

              {/* Placeholder when neither stream nor frame is available */}
              {!hasLiveRemoteStream && !remoteLiveFrame && (
                <div className="flex flex-col items-center justify-center p-3 text-center text-white/70">
                  <Camera className="w-7 h-7 sm:w-8 sm:h-8 mb-1.5 opacity-50" />
                  <p className="text-xs font-serif font-semibold">Kamera {coupleRightName}</p>
                  <p className="text-[10px] text-white/50 mt-0.5">
                    {isPartnerConnected ? 'Menghubungkan video...' : 'Menunggu Puput di HP miliknya...'}
                  </p>
                  {onReconnect && (
                    <button
                      type="button"
                      onClick={onReconnect}
                      className="mt-2 text-[10px] sm:text-[11px] font-serif font-bold text-amber-300 hover:text-amber-200 bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg border border-amber-300/40 transition-all cursor-pointer shadow-xs flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Refresh Video</span>
                    </button>
                  )}
                  <label className="mt-1.5 text-[10px] underline cursor-pointer hover:text-white text-white/50">
                    Atau Upload Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadPhoto(e, 'right')}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
        )}

        {/* Floating Quick Shutter Button — always reachable without scrolling */}
        <button
          type="button"
          disabled={countdown !== null}
          onClick={onStartSyncCountdown}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-full bg-[#DDA15E]/95 hover:bg-[#c98e4d] text-[#362925] font-serif font-bold text-xs sm:text-sm border-2 border-[#362925] flex items-center gap-2 shadow-xl backdrop-blur-xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          <Camera className="w-4 h-4" />
          <span>Ambil Pose #{currentPoseIndex + 1}</span>
        </button>
      </div>

      {/* =========================================================================
          FITUR 1: PILIHAN FILTER KAMERA LANGSUNG (LIVE FILTER SELECTOR)
          10 Filter Kamera & Foto yang langsung mengubah tampilan kamera secara real-time!
          ========================================================================= */}
      <div className="w-full max-w-4xl bg-[#FFFDF8] p-3.5 rounded-2xl border-2 border-[#362925] box-3d box-3d-rose">
        <div className="flex items-center justify-between mb-2 pb-1 border-b border-[#362925]/15">
          <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-[#362925]">
            <Sparkles className="w-4 h-4 text-[#C98F91]" />
            <span>Pilih Filter Kamera (10 Filter Live)</span>
          </div>
          <span className="text-[11px] font-sans text-[#362925]/70">
            Aktif: <strong className="text-[#C98F91]">{activeFilter.name}</strong>
          </span>
        </div>

        {/* 10 Filters Scrollable Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {PHOTOBOOTH_FILTERS.map((fil) => (
            <button
              key={fil.id}
              type="button"
              onClick={() => onFilterChange(fil)}
              className={`shrink-0 px-3 py-1.5 rounded-xl border-2 text-xs font-serif font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeFilter.id === fil.id
                  ? 'bg-[#C98F91] text-white border-[#362925] shadow-sm scale-105 ring-2 ring-[#C98F91]/50'
                  : 'bg-white text-[#362925] border-[#362925]/25 hover:border-[#362925] hover:bg-neutral-50'
              }`}
            >
              <span>{fil.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* =========================================================================
          FITUR 2: PILIHAN GAYA BINGKAI FOTO LANGSUNG (FRAME STYLE BAR)
          8 Gaya Warna Bingkai Foto yang bisa dipilih langsung sebelum/saat foto!
          ========================================================================= */}
      <div className="w-full max-w-4xl bg-[#FFFDF8] p-3.5 rounded-2xl border-2 border-[#362925] box-3d box-3d-gold">
        <div className="flex items-center justify-between mb-2 pb-1 border-b border-[#362925]/15">
          <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-[#362925]">
            <Palette className="w-4 h-4 text-[#DDA15E]" />
            <span>Pilih Gaya Warna Bingkai Foto (8 Gaya Bingkai)</span>
          </div>
          <span className="text-[11px] font-sans text-[#362925]/70">
            Bingkai: <strong className="text-[#362925]">{activeFrame.name}</strong>
          </span>
        </div>

        {/* 8 Frames Badges */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {PHOTOBOOTH_FRAMES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onFrameChange(f)}
              className={`shrink-0 px-3 py-1.5 rounded-xl border-2 text-xs font-serif font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeFrame.id === f.id
                  ? 'border-[#362925] ring-2 ring-[#DDA15E] bg-[#FAF5EE] shadow-sm scale-105'
                  : 'bg-white border-[#362925]/25 hover:border-[#362925] hover:bg-neutral-50'
              }`}
            >
              <span
                className="w-4 h-4 rounded-full border border-black/30 shrink-0"
                style={{ backgroundColor: f.bgColor }}
              />
              <span className="text-[#362925]">{f.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Role Selector & Capture Trigger Controls */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
        {/* Role Toggle Selector */}
        <div className="inline-flex p-1 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] box-3d box-3d-dark text-xs font-serif font-bold">
          <button
            type="button"
            onClick={() => onRoleChange('left')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              myRole === 'left' ? 'bg-[#C98F91] text-white shadow-xs' : 'text-[#362925] hover:bg-neutral-100'
            }`}
          >
            👦 Saya {coupleLeftName} (Kiri)
          </button>
          <button
            type="button"
            onClick={() => onRoleChange('right')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              myRole === 'right' ? 'bg-[#DDA15E] text-white shadow-xs' : 'text-[#362925] hover:bg-neutral-100'
            }`}
          >
            👧 Saya {coupleRightName} (Kanan)
          </button>
          <button
            type="button"
            onClick={() => onRoleChange('both')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              myRole === 'both' ? 'bg-[#588157] text-white shadow-xs' : 'text-[#362925] hover:bg-neutral-100'
            }`}
          >
            📸 Foto Bersama
          </button>
        </div>

        {/* Action Buttons: Shutter & View Preview */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          {/* Tombol ke Desain Bingkai / Preview */}
          <button
            type="button"
            onClick={onGoToPreview}
            className="box-3d box-3d-dark w-full sm:w-auto px-4 py-2.5 sm:py-3 rounded-2xl bg-[#FFFDF8] hover:bg-[#FAF5EE] text-[#362925] font-serif font-bold text-xs sm:text-sm border-2 border-[#362925] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-[#DDA15E]" />
            <span>Desain & Stiker</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* SNAP BUTTON — Grand 3D Shutter Button */}
          <button
            type="button"
            disabled={countdown !== null}
            onClick={onStartSyncCountdown}
            className="box-3d box-3d-gold w-full sm:w-auto px-5 sm:px-8 py-3 rounded-2xl bg-[#DDA15E] hover:bg-[#c98e4d] text-[#362925] font-serif font-bold text-sm sm:text-lg border-2 border-[#362925] flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 cursor-pointer shadow-lg"
          >
            <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Ambil Pose #{currentPoseIndex + 1}</span>
            <span className="hidden sm:inline font-mono text-xs">(Hitung Mundur 3s)</span>
          </button>
        </div>
      </div>

      {cameraError && (
        <div className="mt-3 text-xs text-amber-800 bg-amber-50 border border-amber-300 px-3 py-2 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{cameraError}</span>
          </div>
          <button
            type="button"
            onClick={startCamera}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-serif font-bold text-xs rounded-lg cursor-pointer"
          >
            Aktifkan Izin Kamera
          </button>
        </div>
      )}
    </div>
  );
};
