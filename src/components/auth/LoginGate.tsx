import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Eye, EyeOff, User, Heart, ShieldCheck, LogOut } from 'lucide-react';
import { WashiTape } from '../common/WashiTape';
import { PushPin } from '../common/PushPin';
import { useAudioActions } from '../../context/AudioContext';
import { LoveCelebration } from './LoveCelebration';

const AUTH_STORAGE_KEY = 'our_little_universe_auth';
const CORRECT_USERNAME = 'puputarya';
const CORRECT_PASSWORD = '16250607';

interface LoginGateProps {
  children: React.ReactNode;
}

export const LoginGate: React.FC<LoginGateProps> = ({ children }) => {
  const { startAudio, pauseAudio } = useAudioActions();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return (
      sessionStorage.getItem(AUTH_STORAGE_KEY) === 'granted' ||
      localStorage.getItem(AUTH_STORAGE_KEY) === 'granted'
    );
  });

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // Auto focus username input on mount
  useEffect(() => {
    if (!isAuthenticated && !showCelebration) {
      const input = document.getElementById('username-input');
      if (input) input.focus();
    }
  }, [isAuthenticated, showCelebration]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanUsername = username.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (cleanUsername === CORRECT_USERNAME && cleanPassword === CORRECT_PASSWORD) {
      // 1. Save authentication token first
      sessionStorage.setItem(AUTH_STORAGE_KEY, 'granted');
      if (rememberMe) {
        localStorage.setItem(AUTH_STORAGE_KEY, 'granted');
      }

      // 2. Start romantic music immediately on successful verification gesture
      startAudio();

      // 3. Show grand aesthetic circular love celebration
      setShowCelebration(true);
    } else {
      setIsShaking(true);
      setErrorMessage('Username atau Password salah! Akses ini khusus untuk Puput & Arya ♡');
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  const handleCelebrationComplete = () => {
    setShowCelebration(false);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    pauseAudio();
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(false);
    setShowCelebration(false);
    setUsername('');
    setPassword('');
    setErrorMessage(null);
  };

  // If currently showing the grand circular love celebration animation
  if (showCelebration) {
    return <LoveCelebration onComplete={handleCelebrationComplete} />;
  }

  // If authenticated, render main website with quick lock button
  if (isAuthenticated) {
    return (
      <>
        {/* Quick Lock / Logout Button at Top Right */}
        <div className="fixed top-4 right-4 z-50">
          <button
            onClick={handleLogout}
            title="Kunci Kembali Website (Keluar)"
            className="box-3d box-3d-rose group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-xs font-serif font-bold text-[#362925] hover:bg-[#FEEAE6] transition-all"
          >
            <Lock className="w-3.5 h-3.5 text-[#C98F91] group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Kunci Album</span>
            <LogOut className="w-3 h-3 text-[#362925]/60" />
          </button>
        </div>

        {children}
      </>
    );
  }

  // LOGIN SCREEN (NO AUDIO PLAYS HERE)
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-b from-[#FAF5EE] via-[#F4E8DB] to-[#EAE0D5] overflow-hidden select-none">
      {/* Subtle Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(#362925_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.06] pointer-events-none" />

      {/* Floating Sparkles & Hearts */}
      <div className="absolute top-12 left-10 sm:left-24 text-[#C98F91]/50 text-2xl animate-pulse">✦</div>
      <div className="absolute bottom-16 right-12 sm:right-28 text-[#DDA15E]/60 text-3xl animate-bounce">✤</div>
      <div className="absolute top-1/4 right-8 text-[#C98F91]/40 text-xl">♡</div>
      <div className="absolute bottom-1/3 left-8 text-[#588157]/40 text-xl">❀</div>

      {/* LOGIN CARD — Neo-Brutalist 3D Stacked Box */}
      <motion.div
        initial={{ opacity: 0, y: 25, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`relative w-full max-w-md ${isShaking ? 'animate-shake' : ''}`}
      >
        {/* Washi Tape at Top */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <WashiTape type="pink" angle={-3} width="w-36" />
        </div>

        {/* Brass Pushpin */}
        <div className="absolute -top-2 left-6 z-30 pointer-events-none">
          <PushPin type="brass" />
        </div>

        {/* Card Box */}
        <div className="box-3d box-3d-rose bg-[#FFFDF8] rounded-2xl sm:rounded-3xl border-2 border-[#362925] p-5 sm:p-9 relative overflow-hidden shadow-2xl">
          
          {/* Header Badge */}
          <div className="flex items-center justify-between mb-5 border-b border-[#362925]/15 pb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFF5F2] border-2 border-[#362925] text-[11px] font-mono font-bold uppercase tracking-wider text-[#362925]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#588157]" />
              <span>Private Vault Access</span>
            </div>

            <div className="flex items-center gap-1 text-[11px] font-serif font-bold text-[#C98F91]">
              <Heart className="w-3.5 h-3.5 fill-[#C98F91]" />
              <span>Puput & Arya</span>
            </div>
          </div>

          {/* Title & Description */}
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto mb-3 rounded-2xl box-3d box-3d-gold bg-[#FFFDF8] border-2 border-[#362925] flex items-center justify-center">
              <Lock className="w-7 h-7 text-[#C98F91]" />
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#362925] tracking-tight">
              Our Little Universe
            </h1>

            <p className="font-handwritten text-xl text-[#C98F91] font-semibold mt-1">
              "Kisah privat yang dijaga selamanya."
            </p>

            <p className="text-xs text-[#362925]/75 mt-2 max-w-xs mx-auto leading-relaxed">
              Website ini dilindungi kata sandi khusus. Silakan masukkan kredensial untuk membuka album.
            </p>
          </div>

          {/* Error Message Banner */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-5 box-3d box-3d-coral bg-[#FFF0ED] border-2 border-[#362925] rounded-xl p-3 text-center"
              >
                <p className="text-xs font-semibold text-[#B24C52] flex items-center justify-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 shrink-0 fill-[#B24C52]" />
                  <span>{errorMessage}</span>
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="username-input"
                className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925]"
              >
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#362925]/50">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="username-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username (puputarya)"
                  autoCapitalize="none"
                  autoComplete="username"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-sm text-[#362925] placeholder-[#362925]/40 font-medium focus:outline-none focus:ring-2 focus:ring-[#C98F91] transition-all"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="password-input"
                className="block text-xs font-serif font-bold uppercase tracking-wider text-[#362925]"
              >
                Password Kunci
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#362925]/50">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  required
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-sm text-[#362925] placeholder-[#362925]/40 font-medium focus:outline-none focus:ring-2 focus:ring-[#C98F91] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#362925]/60 hover:text-[#362925]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me Option */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-2 border-[#362925] text-[#C98F91] focus:ring-0 cursor-pointer accent-[#C98F91]"
                />
                <span className="text-xs font-sans text-[#362925]/80 font-medium">
                  Ingat saya di perangkat ini
                </span>
              </label>

              <span className="text-[11px] font-mono text-[#C98F91] font-semibold">
                🔒 Enkripsi Privat
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="box-3d box-3d-gold bg-[#DDA15E] hover:bg-[#cca250] w-full mt-4 py-3 sm:py-3.5 px-6 rounded-2xl border-2 border-[#362925] text-[#FFFDF8] font-serif font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Heart className="w-5 h-5 fill-[#FFFDF8] text-[#FFFDF8]" />
              <span>Buka Semesta Kita ♡</span>
            </button>
          </form>

          {/* Footer Card Info */}
          <div className="mt-6 pt-4 border-t border-[#362925]/15 text-center">
            <p className="text-[11px] text-[#362925]/60 font-sans">
              Designed exclusively for <span className="font-bold text-[#362925]">Arya & Puput</span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
