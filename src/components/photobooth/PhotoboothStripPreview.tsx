import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  Palette,
  Image as ImageIcon,
  Smile,
  Type,
  Check,
  Trash2,
  Camera,
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Home,
  Search,
  PlusSquare,
  User,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  PhotoboothPhoto,
  PhotoboothFrame,
  PhotoboothFilter,
  PhotoboothLayout,
  PlacedSticker,
} from '../../types/photobooth';
import {
  PHOTOBOOTH_FRAMES,
  PHOTOBOOTH_STICKERS,
  GRUNGE_POLAROID_SLOTS,
  GRUNGE_FILM_SLOTS,
  Y2K_SCREEN_SLOT,
  Y2K_ART_ASPECT,
  GRUNGE_ART_ASPECT,
} from './PhotoboothFrames';
import { PHOTOBOOTH_FILTERS } from './PhotoboothFilters';
import { exportPhotostripToCanvas } from '../../utils/canvasExport';
import { PerchedCoupleCats } from '../common/PerchedCoupleCats';

interface PhotoboothStripPreviewProps {
  photos: PhotoboothPhoto[];
  layout: PhotoboothLayout;
  onLayoutChange: (layout: PhotoboothLayout) => void;
  activeFrame: PhotoboothFrame;
  onFrameChange: (frame: PhotoboothFrame) => void;
  activeFilter: PhotoboothFilter;
  onFilterChange: (filter: PhotoboothFilter) => void;
  coupleLeftName: string;
  onLeftNameChange: (name: string) => void;
  coupleRightName: string;
  onRightNameChange: (name: string) => void;
  caption: string;
  onCaptionChange: (caption: string) => void;
  dateString: string;
  stickers: PlacedSticker[];
  onStickersChange: (stickers: PlacedSticker[]) => void;
  onRetake: () => void;
  onGoToCamera?: () => void;
}

export const PhotoboothStripPreview: React.FC<PhotoboothStripPreviewProps> = ({
  photos,
  layout,
  onLayoutChange,
  activeFrame,
  onFrameChange,
  activeFilter,
  onFilterChange,
  coupleLeftName,
  onLeftNameChange,
  coupleRightName,
  onRightNameChange,
  caption,
  onCaptionChange,
  dateString,
  stickers,
  onStickersChange,
  onRetake,
  onGoToCamera,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<'frames' | 'filters' | 'stickers' | 'text'>('frames');
  const [instagramHandle, setInstagramHandle] = useState('our.little.universe');
  const [instagramLocation, setInstagramLocation] = useState('Indonesia');

  const rowCount = layout === '4-pose' ? 4 : layout === '3-pose' ? 3 : 2;
  const activePhotos = photos.slice(0, rowCount);
  // Frame Grunge punya 6 jendela tetap: diisi berurutan 1 foto per jendela,
  // tanpa duplikasi. Foto yang belum ada dibiarkan kosong.
  const grungePhotos = photos.slice(0, 6);
  const grungeFilledCount = grungePhotos.filter((p) => p?.leftImage || p?.rightImage).length;
  // Frame Y2K punya 1 layar foto: cukup 1 foto, tidak dipecah/duplikat.
  const y2kPhoto = photos[0];
  const y2kPhotoSrc = y2kPhoto?.leftImage || y2kPhoto?.rightImage;
  const isInstagram = activeFrame.id === 'instagram_post';
  const isY2kMusic = activeFrame.patternType === 'y2k_music';
  const isGrungeScrapbook = activeFrame.patternType === 'grunge_scrapbook';

  // Add a sticker to the center of the strip
  const handleAddSticker = (emoji: string) => {
    const newSticker: PlacedSticker = {
      id: `st_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      emoji,
      xPercent: 30 + Math.random() * 40,
      yPercent: 20 + Math.random() * 60,
      size: 24,
      rotation: (Math.random() - 0.5) * 30,
    };
    onStickersChange([...stickers, newSticker]);
  };

  const handleRemoveSticker = (id: string) => {
    onStickersChange(stickers.filter((s) => s.id !== id));
  };

  // Download high-resolution PNG
  const handleDownloadPNG = async () => {
    try {
      setIsExporting(true);
      const dataUrl = await exportPhotostripToCanvas({
        photos,
        layout,
        frame: activeFrame,
        filter: activeFilter,
        coupleLeftName,
        coupleRightName,
        caption,
        dateString,
        stickers,
        instagramHandle,
        instagramLocation,
      });

      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `LDR-Photobooth-${coupleLeftName}-${coupleRightName}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('Failed to export photostrip:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 py-4">
      {/* LEFT: THE LIVE INTERACTIVE PHOTOSTRIP CANVAS PREVIEW */}
      <div className="relative shrink-0 flex flex-col items-center">
        {/* Photostrip Card Container with Perched Cats */}
        <div className="relative">
          {/* Adorable Perched Couple Cats at Top Right of Photostrip */}
          <div className="absolute -top-10 sm:-top-11 right-2 sm:right-4 z-30 pointer-events-none">
            <PerchedCoupleCats size="sm" />
          </div>

          <div
            id="photostrip-card"
            className={`relative w-[260px] xs:w-[280px] sm:w-[320px] rounded-3xl p-3.5 sm:p-5 border-2 sm:border-4 border-[#362925] shadow-2xl transition-all duration-300 select-none overflow-hidden ${
              isInstagram ? 'bg-white text-[#262626]' : ''
            }`}
            style={{ backgroundColor: isInstagram ? '#ffffff' : activeFrame.bgColor, color: isInstagram ? '#262626' : activeFrame.textColor }}
          >
          {isY2kMusic ? (
            <div
              className="relative w-full rounded-xl overflow-hidden shadow-2xl -m-1"
              style={{ aspectRatio: Y2K_ART_ASPECT }}
            >
              <img
                src="/frames/y2k-purple.jpg"
                alt="Y2K Purple Player Frame"
                className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
              />
              <div
                className="absolute rounded-xl overflow-hidden bg-black"
                style={{
                  left: `${Y2K_SCREEN_SLOT.left}%`,
                  top: `${Y2K_SCREEN_SLOT.top}%`,
                  width: `${Y2K_SCREEN_SLOT.width}%`,
                  height: `${Y2K_SCREEN_SLOT.height}%`,
                }}
              >
                {y2kPhotoSrc ? (
                  <img
                    src={y2kPhotoSrc}
                    alt="Foto Y2K"
                    className="w-full h-full object-cover"
                    style={{ filter: activeFilter.cssFilter }}
                  />
                ) : null}
              </div>
            </div>
          ) : isGrungeScrapbook ? (
            <div
              className="relative w-full rounded-xl overflow-hidden shadow-2xl -m-1"
              style={{ aspectRatio: GRUNGE_ART_ASPECT }}
            >
              <img
                src="/frames/grunge-film.jpg"
                alt="Grunge Film Collage Frame"
                className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
              />
              {GRUNGE_POLAROID_SLOTS.map((slot, slotIdx) => {
                const photo = grungePhotos[slotIdx];
                const src = photo?.leftImage || photo?.rightImage;
                if (!src) return null;
                return (
                  <div
                    key={`polaroid-${slotIdx}`}
                    className="absolute overflow-hidden"
                    style={{
                      left: `${slot.left}%`,
                      top: `${slot.top}%`,
                      width: `${slot.width}%`,
                      height: `${slot.height}%`,
                      transform: `rotate(${slot.rotate ?? 0}deg)`,
                      borderRadius: `${slot.radius ?? 0}px`,
                    }}
                  >
                    <img
                      src={src}
                      alt={`Pose ${slotIdx + 1}`}
                      className="w-full h-full object-cover"
                      style={{ filter: activeFilter.cssFilter }}
                    />
                  </div>
                );
              })}
              {GRUNGE_FILM_SLOTS.map((slot, slotIdx) => {
                const photo = grungePhotos[slotIdx + GRUNGE_POLAROID_SLOTS.length];
                const src = photo?.leftImage || photo?.rightImage;
                if (!src) return null;
                return (
                  <div
                    key={`film-${slotIdx}`}
                    className="absolute overflow-hidden"
                    style={{
                      left: `${slot.left}%`,
                      top: `${slot.top}%`,
                      width: `${slot.width}%`,
                      height: `${slot.height}%`,
                      transform: `rotate(${slot.rotate ?? 0}deg)`,
                      borderRadius: `${slot.radius ?? 0}px`,
                    }}
                  >
                    <img
                      src={src}
                      alt={`Film ${slotIdx + 1}`}
                      className="w-full h-full object-cover"
                      style={{ filter: activeFilter.cssFilter }}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
          <>
          {/* Instagram Top Gradient Header Bar (Inspired by photo cutout prop) */}
          {isInstagram && (
            <div className="-mx-3.5 sm:-mx-5 -mt-3.5 sm:-mt-5 bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] px-3.5 sm:px-4 py-2.5 flex items-center justify-between text-white shadow-sm mb-2.5">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-white stroke-[2.2]" />
                <span className="font-serif italic font-extrabold text-lg sm:text-xl tracking-tight select-none drop-shadow-xs">
                  Instagram
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Send className="w-4.5 h-4.5 -rotate-12 stroke-[2.2] text-white" />
              </div>
            </div>
          )}

          {/* Header Profile / Names */}
          {isInstagram ? (
            <div className="flex items-center justify-between px-1 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                {/* Story Gradient Ring Avatar */}
                <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] shrink-0 shadow-xs">
                  <div className="w-8 h-8 rounded-full bg-white p-[1px] flex items-center justify-center overflow-hidden">
                    <div className="w-full h-full rounded-full bg-[#FAF0E6] flex items-center justify-center text-xs font-bold text-[#b24c52]">
                      💑
                    </div>
                  </div>
                </div>
                <div className="flex flex-col text-left min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-sans font-bold text-xs sm:text-sm text-[#262626] truncate">
                      {instagramHandle || 'our.little.universe'}
                    </span>
                    <span className="w-3.5 h-3.5 rounded-full bg-[#0095f6] text-white flex items-center justify-center text-[8px] font-bold shrink-0">✓</span>
                  </div>
                  <span className="text-[10px] text-neutral-500 font-sans leading-tight truncate">
                    📍 {instagramLocation || 'Indonesia'}
                  </span>
                </div>
              </div>
              <div className="text-neutral-500 hover:text-black p-1 shrink-0">
                <MoreHorizontal className="w-4 h-4" />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between px-2 pt-2 pb-4 text-center font-serif font-bold text-lg sm:text-xl tracking-tight">
              <span className="w-1/2 truncate pr-1">{coupleLeftName || 'Arya'}</span>
              <span className="w-1/2 truncate pl-1">{coupleRightName || 'Puput'}</span>
            </div>
          )}

          {/* Photo Rows */}
          <div
            className={`flex flex-col ${
              isInstagram
                ? 'gap-2.5 p-1 rounded-xl bg-neutral-50 border border-neutral-200/80 shadow-inner'
                : isY2kMusic
                  ? 'gap-2.5 p-2 rounded-2xl bg-black/55 border-2 border-purple-400/70 shadow-[0_0_18px_rgba(168,85,247,0.45)]'
                  : isGrungeScrapbook
                    ? 'gap-3 p-2.5 rounded-sm bg-white/95 border-2 border-zinc-200 shadow-lg'
                    : 'gap-3'
            }`}
          >
            {Array.from({ length: rowCount }).map((_, idx) => {
              const photo = activePhotos[idx];
              const isSingleTogetherPhoto = Boolean(photo?.leftImage && !photo?.rightImage);
              const isTogetherMode = photos.some((p) => Boolean(p?.leftImage && !p?.rightImage));

              if (isSingleTogetherPhoto) {
                return (
                  <div key={idx} className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-black/20 border border-black/10">
                    <img
                      src={photo!.leftImage}
                      alt={`Pose #${idx + 1}`}
                      className="w-full h-full object-cover"
                      style={{ filter: activeFilter.cssFilter }}
                    />
                  </div>
                );
              }

              if (!photo?.leftImage && !photo?.rightImage && isTogetherMode) {
                return (
                  <div key={idx} className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-black/40 border border-black/10 flex flex-col items-center justify-center text-[11px] text-white/75 p-2 text-center">
                    <Camera className="w-5 h-5 mb-1 opacity-60 text-amber-300" />
                    <span className="font-serif font-bold">Foto Bersama</span>
                    <span className="text-[9px] opacity-60 mt-0.5">Pose #{idx + 1}</span>
                  </div>
                );
              }

              return (
                <div key={idx} className="flex gap-2.5">
                  {/* Left Person Photo */}
                  <div className="relative w-1/2 aspect-[4/3] rounded-lg overflow-hidden bg-black/20 border border-black/10">
                    {photo?.leftImage ? (
                      <img
                        src={photo.leftImage}
                        alt="Left Pose"
                        className="w-full h-full object-cover"
                        style={{ filter: activeFilter.cssFilter }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[10px] text-white/70 p-2 text-center bg-black/40">
                        <Camera className="w-4 h-4 mb-1 opacity-60 text-amber-300" />
                        <span className="font-serif font-bold">Kamera {coupleLeftName || 'Arya'}</span>
                        <span className="text-[8px] opacity-60 mt-0.5">Pose #{idx + 1}</span>
                      </div>
                    )}
                  </div>

                  {/* Right Person Photo */}
                  <div className="relative w-1/2 aspect-[4/3] rounded-lg overflow-hidden bg-black/20 border border-black/10">
                    {photo?.rightImage ? (
                      <img
                        src={photo.rightImage}
                        alt="Right Pose"
                        className="w-full h-full object-cover"
                        style={{ filter: activeFilter.cssFilter }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[10px] text-white/70 p-2 text-center bg-black/40">
                        <Camera className="w-4 h-4 mb-1 opacity-60 text-rose-300" />
                        <span className="font-serif font-bold">Kamera {coupleRightName || 'Puput'}</span>
                        <span className="text-[8px] opacity-60 mt-0.5">Pose #{idx + 1}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          </>
          )}

          {/* Placed Stickers Layer */}
          {stickers.map((st) => (
            <div
              key={st.id}
              className="absolute z-20 cursor-pointer hover:scale-125 transition-transform"
              style={{
                left: `${st.xPercent}%`,
                top: `${st.yPercent}%`,
                transform: `translate(-50%, -50%) rotate(${st.rotation}deg)`,
                fontSize: `${st.size}px`,
              }}
              onClick={() => handleRemoveSticker(st.id)}
              title="Klik untuk hapus stiker"
            >
              {st.emoji}
            </div>
          ))}

          {/* Footer (Instagram vs Classic Strip) */}
          {isInstagram ? (
            <div className="mt-2.5 flex flex-col space-y-1.5">
              {/* Instagram Action Icons */}
              <div className="flex items-center justify-between px-1 pt-1">
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 fill-[#ed4956] text-[#ed4956] stroke-[2] transition-transform hover:scale-125 cursor-pointer" />
                  <MessageCircle className="w-5 h-5 text-[#262626] -scale-x-100 stroke-[2] hover:opacity-70 cursor-pointer" />
                  <Send className="w-5 h-5 text-[#262626] -rotate-12 stroke-[2] hover:opacity-70 cursor-pointer" />
                </div>
                <Bookmark className="w-5 h-5 text-[#262626] stroke-[2] hover:opacity-70 cursor-pointer" />
              </div>

              {/* Likes */}
              <div className="px-1 text-left">
                <p className="text-xs font-sans font-bold text-[#262626]">
                  Disukai oleh <span className="font-extrabold">1.625.067 lainnya</span>
                </p>
              </div>

              {/* Caption */}
              <div className="px-1 text-left space-y-0.5">
                <p className="text-xs font-sans text-[#262626] leading-snug">
                  <span className="font-bold mr-1.5">
                    {instagramHandle || 'our.little.universe'}
                  </span>
                  {caption ? caption : 'Meski berjarak, senyummu selalu ada di setiap jepretan cinta kita ✨'}
                </p>
                <p className="text-[11px] font-sans font-medium text-[#00376b] leading-tight">
                  #Photobooth #OurLittleUniverse #Memories #Instagood
                </p>
                <p className="text-[9px] font-sans uppercase tracking-wider text-neutral-400 pt-0.5">
                  16 JAM YANG LALU • {dateString}
                </p>
              </div>

              {/* Instagram Bottom Navigation Bar */}
              <div className="-mx-3.5 sm:-mx-5 -mb-3.5 sm:-mb-5 mt-2 border-t border-neutral-200/90 bg-white px-5 sm:px-7 py-2.5 flex items-center justify-between text-[#262626]">
                <Home className="w-4.5 h-4.5 stroke-[2.2]" />
                <Search className="w-4.5 h-4.5 stroke-[2.2]" />
                <PlusSquare className="w-4.5 h-4.5 stroke-[2]" />
                <Heart className="w-4.5 h-4.5 stroke-[2.2]" />
                <div className="w-4.5 h-4.5 rounded-full border border-neutral-800 p-[1px] flex items-center justify-center">
                  <User className="w-3 h-3" />
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-5 text-center flex flex-col items-center justify-center space-y-1">
              <p className="font-mono text-xs font-bold tracking-wider opacity-90">
                {dateString}
              </p>
              <p className="text-[10px] font-sans font-bold tracking-widest uppercase opacity-75">
                LDRPhotobooth • Our Little Universe ♡
              </p>
              {caption && (
                <p className="font-handwritten text-xl font-bold tracking-wide mt-1">
                  "{caption}"
                </p>
              )}
            </div>
          )}
        </div>
        </div>

        {/* Action Buttons Below Strip */}
        <div className="mt-5 flex flex-col gap-2.5 w-full max-w-[320px]">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPNG}
            className="box-3d box-3d-gold w-full py-3 px-4 rounded-xl bg-[#DDA15E] hover:bg-[#c98e4d] border-2 border-[#362925] text-sm font-serif font-bold text-[#362925] flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Sedang Menyimpan HD...' : 'Download Strip Foto (HD PNG)'}</span>
          </button>

          <div className="flex items-center gap-2 w-full">
            {onGoToCamera && (
              <button
                type="button"
                onClick={onGoToCamera}
                className="box-3d box-3d-dark flex-1 py-2 px-3 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-xs font-serif font-bold text-[#362925] hover:bg-neutral-100 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-[#DDA15E]" />
                <span>Buka Kamera</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRetake}
              className="box-3d box-3d-rose flex-1 py-2 px-3 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-xs font-serif font-bold text-[#362925] hover:bg-[#FEEAE6] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Foto Ulang</span>
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT: CUSTOMIZATION TOOLBAR (Frames, Filters, Stickers, Text) */}
      <div className="w-full max-w-md flex flex-col space-y-4">
        {/* Navigation Tabs */}
        <div className="flex rounded-2xl bg-[#FFFDF8] p-1.5 border-2 border-[#362925] box-3d box-3d-dark text-xs font-serif font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('frames')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'frames' ? 'bg-[#DDA15E] text-[#362925] shadow-xs' : 'text-[#362925]/75 hover:bg-neutral-100'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Bingkai</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('filters')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'filters' ? 'bg-[#C98F91] text-white shadow-xs' : 'text-[#362925]/75 hover:bg-neutral-100'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Filter</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stickers')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'stickers' ? 'bg-[#588157] text-white shadow-xs' : 'text-[#362925]/75 hover:bg-neutral-100'
            }`}
          >
            <Smile className="w-3.5 h-3.5" />
            <span>Stiker</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'text' ? 'bg-[#362925] text-white shadow-xs' : 'text-[#362925]/75 hover:bg-neutral-100'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Teks</span>
          </button>
        </div>

        {/* TAB 1: FRAME STYLES & LAYOUTS */}
        {activeTab === 'frames' && (
          <div className="bg-[#FFFDF8] p-5 rounded-2xl border-2 border-[#362925] box-3d box-3d-gold space-y-4">
            <div>
              <p className="text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-2">
                Pilihan Jumlah Pose (Layout)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: '4-pose', label: '4 Poses (Classic)', count: 4 },
                  { id: '3-pose', label: '3 Poses (Tall)', count: 3 },
                  { id: '2-pose', label: '2 Poses (Grid)', count: 2 },
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onLayoutChange(l.id as PhotoboothLayout)}
                    className={`py-2 px-2.5 rounded-xl border-2 text-xs font-serif font-bold transition-all text-center ${
                      layout === l.id
                        ? 'bg-[#DDA15E] border-[#362925] text-[#362925] shadow-sm'
                        : 'bg-white border-[#362925]/20 hover:border-[#362925]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              {isGrungeScrapbook && (
                <p className="mt-2 text-[11px] font-sans leading-snug text-[#362925]/70 bg-[#DDA15E]/15 border border-[#DDA15E]/40 rounded-lg px-2.5 py-2">
                  Frame Grunge memakai <strong>6 foto</strong> otomatis (2 polaroid + 4 film strip), diisi berurutan satu per satu. Jendela yang belum difoto dibiarkan kosong. Terisi: <strong>{grungeFilledCount}/6</strong>. Klik "Foto Ulang" untuk memotret 6 pose.
                </p>
              )}
              {isY2kMusic && (
                <p className="mt-2 text-[11px] font-sans leading-snug text-[#362925]/70 bg-purple-100 border border-purple-300 rounded-lg px-2.5 py-2">
                  Frame Y2K memakai <strong>1 foto</strong> saja di layar, otomatis menyesuaikan. Tidak dipecah atau diulang.
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-2">
                Pilihan Gaya Bingkai Foto ({PHOTOBOOTH_FRAMES.length} Gaya)
              </p>
              <div className="grid grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {PHOTOBOOTH_FRAMES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onFrameChange(f)}
                    className={`p-2.5 rounded-xl border-2 flex items-center gap-2.5 text-left transition-all ${
                      activeFrame.id === f.id
                        ? 'border-[#362925] ring-2 ring-[#C98F91] shadow-sm'
                        : 'border-[#362925]/20 hover:border-[#362925]'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg border border-black/20 shrink-0 ${
                        f.id === 'instagram_post' ? 'bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]' : ''
                      }`}
                      style={{ backgroundColor: f.id === 'instagram_post' ? undefined : f.bgColor }}
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-serif font-bold text-[#362925] truncate">
                        {f.name}
                      </span>
                      {f.id === 'instagram_post' && (
                        <span className="text-[9px] font-sans font-bold text-[#E1306C] flex items-center gap-0.5 leading-tight">
                          <Sparkles className="w-2.5 h-2.5" /> Viral Frame
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {isInstagram && (
              <div className="pt-3 border-t border-[#362925]/15 space-y-2.5">
                <p className="text-xs font-serif font-bold uppercase tracking-wider text-[#E1306C]">
                  Kustomisasi Profil Instagram
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-sans font-bold text-[#362925] mb-1">
                      Username IG
                    </label>
                    <input
                      type="text"
                      value={instagramHandle}
                      onChange={(e) => setInstagramHandle(e.target.value)}
                      placeholder="our.little.universe"
                      className="w-full px-2.5 py-1.5 rounded-lg border-2 border-[#362925] text-xs font-sans font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E1306C]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-sans font-bold text-[#362925] mb-1">
                      Lokasi (📍)
                    </label>
                    <input
                      type="text"
                      value={instagramLocation}
                      onChange={(e) => setInstagramLocation(e.target.value)}
                      placeholder="Indonesia"
                      className="w-full px-2.5 py-1.5 rounded-lg border-2 border-[#362925] text-xs font-sans font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E1306C]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: FILTERS */}
        {activeTab === 'filters' && (
          <div className="bg-[#FFFDF8] p-5 rounded-2xl border-2 border-[#362925] box-3d box-3d-rose space-y-3">
            <p className="text-xs font-serif font-bold uppercase tracking-wider text-[#362925]">
              Pilihan Filter Foto ({PHOTOBOOTH_FILTERS.length} Pilihan Filter)
            </p>
            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {PHOTOBOOTH_FILTERS.map((fil) => (
                <button
                  key={fil.id}
                  type="button"
                  onClick={() => onFilterChange(fil)}
                  className={`p-2.5 rounded-xl border-2 text-left transition-all flex flex-col justify-between ${
                    activeFilter.id === fil.id
                      ? 'border-[#362925] bg-[#FFF0ED] ring-2 ring-[#C98F91] shadow-sm'
                      : 'border-[#362925]/20 hover:border-[#362925] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-bold text-xs text-[#362925]">{fil.name}</span>
                    {activeFilter.id === fil.id && <Check className="w-3.5 h-3.5 text-[#C98F91]" />}
                  </div>
                  <p className="text-[10px] text-[#362925]/60 mt-1 leading-snug line-clamp-2">
                    {fil.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: STICKERS */}
        {activeTab === 'stickers' && (
          <div className="bg-[#FFFDF8] p-5 rounded-2xl border-2 border-[#362925] box-3d box-3d-green space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-serif font-bold uppercase tracking-wider text-[#362925]">
                Tempel Stiker Lucu (Klik untuk menambah)
              </p>
              {stickers.length > 0 && (
                <button
                  type="button"
                  onClick={() => onStickersChange([])}
                  className="text-[11px] font-sans text-rose-600 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Hapus Semua
                </button>
              )}
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
              {PHOTOBOOTH_STICKERS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleAddSticker(st.emoji)}
                  title={st.label}
                  className="w-11 h-11 text-2xl flex items-center justify-center rounded-xl bg-white border-2 border-[#362925]/20 hover:border-[#362925] hover:scale-115 active:scale-95 transition-all shadow-xs"
                >
                  {st.emoji}
                </button>
              ))}
            </div>

            <p className="text-[11px] text-[#362925]/60 italic">
              💡 Tip: Klik stiker di atas foto untuk menghapusnya.
            </p>
          </div>
        )}

        {/* TAB 4: TEXT CUSTOMIZATION */}
        {activeTab === 'text' && (
          <div className="bg-[#FFFDF8] p-5 rounded-2xl border-2 border-[#362925] box-3d box-3d-dark space-y-3">
            <p className="text-xs font-serif font-bold uppercase tracking-wider text-[#362925]">
              Nama Pasangan & Caption
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-sans font-bold text-[#362925] mb-1">
                  Nama Pasangan Kiri
                </label>
                <input
                  type="text"
                  value={coupleLeftName}
                  onChange={(e) => onLeftNameChange(e.target.value)}
                  placeholder="Arya"
                  className="w-full px-3 py-1.5 rounded-lg border-2 border-[#362925] text-xs font-serif font-semibold focus:outline-none focus:ring-2 focus:ring-[#C98F91]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-sans font-bold text-[#362925] mb-1">
                  Nama Pasangan Kanan
                </label>
                <input
                  type="text"
                  value={coupleRightName}
                  onChange={(e) => onRightNameChange(e.target.value)}
                  placeholder="Puput"
                  className="w-full px-3 py-1.5 rounded-lg border-2 border-[#362925] text-xs font-serif font-semibold focus:outline-none focus:ring-2 focus:ring-[#C98F91]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-sans font-bold text-[#362925] mb-1">
                Caption Bawah (Misal: "Eaaaa", "Selalu Berdua", dll.)
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => onCaptionChange(e.target.value)}
                placeholder="Tulis caption romantis..."
                className="w-full px-3 py-1.5 rounded-lg border-2 border-[#362925] text-xs font-serif font-medium focus:outline-none focus:ring-2 focus:ring-[#C98F91]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
