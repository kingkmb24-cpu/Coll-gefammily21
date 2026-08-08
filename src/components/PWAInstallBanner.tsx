import React, { useState, useEffect } from 'react';
import { Download, Smartphone, X, CheckCircle, Share, PlusSquare, Play, BookmarkPlus, Sparkles } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PWAInstallBannerProps {
  onOpenStoreModal?: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({ onOpenStoreModal }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showFirstTimeModal, setShowFirstTimeModal] = useState(false);

  useEffect(() => {
    // Detect if already running as standalone PWA
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) {
      setIsInstalled(true);
      setShowBanner(false);
      return;
    }

    // Check if first time opening app
    const hasSeenFirstTimeShortcut = localStorage.getItem('ctsa_first_time_shortcut');
    if (!hasSeenFirstTimeShortcut) {
      // Delay slightly for smooth initial page render
      const timer = setTimeout(() => {
        setShowFirstTimeModal(true);
      }, 1200);
      return () => clearTimeout(timer);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowBanner(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowBanner(false);
      setShowFirstTimeModal(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleCloseFirstTimeModal = () => {
    localStorage.setItem('ctsa_first_time_shortcut', 'true');
    setShowFirstTimeModal(false);
  };

  const handleInstallClick = async () => {
    localStorage.setItem('ctsa_first_time_shortcut', 'true');
    setShowFirstTimeModal(false);

    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setShowBanner(false);
      }
      setDeferredPrompt(null);
    } else {
      // Check if iOS or show guide
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
      if (isIOS) {
        setShowIOSGuide(true);
      } else {
        alert("Pour ajouter le raccourci school anne13 à votre écran :\n\n1. Appuyez sur le menu de votre navigateur (les 3 points en haut à droite)\n2. Sélectionnez 'Ajouter à l'écran d'accueil' ou 'Installer l'application'.");
      }
    }
  };

  if (isInstalled) return null;

  return (
    <>
      {/* Banner Top */}
      {showBanner && (
        <div className="bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 text-white px-4 py-3 shadow-lg border-b border-white/10 relative">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/30 shadow-inner shrink-0">
                <img src="/app-icon.jpg" alt="school anne13" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm sm:text-base leading-tight">school anne13 sur Smartphone</h4>
                  <span className="bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    PWA Rapide & Offline
                  </span>
                </div>
                <p className="text-xs text-sky-100 hidden sm:block mt-0.5">
                  Ajoutez l'application directement à l'écran d'accueil de votre téléphone !
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleInstallClick}
                className="bg-white text-sky-700 hover:bg-sky-50 font-black text-xs sm:text-sm px-4 py-2 rounded-xl shadow-md transition flex items-center gap-2 active:scale-95"
              >
                <BookmarkPlus className="w-4 h-4 text-sky-600" />
                <span>Ajouter raccourci à l'écran</span>
              </button>

              {onOpenStoreModal && (
                <button
                  onClick={onOpenStoreModal}
                  className="bg-slate-900/60 hover:bg-slate-900 text-white font-bold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1.5 border border-white/20"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                  <span className="hidden md:inline">Google Play & Build</span>
                </button>
              )}

              <button
                onClick={() => setShowBanner(false)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
                title="Fermer la bannière"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Première Fois : "Ajouter raccourci à l'écran" */}
      {showFirstTimeModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-slate-800 dark:text-slate-100 text-center">
            <button
              onClick={handleCloseFirstTimeModal}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 bg-gradient-to-tr from-sky-500 to-indigo-600 text-white rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl ring-4 ring-sky-500/20">
              <Sparkles className="w-8 h-8" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full text-[11px] font-black uppercase tracking-wider mb-2">
              👋 Bienvenue sur school anne13 !
            </span>

            <h3 className="text-xl font-black mb-2 leading-tight">
              Bienvenue dans la communauté de school anne13
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              Pour accéder rapidement aux cours, devoirs et messages même avec une faible connexion Internet, ajoutez l'application directement à l'écran d'accueil de votre téléphone.
            </p>

            <div className="space-y-3">
              <button
                onClick={handleInstallClick}
                className="w-full py-3.5 px-5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-black text-sm rounded-2xl shadow-lg shadow-sky-500/30 transition flex items-center justify-center gap-2 active:scale-95"
              >
                <Download className="w-5 h-5" />
                <span>Ajouter raccourci à l'écran</span>
              </button>

              <button
                onClick={handleCloseFirstTimeModal}
                className="w-full py-2.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl transition"
              >
                Continuer sur le navigateur
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Guide iOS PWA */}
      {showIOSGuide && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-slate-800 dark:text-slate-100">
            <button
              onClick={() => setShowIOSGuide(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center mb-4">
              <Smartphone className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold mb-2">Installer sur iPhone / iPad (Safari)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Suivez ces 3 étapes simples pour ajouter l'application sur votre écran d'accueil iPhone :
            </p>

            <div className="space-y-3 text-xs mb-6">
              <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <div className="p-1.5 bg-sky-500 text-white rounded-lg shrink-0">
                  <Share className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold">1. Appuyez sur le bouton Partager</p>
                  <p className="text-slate-500 dark:text-slate-400">Situé au bas de l'écran dans votre navigateur Safari.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <div className="p-1.5 bg-sky-500 text-white rounded-lg shrink-0">
                  <PlusSquare className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold">2. Sélectionnez "Sur l'écran d'accueil"</p>
                  <p className="text-slate-500 dark:text-slate-400">Faites défiler le menu vers le bas pour trouver cette option.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <div className="p-1.5 bg-emerald-500 text-white rounded-lg shrink-0">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold">3. Appuyez sur "Ajouter"</p>
                  <p className="text-slate-500 dark:text-slate-400">L'icône CTSA Family apparaîtra immédiatement sur votre téléphone !</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-2xl text-xs transition"
            >
              J'ai compris !
            </button>
          </div>
        </div>
      )}
    </>
  );
};

