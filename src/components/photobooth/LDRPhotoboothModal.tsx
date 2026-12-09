import React, { useState, useCallback } from 'react';
import { X, Camera, Copy, Check, Users, Heart, Video, LogIn, PlusCircle, ArrowLeft } from 'lucide-react';
import {
  PhotoboothPhoto,
  PhotoboothFrame,
  PhotoboothFilter,
  PhotoboothLayout,
  PhotoboothRole,
  PlacedSticker,
} from '../../types/photobooth';
import { PHOTOBOOTH_FRAMES } from './PhotoboothFrames';
import { PHOTOBOOTH_FILTERS } from './PhotoboothFilters';
import { usePhotoboothP2P } from './usePhotoboothP2P';
import { PhotoboothCamera, requestUserCamera } from './PhotoboothCamera';
import { PhotoboothStripPreview } from './PhotoboothStripPreview';

interface LDRPhotoboothModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const getInitialRoomParams = () => {
  let initialRole: PhotoboothRole = 'left';
  let initialRoom = 'puput-arya';
  let hasUrlInvite = false;

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const r = params.get('room');
    if (r) {
      initialRoom = r.trim();
      hasUrlInvite = true;
    }

    const roleParam = params.get('role')?.toLowerCase();
    if (roleParam === 'puput' || roleParam === 'right') {
      initialRole = 'right';
      hasUrlInvite = true;
    } else if (roleParam === 'arya' || roleParam === 'left') {
      initialRole = 'left';
      hasUrlInvite = true;
    } else if (roleParam === 'both' || roleParam === 'solo') {
      initialRole = 'both';
    }
  }

  return { initialRole, initialRoom, hasUrlInvite };
};

export const LDRPhotoboothModal: React.FC<LDRPhotoboothModalProps> = ({ isOpen, onClose }) => {
  const initial = getInitialRoomParams();

  // Navigation stage: 'lobby' (Buat / Masukkan ID Room / Foto Bersama) | 'camera' (Live Video Call) | 'preview' (Hasil Strip & Download)
  const [stage, setStage] = useState<'lobby' | 'camera' | 'preview'>('lobby');
  const [lobbyTab, setLobbyTab] = useState<'create' | 'join' | 'together'>(initial.hasUrlInvite ? 'join' : 'create');

  // Room & Role state
  const [roomId, setRoomId] = useState(initial.initialRoom);
  const [joinRoomInput, setJoinRoomInput] = useState(initial.initialRoom);
  const [myRole, setMyRole] = useState<PhotoboothRole>(initial.initialRole);
  const [isCopied, setIsCopied] = useState(false);
  const [lobbyError, setLobbyError] = useState<string | null>(null);
  const [isStartingCamera, setIsStartingCamera] = useState(false);

  // Camera stream shared between PhotoboothCamera and usePhotoboothP2P
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  // Photobooth state
  const [coupleLeftName, setCoupleLeftName] = useState('Arya');
  const [coupleRightName, setCoupleRightName] = useState('Puput');
  const [caption, setCaption] = useState('Eaaaa');

  const [layout, setLayout] = useState<PhotoboothLayout>('4-pose');
  const [activeFrame, setActiveFrame] = useState<PhotoboothFrame>(PHOTOBOOTH_FRAMES[0]); // Midnight Black
  const [activeFilter, setActiveFilter] = useState<PhotoboothFilter>(PHOTOBOOTH_FILTERS[0]);
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);

  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  // Frame Grunge adalah frame khusus dengan 6 jendela foto (2 polaroid + 4 film),
  // jadi selalu membutuhkan 6 pose dan tiap pose mengisi satu jendela secara urut.
  const isGrungeFrame = activeFrame.patternType === 'grunge_scrapbook';
  const isY2kFrame = activeFrame.patternType === 'y2k_music';
  const totalPoses = isGrungeFrame ? 6 : isY2kFrame ? 1 : layout === '4-pose' ? 4 : layout === '3-pose' ? 3 : 2;

  const [photos, setPhotos] = useState<PhotoboothPhoto[]>([]);
  const [isCountdownActive, setIsCountdownActive] = useState(false);

  // Format today's date
  const dateString = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  });

  // P2P Hook for remote WebRTC + BroadcastChannel video call & real-time sync
  const {
    isPartnerConnected,
    partnerName,
    remoteStream,
    remoteLiveFrame,
    sendMessage,
    sendLiveFrame,
    reconnect,
  } = usePhotoboothP2P({
    roomId,
    myRole,
    myName: myRole === 'left' ? coupleLeftName : coupleRightName,
    localStream,
    onRemotePhotoReceived: (data) => {
      setPhotos((prev) => {
        const next = [...prev];
        const existing = next[data.poseIndex] || {
          id: data.poseIndex + 1,
          leftImage: '',
          rightImage: '',
          timestamp: Date.now(),
        };

        if (data.role === 'left') {
          existing.leftImage = data.image;
        } else {
          existing.rightImage = data.image;
        }
        next[data.poseIndex] = existing;
        return next;
      });
    },
    onRemoteCountdownTriggered: () => {
      setIsCountdownActive(true);
    },
    onRemoteFrameChanged: (frameId) => {
      const found = PHOTOBOOTH_FRAMES.find((f) => f.id === frameId);
      if (found) setActiveFrame(found);
    },
    onRemoteFilterChanged: (filterId) => {
      const found = PHOTOBOOTH_FILTERS.find((f) => f.id === filterId);
      if (found) setActiveFilter(found);
    },
  });

  // Action: Launch camera from direct user button tap (Required by Android Chrome!)
  const handleLaunchSession = async (targetRoomId: string, role: PhotoboothRole) => {
    if (!targetRoomId.trim()) {
      setLobbyError('Silakan masukkan ID Room terlebih dahulu!');
      return;
    }

    setLobbyError(null);
    setIsStartingCamera(true);

    try {
      const stream = await requestUserCamera();
      setLocalStream(stream);
      setRoomId(targetRoomId.trim());
      setMyRole(role);
      setStage('camera');

      if (typeof window !== 'undefined') {
        localStorage.setItem('ldr_photobooth_role', role);
      }

      // Announce presence immediately
      sendMessage({
        type: 'ROLE_ANNOUNCE',
        senderRole: role,
        senderName: role === 'left' ? coupleLeftName : coupleRightName,
      });

      if (role === 'right') {
        sendMessage({
          type: 'REQUEST_CALL',
          senderRole: 'right',
          senderName: coupleRightName,
        });
      }
    } catch (err: any) {
      console.warn('Camera initiation error on Android:', err);
      setLobbyError('Izin kamera belum aktif. Pastikan Anda mengizinkan akses kamera saat diminta browser!');
    } finally {
      setIsStartingCamera(false);
    }
  };

  // Trigger sync countdown across both screens
  const handleStartCountdown = useCallback(() => {
    setIsCountdownActive(true);
    sendMessage({
      type: 'START_COUNTDOWN',
      senderRole: myRole,
      senderName: myRole === 'left' ? coupleLeftName : coupleRightName,
    });
  }, [myRole, coupleLeftName, coupleRightName, sendMessage]);

  // Handle snapped photos for current pose
  const handleSnapCapture = useCallback(
    (leftDataUrl: string, rightDataUrl: string) => {
      setIsCountdownActive(false);

      const capturedPhoto: PhotoboothPhoto = {
        id: currentPoseIndex + 1,
        leftImage: leftDataUrl,
        rightImage: rightDataUrl,
        timestamp: Date.now(),
      };

      setPhotos((prev) => {
        const next = [...prev];
        next[currentPoseIndex] = capturedPhoto;
        return next;
      });

      // Broadcast photo to partner
      if (myRole === 'left' && leftDataUrl) {
        sendMessage({
          type: 'PHOTO_SNAPPED',
          senderRole: 'left',
          senderName: coupleLeftName,
          payload: { poseIndex: currentPoseIndex, role: 'left', image: leftDataUrl },
        });
      } else if (myRole === 'right' && rightDataUrl) {
        sendMessage({
          type: 'PHOTO_SNAPPED',
          senderRole: 'right',
          senderName: coupleRightName,
          payload: { poseIndex: currentPoseIndex, role: 'right', image: rightDataUrl },
        });
      }

      // Progress to next pose or complete session
      if (currentPoseIndex + 1 < totalPoses) {
        setCurrentPoseIndex((prev) => prev + 1);
      } else {
        setTimeout(() => {
          setStage('preview');
        }, 600);
      }
    },
    [currentPoseIndex, totalPoses, myRole, coupleLeftName, coupleRightName, sendMessage]
  );

  // Copy Room Link tailored for partner to open on their device
  const handleCopyRoom = () => {
    const partnerRole = myRole === 'left' ? 'puput' : 'arya';
    const partnerLabel = myRole === 'left' ? 'Puput' : 'Arya';
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://my-album-wanpum.web.app';
    const shareUrl = `${origin}/?photobooth=1&room=${encodeURIComponent(roomId)}&role=${partnerRole}`;
    const textToCopy = `Halo sayang ${partnerLabel}! Buka link ini yuk buat fotbar online berdua sama aku sekarang di Room "${roomId}": ${shareUrl} ♡`;

    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  // Restart shoot
  const handleRetakeAll = () => {
    setPhotos([]);
    setCurrentPoseIndex(0);
    setStage('camera');
  };

  const handleClose = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }
    setStage('lobby');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-[#FAF5EE] rounded-2xl sm:rounded-3xl border-2 sm:border-4 border-[#362925] p-3 sm:p-8 box-3d box-3d-gold shadow-2xl my-auto max-h-[95vh] overflow-y-auto select-none">
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="box-3d box-3d-rose absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-30 p-1.5 sm:p-2 rounded-full bg-[#FFFDF8] border-2 border-[#362925] text-[#362925] hover:bg-neutral-100 transition-all cursor-pointer"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* MODAL HEADER */}
        <div className="text-center mb-4 sm:mb-6 pr-6 pl-2 sm:px-0">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-[11px] sm:text-xs font-serif font-bold text-[#362925] mb-2 box-3d box-3d-dark">
            <Camera className="w-3.5 h-3.5 text-[#DDA15E]" />
            <span>LDR Photobooth Online (Live Video Call)</span>
            <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C98F91] fill-[#C98F91]" />
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#362925] tracking-tight">
            Bilik Foto Online Arya & Puput
          </h2>

          <p className="font-handwritten text-lg sm:text-2xl text-[#C98F91] font-semibold mt-0.5 sm:mt-1">
            "Meski berjarak, kita tetap bisa berpose bersama dalam satu strip cinta ♡"
          </p>
        </div>

        {/* =========================================================================
            STAGE 1: LOBBY PILIHAN (BUAT ID ROOM ATAU MASUKKAN ID ROOM)
            Layar pertama saat masuk agar user bisa memilih Buat Room / Masukkan Room
            dan tombol tap langsung memicu izin kamera Android dengan aman!
            ========================================================================= */}
        {stage === 'lobby' && (
          <div className="w-full max-w-xl mx-auto flex flex-col items-center py-2 sm:py-4">
            {/* Lobby Tab Switcher: Buat Room vs Masukkan ID Room vs Foto Bersama Langsung */}
            <div className="w-full grid grid-cols-3 gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-[#FFFDF8] border-2 border-[#362925] box-3d box-3d-sand mb-5">
              <button
                type="button"
                onClick={() => {
                  setLobbyTab('create');
                  setLobbyError(null);
                  if (myRole === 'right') setMyRole('left');
                }}
                className={`py-2.5 px-2 sm:px-3 rounded-xl font-serif font-bold text-[11px] sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  lobbyTab === 'create'
                    ? 'bg-[#DDA15E] text-[#362925] shadow-xs scale-101 border border-[#362925]'
                    : 'text-[#362925]/70 hover:bg-neutral-100'
                }`}
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">1. Buat Room</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLobbyTab('join');
                  setLobbyError(null);
                  if (myRole === 'left') setMyRole('right');
                }}
                className={`py-2.5 px-2 sm:px-3 rounded-xl font-serif font-bold text-[11px] sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  lobbyTab === 'join'
                    ? 'bg-[#C98F91] text-white shadow-xs scale-101 border border-[#362925]'
                    : 'text-[#362925]/70 hover:bg-neutral-100'
                }`}
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span className="truncate">2. Masuk Room</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLobbyTab('together');
                  setLobbyError(null);
                  setMyRole('both');
                }}
                className={`py-2.5 px-2 sm:px-3 rounded-xl font-serif font-bold text-[11px] sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  lobbyTab === 'together'
                    ? 'bg-[#588157] text-white shadow-xs scale-101 border border-[#362925]'
                    : 'text-[#362925]/70 hover:bg-neutral-100'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span className="truncate">3. Foto Bersama</span>
              </button>
            </div>

            {lobbyError && (
              <div className="w-full mb-4 p-3 rounded-2xl bg-amber-50 border-2 border-amber-400 text-xs font-serif font-bold text-amber-900 text-center animate-shake">
                ⚠️ {lobbyError}
              </div>
            )}

            {/* TAB 1: BUAT ID ROOM BARU */}
            {lobbyTab === 'create' && (
              <div className="w-full p-4 sm:p-6 rounded-3xl bg-[#FFFDF8] border-3 border-[#362925] box-3d box-3d-gold flex flex-col items-center">
                <div className="w-12 h-12 rounded-2xl bg-[#FAF5EE] border-2 border-[#362925] flex items-center justify-center text-2xl mb-3 shadow-xs">
                  🏠
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#362925] mb-1">
                  Buat ID Room Baru
                </h3>
                <p className="font-sans text-xs text-[#362925]/70 text-center mb-4 max-w-sm">
                  Tentukan ID Room untuk sesi foto kalian. Setelah masuk, bagikan link Room ke WhatsApp pasangan.
                </p>

                {/* Room ID Input */}
                <div className="w-full mb-4">
                  <label className="block text-xs font-serif font-bold text-[#362925] mb-1 text-left">
                    Tentukan ID Room:
                  </label>
                  <input
                    type="text"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    placeholder="misal: puput-arya"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#362925] font-mono text-sm font-bold text-[#362925] bg-[#FAF5EE] focus:outline-none focus:ring-2 focus:ring-[#DDA15E]"
                  />
                </div>

                {/* Role Choice */}
                <div className="w-full mb-5">
                  <label className="block text-xs font-serif font-bold text-[#362925] mb-1 text-left">
                    Pilih Peran Anda di Perangkat Ini:
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMyRole('left')}
                      className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        myRole === 'left'
                          ? 'bg-[#E8C9C5] border-[#362925] ring-2 ring-[#DDA15E] shadow-sm font-bold text-[#362925]'
                          : 'bg-white border-[#362925]/25 text-[#362925]/70 hover:bg-neutral-50'
                      }`}
                    >
                      <div className="text-xl mb-1">👦</div>
                      <div className="font-serif text-xs font-bold">Saya Arya</div>
                      <div className="text-[10px] text-[#362925]/60">Kamera Kiri</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMyRole('right')}
                      className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        myRole === 'right'
                          ? 'bg-[#F6DED8] border-[#362925] ring-2 ring-[#C98F91] shadow-sm font-bold text-[#362925]'
                          : 'bg-white border-[#362925]/25 text-[#362925]/70 hover:bg-neutral-50'
                      }`}
                    >
                      <div className="text-xl mb-1">👧</div>
                      <div className="font-serif text-xs font-bold">Saya Puput</div>
                      <div className="text-[10px] text-[#362925]/60">Kamera Kanan</div>
                    </button>
                  </div>
                </div>

                {/* Big Action Button (Trigger user gesture for Android camera permission!) */}
                <button
                  type="button"
                  disabled={isStartingCamera}
                  onClick={() => handleLaunchSession(roomId, myRole)}
                  className="box-3d box-3d-gold w-full py-3.5 px-4 rounded-2xl bg-[#DDA15E] hover:bg-[#c98e4d] text-[#362925] font-serif font-bold text-sm sm:text-base border-2 border-[#362925] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-98 disabled:opacity-50"
                >
                  <Camera className="w-5 h-5" />
                  <span>{isStartingCamera ? 'Membuka Kamera HP/Laptop...' : 'Buat Room & Nyalakan Kamera ♡'}</span>
                </button>

                {/* Solo Mode Option */}
                <button
                  type="button"
                  onClick={() => handleLaunchSession(roomId, 'both')}
                  className="mt-3 text-xs font-serif font-bold text-[#362925]/70 hover:text-[#362925] underline cursor-pointer"
                >
                  Atau Masuk Mode Solo (Foto Sendiri)
                </button>
              </div>
            )}

            {/* TAB 2: MASUKKAN ID ROOM PASANGAN */}
            {lobbyTab === 'join' && (
              <div className="w-full p-4 sm:p-6 rounded-3xl bg-[#FFFDF8] border-3 border-[#362925] box-3d box-3d-rose flex flex-col items-center">
                <div className="w-12 h-12 rounded-2xl bg-[#FAF5EE] border-2 border-[#362925] flex items-center justify-center text-2xl mb-3 shadow-xs">
                  🔗
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#362925] mb-1">
                  Masukkan ID Room Pasangan
                </h3>
                <p className="font-sans text-xs text-[#362925]/70 text-center mb-4 max-w-sm">
                  Masukkan ID Room yang diberikan pasanganmu untuk langsung terhubung live video call dua arah.
                </p>

                {/* Join Room Input */}
                <div className="w-full mb-4">
                  <label className="block text-xs font-serif font-bold text-[#362925] mb-1 text-left">
                    Masukkan ID Room:
                  </label>
                  <input
                    type="text"
                    value={joinRoomInput}
                    onChange={(e) => setJoinRoomInput(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    placeholder="misal: puput166"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#362925] font-mono text-sm font-bold text-[#362925] bg-[#FAF5EE] focus:outline-none focus:ring-2 focus:ring-[#C98F91]"
                  />
                </div>

                {/* Role Choice */}
                <div className="w-full mb-5">
                  <label className="block text-xs font-serif font-bold text-[#362925] mb-1 text-left">
                    Siapa Kamu di Perangkat Ini?
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMyRole('left')}
                      className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        myRole === 'left'
                          ? 'bg-[#E8C9C5] border-[#362925] ring-2 ring-[#DDA15E] shadow-sm font-bold text-[#362925]'
                          : 'bg-white border-[#362925]/25 text-[#362925]/70 hover:bg-neutral-50'
                      }`}
                    >
                      <div className="text-xl mb-1">👦</div>
                      <div className="font-serif text-xs font-bold">Saya Arya</div>
                      <div className="text-[10px] text-[#362925]/60">Kamera Kiri</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMyRole('right')}
                      className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        myRole === 'right'
                          ? 'bg-[#F6DED8] border-[#362925] ring-2 ring-[#C98F91] shadow-sm font-bold text-[#362925]'
                          : 'bg-white border-[#362925]/25 text-[#362925]/70 hover:bg-neutral-50'
                      }`}
                    >
                      <div className="text-xl mb-1">👧</div>
                      <div className="font-serif text-xs font-bold">Saya Puput</div>
                      <div className="text-[10px] text-[#362925]/60">Kamera Kanan</div>
                    </button>
                  </div>
                </div>

                {/* Big Action Button (Trigger user gesture for Android camera permission!) */}
                <button
                  type="button"
                  disabled={isStartingCamera}
                  onClick={() => handleLaunchSession(joinRoomInput, myRole)}
                  className="box-3d box-3d-rose w-full py-3.5 px-4 rounded-2xl bg-[#C98F91] hover:bg-[#b57a7c] text-white font-serif font-bold text-sm sm:text-base border-2 border-[#362925] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-98 disabled:opacity-50"
                >
                  <Video className="w-5 h-5" />
                  <span>{isStartingCamera ? 'Menghubungkan Kamera HP...' : 'Gabung Room & Mulai Live Video Call ♡'}</span>
                </button>
              </div>
            )}

            {/* TAB 3: FOTO BERSAMA LANGSUNG (TANPA ID ROOM / 1 PERANGKAT) */}
            {lobbyTab === 'together' && (
              <div className="w-full p-4 sm:p-6 rounded-3xl bg-[#FFFDF8] border-3 border-[#362925] box-3d box-3d-green flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF4ED] border-2 border-[#362925] flex items-center justify-center text-2xl mb-3 shadow-xs">
                  📸💑
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#362925] mb-1">
                  Foto Bersama Langsung
                </h3>
                <p className="font-sans text-xs text-[#362925]/75 text-center mb-5 max-w-sm leading-relaxed">
                  Lagi ketemu langsung? Langsung foto berdua pakai <strong>1 kamera HP/Laptop</strong> tanpa perlu buat atau masukkan ID Room!
                </p>

                <button
                  type="button"
                  disabled={isStartingCamera}
                  onClick={() => handleLaunchSession('bersama-langsung', 'both')}
                  className="box-3d box-3d-green w-full py-3.5 px-4 rounded-2xl bg-[#588157] hover:bg-[#476946] text-white font-serif font-bold text-sm sm:text-base border-2 border-[#362925] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-98 disabled:opacity-50"
                >
                  <Camera className="w-5 h-5" />
                  <span>{isStartingCamera ? 'Membuka Kamera...' : 'Mulai Foto Bersama Sekarang ♡'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            STAGE 2: LIVE CAMERA & PHOTOBOOTH SESSION
            Layar kamera aktif setelah user membuat room / memasukkan ID room
            ========================================================================= */}
        {stage === 'camera' && (
          <div className="w-full flex flex-col items-center">
            {/* Top Room Bar: Info Room ID + Status Koneksi + Tombol Ganti Room & WA */}
            <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#FFFDF8] border-2 border-[#362925] box-3d box-3d-sand mb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStage('lobby')}
                  title="Kembali ke Lobby Room"
                  className="p-1.5 rounded-xl bg-[#FAF5EE] hover:bg-neutral-200 border border-[#362925] text-[#362925] flex items-center gap-1 text-xs font-serif font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Ganti Room</span>
                </button>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF5EE] border border-[#362925]">
                  <Users className="w-3.5 h-3.5 text-[#DDA15E]" />
                  <span className="text-xs font-mono font-bold text-[#362925]">Room: {roomId}</span>
                </div>
              </div>

              {/* Connection Status Indicator */}
              <div className="flex items-center justify-center gap-2 text-xs font-serif font-bold py-1">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isPartnerConnected ? 'bg-[#588157] animate-ping' : 'bg-[#DDA15E] animate-pulse'
                  }`}
                />
                <span className={isPartnerConnected ? 'text-[#588157]' : 'text-[#362925]/70'}>
                  {isPartnerConnected ? (
                    <span className="inline-flex items-center gap-1">
                      <Video className="w-3.5 h-3.5 text-[#588157]" />
                      Pasangan Terhubung ({partnerName || (myRole === 'left' ? coupleRightName : coupleLeftName)}) ✨
                    </span>
                  ) : myRole === 'both' ? (
                    <span>Mode Solo (Kamera Sendiri)</span>
                  ) : (
                    <span>Menunggu pasangan di Room "{roomId}"...</span>
                  )}
                </span>
              </div>

              {/* Share Room Button */}
              <button
                type="button"
                onClick={handleCopyRoom}
                className="box-3d box-3d-dark justify-center px-3 py-1.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-xs font-serif font-bold text-[#362925] hover:bg-neutral-100 flex items-center gap-1.5 cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#588157]" />
                    <span className="text-[#588157]">Link Room Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#DDA15E]" />
                    <span>Salin Link Room (Kirim ke WA)</span>
                  </>
                )}
              </button>
            </div>

            {/* Viewfinder & Controls */}
            <PhotoboothCamera
              myRole={myRole}
              onRoleChange={setMyRole}
              coupleLeftName={coupleLeftName}
              coupleRightName={coupleRightName}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              activeFrame={activeFrame}
              onFrameChange={setActiveFrame}
              layout={layout}
              onLayoutChange={setLayout}
              currentPoseIndex={currentPoseIndex}
              totalPoses={totalPoses}
              isPartnerConnected={isPartnerConnected}
              partnerName={partnerName}
              remoteStream={remoteStream}
              remoteLiveFrame={remoteLiveFrame}
              localStream={localStream}
              onLocalStreamChange={setLocalStream}
              onSnapCapture={handleSnapCapture}
              onStartSyncCountdown={handleStartCountdown}
              isCountdownActive={isCountdownActive}
              onGoToPreview={() => setStage('preview')}
              capturedCount={photos.length}
              onReconnect={() => {
                reconnect();
                sendMessage({
                  type: 'REQUEST_CALL',
                  senderRole: myRole,
                  senderName: myRole === 'left' ? coupleLeftName : coupleRightName,
                });
              }}
              onSendLiveFrame={sendLiveFrame}
            />
          </div>
        )}

        {/* =========================================================================
            STAGE 3: PHOTOSTRIP PREVIEW, FILTER/FRAME CUSTOMIZATION & DOWNLOAD
            ========================================================================= */}
        {stage === 'preview' && (
          <PhotoboothStripPreview
            photos={photos}
            layout={layout}
            onLayoutChange={setLayout}
            activeFrame={activeFrame}
            onFrameChange={setActiveFrame}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            coupleLeftName={coupleLeftName}
            onLeftNameChange={setCoupleLeftName}
            coupleRightName={coupleRightName}
            onRightNameChange={setCoupleRightName}
            caption={caption}
            onCaptionChange={setCaption}
            dateString={dateString}
            stickers={stickers}
            onStickersChange={setStickers}
            onRetake={handleRetakeAll}
            onGoToCamera={() => setStage('camera')}
          />
        )}
      </div>
    </div>
  );
};
