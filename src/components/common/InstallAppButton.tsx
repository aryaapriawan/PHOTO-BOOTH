import React, { useState, useEffect } from 'react';
import { Download, X, Share, PlusSquare, Monitor, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallAppButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuideModal(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      setShowGuideModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleInstallClick}
        title="Install Aplikasi (Windows, Android, iOS)"
        className="box-3d box-3d-dark group flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#FFFDF8] border-2 border-[#362925] text-[10px] sm:text-xs font-serif font-bold text-[#362925] hover:bg-[#FAF0E6] transition-all cursor-pointer shadow-md"
      >
        <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#362925] group-hover:translate-y-0.5 transition-transform" />
        <span>Install App</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="relative w-full max-w-md bg-[#FFFDF8] border-2 border-[#362925] rounded-2xl p-5 sm:p-6 shadow-2xl text-[#362925]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowGuideModal(false)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-lg hover:bg-[#362925]/10 transition-colors cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-lg sm:text-xl font-bold mb-1">
              Install Our Little Universe
            </h3>
            <p className="text-xs sm:text-sm text-[#362925]/75 mb-4">
              Pasang web ini sebagai aplikasi di perangkatmu agar bisa dibuka langsung dari layar utama:
            </p>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="p-3 rounded-xl bg-[#FAF0E6] border border-[#362925]/20">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <Smartphone className="w-4 h-4 text-[#C98F91]" />
                  <span>iOS (iPhone / iPad - Safari)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[#362925]/85">
                  <li>
                    Ketuk ikon <Share className="inline w-3.5 h-3.5 mx-0.5" /> <strong>Share</strong> di bawah/atas Safari.
                  </li>
                  <li>
                    Pilih <PlusSquare className="inline w-3.5 h-3.5 mx-0.5" /> <strong>Add to Home Screen</strong> (Tambah ke Layar Utama).
                  </li>
                  <li>Ketuk <strong>Add</strong> di pojok kanan atas.</li>
                </ol>
              </div>

              <div className="p-3 rounded-xl bg-[#FDF3E3] border border-[#362925]/20">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <Smartphone className="w-4 h-4 text-[#DDA15E]" />
                  <span>Android (Chrome)</span>
                </div>
                <p className="text-[#362925]/85">
                  Ketuk menu <strong>⋮</strong> di pojok kanan atas browser, lalu pilih <strong>Install app</strong> atau <strong>Add to Home screen</strong>.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#F4F6F0] border border-[#362925]/20">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <Monitor className="w-4 h-4 text-[#588157]" />
                  <span>Windows (Chrome / Edge)</span>
                </div>
                <p className="text-[#362925]/85">
                  Klik ikon <strong>Install</strong> di sisi kanan address bar, atau buka menu <strong>⋮ / ⋯</strong> → <strong>Install Our Little Universe</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
