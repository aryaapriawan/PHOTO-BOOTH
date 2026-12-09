import React, { useState } from 'react';
import { X, Upload, Plus, Heart, Database, Check, Copy, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { useMemories, NewMemoryInput } from '../../context/MemoryContext';
import { TapeType, PinType } from '../../types';
import { SUPABASE_SQL_SCHEMA } from '../../lib/supabase';

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddMemoryModal: React.FC<AddMemoryModalProps> = ({ isOpen, onClose }) => {
  const { addNewMemory, isSupabaseConnected, supabaseUrl, supabaseKey, saveCredentials } = useMemories();

  const [activeTab, setActiveTab] = useState<'form' | 'supabase'>('form');

  // Form states
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [location, setLocation] = useState('');
  const [stamp, setStamp] = useState('SWEET MOMENT');
  const [tape, setTape] = useState<TapeType>('pink');
  const [pin, setPin] = useState<PinType>('brass');

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Supabase credentials input states
  const [inputUrl, setInputUrl] = useState(supabaseUrl);
  const [inputKey, setInputKey] = useState(supabaseKey);
  const [isCopiedSql, setIsCopiedSql] = useState(false);
  const [isSavedCreds, setIsSavedCreds] = useState(false);

  if (!isOpen) return null;

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!photoFile && !previewUrl) {
      setErrorMessage('Silakan pilih foto kenangan terlebih dahulu!');
      return;
    }

    if (!title.trim()) {
      setErrorMessage('Judul kenangan tidak boleh kosong!');
      return;
    }

    setIsSubmitting(true);

    try {
      const input: NewMemoryInput = {
        title: title.trim(),
        date: date.trim() || 'Kenangan Indah Kita',
        description: description.trim() || 'Satu momen manis yang melengkapi perjalanan cinta kita.',
        photoFile,
        photoDataUrl: previewUrl || undefined,
        note: note.trim() || title.trim(),
        location: location.trim() || undefined,
        chapter: '05',
        chapterTitle: 'Our Endless Journey',
        tape,
        pin,
        stamp: stamp.trim() || 'LOVE STORY',
      };

      const success = await addNewMemory(input);
      if (success) {
        onClose();
        // Reset form
        setTitle('');
        setDate('');
        setDescription('');
        setNote('');
        setLocation('');
        setPhotoFile(null);
        setPreviewUrl(null);

        // Smooth scroll to bottom
        setTimeout(() => {
          window.scrollTo({
            top: document.body.scrollHeight,
            behavior: 'smooth',
          });
        }, 300);
      } else {
        setErrorMessage('Gagal menyimpan kenangan. Silakan coba lagi.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveSupabaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveCredentials(inputUrl, inputKey);
    setIsSavedCreds(true);
    setTimeout(() => setIsSavedCreds(false), 2500);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setIsCopiedSql(true);
    setTimeout(() => setIsCopiedSql(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#FAF5EE] rounded-2xl sm:rounded-3xl border-2 sm:border-4 border-[#362925] p-3.5 sm:p-8 box-3d box-3d-rose shadow-2xl my-auto max-h-[95vh] overflow-y-auto select-none">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="box-3d box-3d-rose absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-30 p-1.5 sm:p-2 rounded-full bg-[#FFFDF8] border-2 border-[#362925] text-[#362925] hover:bg-neutral-100 transition-all cursor-pointer"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-4 sm:mb-6 pr-6 pl-2 sm:px-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-[11px] sm:text-xs font-serif font-bold text-[#362925] mb-2 box-3d box-3d-dark">
            <Plus className="w-3.5 h-3.5 text-[#C98F91]" />
            <span>Album Memory Extension</span>
            <Heart className="w-3.5 h-3.5 text-[#C98F91] fill-[#C98F91]" />
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#362925] tracking-tight">
            Tambah Kenangan Baru ♡
          </h2>

          <p className="font-handwritten text-lg sm:text-xl text-[#C98F91] font-semibold mt-0.5 sm:mt-1">
            "Foto dan kisah baru akan otomatis tersambung ke bawah linimasa kita."
          </p>
        </div>

        {/* TAB SWITCHER: Form vs Supabase Config */}
        <div className="flex rounded-2xl bg-[#FFFDF8] p-1.5 border-2 border-[#362925] box-3d box-3d-dark text-xs sm:text-sm font-serif font-bold mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('form')}
            className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'form'
                ? 'bg-[#DDA15E] text-[#362925] shadow-xs scale-[1.01]'
                : 'text-[#362925]/70 hover:bg-neutral-100'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Form Input Foto & Kisah</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('supabase')}
            className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'supabase'
                ? 'bg-[#588157] text-white shadow-xs scale-[1.01]'
                : 'text-[#362925]/70 hover:bg-neutral-100'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Koneksi Supabase Cloud</span>
            {isSupabaseConnected ? (
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
            ) : (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-neutral-200 text-[#362925]">
                Opsional
              </span>
            )}
          </button>
        </div>

        {/* ==============================================================
            TAB 1: FORM INPUT FOTO & KISAH BARU
            ============================================================== */}
        {activeTab === 'form' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border-2 border-rose-300 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Foto Picker with Live Thumbnail */}
            <div>
              <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-2">
                Pilih Foto Kenangan *
              </label>

              {previewUrl ? (
                <div className="relative w-full max-w-sm mx-auto aspect-[4/3] rounded-2xl border-2 border-[#362925] box-3d box-3d-rose overflow-hidden bg-[#EFE3D5] mb-2 group">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-serif font-bold cursor-pointer">
                    <Upload className="w-6 h-6 mb-1" />
                    <span>Ganti Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <label className="w-full h-36 rounded-2xl border-2 border-dashed border-[#362925]/40 hover:border-[#362925] bg-[#FFFDF8] flex flex-col items-center justify-center p-4 cursor-pointer transition-colors group">
                  <div className="w-12 h-12 rounded-full bg-[#FAF5EE] border-2 border-[#362925] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <Upload className="w-5 h-5 text-[#C98F91]" />
                  </div>
                  <span className="text-xs font-serif font-bold text-[#362925]">
                    Klik untuk upload foto baru (JPG, PNG, WEBP)
                  </span>
                  <span className="text-[11px] text-[#362925]/60 mt-0.5">
                    Foto akan dimasukkan ke bingkai polaroid beranimasi kucing
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Judul & Tanggal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Judul Kenangan *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Misal: Jalan Santai di Pantai"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#362925] bg-[#FFFDF8] text-xs font-serif font-semibold text-[#362925] focus:outline-none focus:ring-2 focus:ring-[#C98F91]"
                />
              </div>

              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Tanggal Momen
                </label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="Misal: 20 November 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#362925] bg-[#FFFDF8] text-xs font-serif font-semibold text-[#362925] focus:outline-none focus:ring-2 focus:ring-[#C98F91]"
                />
              </div>
            </div>

            {/* Cerita Deskripsi */}
            <div>
              <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                Kisah & Cerita Kenangan
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tuliskan kisah indah dan kesan di balik momen foto ini..."
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#362925] bg-[#FFFDF8] text-xs font-sans text-[#362925] focus:outline-none focus:ring-2 focus:ring-[#C98F91] resize-none"
              />
            </div>

            {/* Catatan Tulisan Tangan & Lokasi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Catatan Bawah Polaroid (Tulisan Tangan)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Misal: bahagia selalu bersamamu ♡"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#362925] bg-[#FFFDF8] text-xs font-handwritten text-base font-bold text-[#362925] focus:outline-none focus:ring-2 focus:ring-[#C98F91]"
                />
              </div>

              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Lokasi
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Misal: Tempat Magang / Kampus"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#362925] bg-[#FFFDF8] text-xs font-sans font-medium text-[#362925] focus:outline-none focus:ring-2 focus:ring-[#C98F91]"
                />
              </div>
            </div>

            {/* Stempel, Pin & Washi Tape */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Gaya Selotip (Washi Tape)
                </label>
                <select
                  value={tape}
                  onChange={(e) => setTape(e.target.value as TapeType)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#362925] bg-[#FFFDF8] text-xs font-serif font-bold text-[#362925] focus:outline-none"
                >
                  <option value="pink">Pink Soft Tape</option>
                  <option value="grid">Grid Pattern Tape</option>
                  <option value="kraft">Vintage Kraft Tape</option>
                  <option value="none">Tanpa Selotip</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Jarum Pentul (Pin)
                </label>
                <select
                  value={pin}
                  onChange={(e) => setPin(e.target.value as PinType)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#362925] bg-[#FFFDF8] text-xs font-serif font-bold text-[#362925] focus:outline-none"
                >
                  <option value="brass">Kuningan Emas</option>
                  <option value="rose">Rose Gold</option>
                  <option value="silver">Perak Vintage</option>
                  <option value="none">Tanpa Pin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Teks Stempel Vintage
                </label>
                <input
                  type="text"
                  value={stamp}
                  onChange={(e) => setStamp(e.target.value)}
                  placeholder="SWEET MOMENT"
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#362925] bg-[#FFFDF8] text-xs font-mono font-bold uppercase tracking-wider text-[#362925] focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="box-3d box-3d-gold w-full mt-4 py-3.5 px-6 rounded-2xl bg-[#DDA15E] hover:bg-[#c98e4d] border-2 border-[#362925] text-[#362925] font-serif font-bold text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50 transition-all active:scale-[0.99]"
            >
              <Heart className="w-5 h-5 fill-[#362925] text-[#362925]" />
              <span>{isSubmitting ? 'Menyimpan ke Album...' : 'Simpan & Sambungkan ke Album ♡'}</span>
            </button>
          </form>
        )}

        {/* ==============================================================
            TAB 2: KONEKSI SUPABASE DATABASE & PENJELASAN
            ============================================================== */}
        {activeTab === 'supabase' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FFFDF8] border-2 border-[#362925] box-3d box-3d-green">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-[#588157]" />
                  <span className="font-serif font-bold text-sm text-[#362925]">Status Database Supabase</span>
                </div>
                {isSupabaseConnected ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-400 text-[11px] font-serif font-bold text-emerald-800">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Terhubung ke Cloud
                  </span>
                ) : (
                  <span className="text-[11px] font-serif font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                    Mode Penyimpanan Lokal Aktif
                  </span>
                )}
              </div>
              <p className="text-xs text-[#362925]/80 leading-relaxed font-sans">
                Dengan menghubungkan Supabase, foto dan kenangan yang diupload Arya atau Puput akan tersimpan di cloud database secara permanen sehingga keduanya bisa saling melihat foto baru secara online!
              </p>
            </div>

            {/* Form Input URL & Anon Key */}
            <form onSubmit={handleSaveSupabaseConfig} className="space-y-3 bg-[#FFFDF8] p-4 sm:p-5 rounded-2xl border-2 border-[#362925] box-3d box-3d-dark">
              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Supabase Project URL
                </label>
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="https://xyzprojectid.supabase.co"
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#362925] bg-[#FAF5EE] text-xs font-mono font-medium text-[#362925] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925] mb-1">
                  Supabase Anon Public API Key
                </label>
                <input
                  type="password"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#362925] bg-[#FAF5EE] text-xs font-mono font-medium text-[#362925] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="submit"
                  className="box-3d box-3d-gold px-5 py-2 rounded-xl bg-[#DDA15E] hover:bg-[#c98e4d] border-2 border-[#362925] text-xs font-serif font-bold text-[#362925] cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSavedCreds ? 'Tersimpan & Terhubung!' : 'Simpan Kredensial Supabase'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySql}
                  className="box-3d box-3d-dark px-3.5 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF5EE] border-2 border-[#362925] text-xs font-serif font-bold text-[#362925] cursor-pointer flex items-center gap-1.5"
                >
                  {isCopiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">SQL Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#DDA15E]" />
                      <span>Salin SQL Tabel</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick SQL Schema Snippet Box */}
            <div className="bg-[#1C1F26] text-amber-200 p-3.5 rounded-2xl border-2 border-[#362925] text-[11px] font-mono overflow-x-auto max-h-40">
              <p className="text-neutral-400 mb-1 font-sans font-bold">
                Script SQL untuk Supabase SQL Editor:
              </p>
              <pre>{SUPABASE_SQL_SCHEMA}</pre>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

