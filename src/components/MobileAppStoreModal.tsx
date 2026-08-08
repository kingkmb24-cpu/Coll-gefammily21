import React, { useState } from 'react';
import { X, Play, Smartphone, Code, CheckCircle, Copy, Download, Terminal, Layers, ShieldCheck } from 'lucide-react';

interface MobileAppStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileAppStoreModal: React.FC<MobileAppStoreModalProps> = ({ isOpen, onClose }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const capConfigJson = `{
  "appId": "cd.schoolanne13.app",
  "appName": "school anne13",
  "webDir": "dist",
  "bundledWebRuntime": false,
  "server": {
    "androidScheme": "https",
    "cleartext": true
  }
}`;

  const capacitorCommands = `npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "school anne13" "cd.schoolanne13.app" --web-dir=dist
npm run build
npx cap add android
npx cap copy android
npx cap open android`;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 my-8 shadow-2xl relative text-slate-800 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full transition bg-slate-100 dark:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border border-sky-400/40 shadow-lg shrink-0">
            <img src="/app-icon.jpg" alt="school anne13" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black">Publication Google Play Store & Android App</h3>
              <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-500/20">
                Capacitor & PWA Native
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Guide complet pour convertir school anne13 en application APK/AAB Android native.
            </p>
          </div>
        </div>

        {/* Info Card */}
        <div className="p-4 bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/50 rounded-2xl mb-6 text-xs text-sky-900 dark:text-sky-200 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold mb-1">Configuration Capacitor Intégrée</p>
            <p className="text-sky-800 dark:text-sky-300">
              Votre application CTSA Family est pré-configurée avec <strong>Capacitor</strong> et les métadonnées de l'Atelier Sainte Anne (Bukavu, RDC). Vous pouvez générer un fichier APK Android prêt à être publié sur Google Play Store ou distribué aux étudiants.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Step 1: PWA Mode */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 font-bold text-sm text-sky-600 dark:text-sky-400 mb-2">
              <Smartphone className="w-4 h-4" />
              <span>Option 1 : Installation PWA Directe (Sans Play Store)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
              Permet aux étudiants d'installer CTSA Family en 1 clic directement sur l'écran d'accueil Android ou iOS sans compte Google Play.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="w-4 h-4" />
              <span>Manifest PWA & Service Worker actifs sur ce site</span>
            </div>
          </div>

          {/* Step 2: Capacitor Native Android Commands */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-indigo-600 dark:text-indigo-400">
                <Terminal className="w-4 h-4" />
                <span>Option 2 : Commandes Capacitor pour Android Studio</span>
              </div>
              <button
                onClick={() => copyToClipboard(capacitorCommands, 1)}
                className="text-xs px-2.5 py-1 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition flex items-center gap-1"
              >
                {copiedIndex === 1 ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedIndex === 1 ? 'Copié !' : 'Copier'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
              Exécutez ces commandes dans le terminal du projet pour générer le projet Android Studio :
            </p>
            <pre className="p-3 bg-slate-900 text-sky-300 rounded-xl text-[11px] font-mono overflow-x-auto border border-slate-800">
              {capacitorCommands}
            </pre>
          </div>

          {/* Step 3: Capacitor Config JSON */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 font-bold text-sm text-purple-600 dark:text-purple-400">
                <Code className="w-4 h-4" />
                <span>Fichier capacitor.config.json (Créé à la racine)</span>
              </div>
              <button
                onClick={() => copyToClipboard(capConfigJson, 2)}
                className="text-xs px-2.5 py-1 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-500 transition flex items-center gap-1"
              >
                {copiedIndex === 2 ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedIndex === 2 ? 'Copié !' : 'Copier'}</span>
              </button>
            </div>
            <pre className="p-3 bg-slate-900 text-emerald-300 rounded-xl text-[11px] font-mono overflow-x-auto border border-slate-800">
              {capConfigJson}
            </pre>
          </div>

          {/* Play Store Checklist */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-500" />
              <span>Étapes de Publication sur Google Play Console</span>
            </h4>
            <ol className="list-decimal list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
              <li>Ouvrez Android Studio avec la commande <code className="bg-slate-200 dark:bg-slate-700 px-1 rounded">npx cap open android</code></li>
              <li>Allez dans <strong>Build &gt; Generate Signed Bundle / APK</strong></li>
              <li>Sélectionnez <strong>Android App Bundle (.aab)</strong> et créez votre clé de signature (.keystore)</li>
              <li>Connectez-vous sur <strong className="text-sky-500">Google Play Console</strong> et créez une fiche d'application</li>
              <li>Remplissez la fiche (Nom: <em>CTSA Family</em>, Catégorie: <em>Éducation</em>) et uploadez le fichier <strong>.aab</strong></li>
            </ol>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
