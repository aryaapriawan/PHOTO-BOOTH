import React, { useState, useEffect } from 'react';
import { AudioProvider } from './context/AudioProvider';
import { MemoryProvider } from './context/MemoryContext';
import { LoginGate } from './components/auth/LoginGate';
import { JourneyBackground } from './components/common/JourneyBackground';
import { OpeningSection } from './components/opening/OpeningSection';
import { MemoryTimeline } from './components/album/MemoryTimeline';
import { AddMemoryModal } from './components/album/AddMemoryModal';
import { LoveLetter } from './components/ending/LoveLetter';
import { EndingSection } from './components/ending/EndingSection';
import { MusicPlayer } from './components/music/MusicPlayer';
import { LDRPhotoboothModal } from './components/photobooth/LDRPhotoboothModal';
import { InstallAppButton } from './components/common/InstallAppButton';
import { Camera, Plus } from 'lucide-react';

const AppContent: React.FC = () => {
  const [isStoryOpened, setIsStoryOpened] = useState(false);
  const [isPhotoboothOpen, setIsPhotoboothOpen] = useState(false);
  const [isAddMemoryOpen, setIsAddMemoryOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('photobooth') === '1' || params.get('room')) {
        setIsPhotoboothOpen(true);
      }
    }
  }, []);

  const handleOpenStory = () => {
    setIsStoryOpened(true);
    const el = document.getElementById('timeline-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-[#362925] selection:bg-[#E8C9C5] selection:text-[#362925] overflow-x-hidden">
      {/* Dynamic Journey Background: Earth Sky -> Twilight Sunset -> Deep Outer Space & Shooting Stars */}
      <JourneyBackground />

      {/* Floating Music Controls */}
      <MusicPlayer />

      {/* Floating Top Nav: Fotbar LDR, Tambah Kenangan & Install App Buttons */}
      <div className="fixed top-2.5 left-2.5 sm:top-4 sm:left-4 z-40 flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-[calc(100vw-20px)]">
        <button
          onClick={() => setIsPhotoboothOpen(true)}
          title="Buka Bilik Foto Online LDR Arya & Puput"
          className="box-3d box-3d-gold group flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-[10px] sm:text-xs font-serif font-bold text-[#362925] hover:bg-[#FDF3E3] transition-all cursor-pointer shadow-md"
        >
          <Camera className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#DDA15E] group-hover:scale-115 transition-transform" />
          <span>Fotbar LDR</span>
          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#588157] animate-pulse" />
        </button>

        <button
          onClick={() => setIsAddMemoryOpen(true)}
          title="Tambah Foto & Kisah Baru ke Album Kenangan"
          className="box-3d box-3d-rose group flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-[10px] sm:text-xs font-serif font-bold text-[#362925] hover:bg-[#FAF0E6] transition-all cursor-pointer shadow-md"
        >
          <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C98F91] group-hover:scale-115 transition-transform" />
          <span>+ Kenangan</span>
        </button>

        <InstallAppButton />
      </div>

      {/* SECTION 01 — Opening Experience */}
      <OpeningSection
        onOpenStory={handleOpenStory}
        isOpen={isStoryOpened}
        onOpenPhotobooth={() => setIsPhotoboothOpen(true)}
      />

      {/* LDR Photobooth Modal */}
      <LDRPhotoboothModal
        isOpen={isPhotoboothOpen}
        onClose={() => setIsPhotoboothOpen(false)}
      />

      {/* Add Memory Modal from Top Nav */}
      <AddMemoryModal
        isOpen={isAddMemoryOpen}
        onClose={() => setIsAddMemoryOpen(false)}
      />

      {/* SECTIONS 02 to 05 — Zigzag Memory Timeline with SVG Connected Line */}
      <main>
        <MemoryTimeline />

        {/* SECTION 06 — Interactive Love Letter */}
        <section className="relative py-16 sm:py-24 bg-transparent border-t-2 border-white/10 backdrop-blur-[1px]">
          <LoveLetter />
        </section>

        {/* SECTION 07 — Final Ending */}
        <EndingSection />
      </main>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AudioProvider>
      <MemoryProvider>
        <LoginGate>
          <AppContent />
        </LoginGate>
      </MemoryProvider>
    </AudioProvider>
  );
};

export default App;
