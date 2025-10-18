import { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { installPWA, isPWAInstallable, isStandalone } from '../utils/pwa';

export default function InstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    const checkInstallability = () => {
      if (!isStandalone() && isPWAInstallable()) {
        const hasSeenPrompt = localStorage.getItem('pwa-install-prompt-dismissed');
        if (!hasSeenPrompt) {
          setTimeout(() => setShowPrompt(true), 3000);
        }
      }
    };

    checkInstallability();

    const interval = setInterval(checkInstallability, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleInstall = async () => {
    setIsInstalling(true);
    const installed = await installPWA();

    if (installed) {
      setShowPrompt(false);
      localStorage.setItem('pwa-install-prompt-dismissed', 'true');
    }

    setIsInstalling(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-prompt-dismissed', 'true');
  };

  if (!showPrompt || isStandalone()) {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-md z-50 animate-slide-up">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Smartphone className="w-6 h-6 text-white" />
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-slate-900 mb-1">
              Installer FlipManager
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Accédez rapidement à vos projets depuis votre écran d'accueil. Fonctionne hors ligne!
            </p>

            <div className="flex gap-2">
              <button
                onClick={handleInstall}
                disabled={isInstalling}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                {isInstalling ? 'Installation...' : 'Installer'}
              </button>

              <button
                onClick={handleDismiss}
                className="px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Plus tard
              </button>
            </div>
          </div>

          <button
            onClick={handleDismiss}
            className="text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
