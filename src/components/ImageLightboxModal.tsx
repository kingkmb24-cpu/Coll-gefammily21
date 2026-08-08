import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, Download, RotateCw, RefreshCw } from 'lucide-react';

interface ImageLightboxModalProps {
  imageUrl: string;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({ imageUrl, onClose }) => {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.35, 3.5));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.35, 0.4));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);
  const handleReset = () => {
    setScale(1);
    setRotation(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4 animate-in fade-in duration-200 select-none">
      {/* Top Floating Toolbar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 p-2 rounded-2xl shadow-2xl backdrop-blur-md">
        <button
          onClick={handleZoomOut}
          title="Zoom arrière"
          className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-slate-800 transition"
        >
          <ZoomOut className="w-5 h-5" />
        </button>

        <button
          onClick={handleReset}
          className="px-3 py-1 text-xs font-mono font-bold text-sky-400 bg-slate-800 rounded-lg hover:bg-slate-700 transition"
          title="Réinitialiser zoom et rotation"
        >
          {Math.round(scale * 100)}%
        </button>

        <button
          onClick={handleZoomIn}
          title="Zoom avant"
          className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-slate-800 transition"
        >
          <ZoomIn className="w-5 h-5" />
        </button>

        <div className="h-4 w-px bg-slate-700 mx-1" />

        <button
          onClick={handleRotate}
          title="Faire pivoter de 90°"
          className="p-2 text-slate-300 hover:text-amber-400 rounded-xl hover:bg-slate-800 transition flex items-center gap-1 text-xs font-bold"
        >
          <RotateCw className="w-5 h-5" />
          <span className="hidden sm:inline">{rotation}°</span>
        </button>

        <div className="h-4 w-px bg-slate-700 mx-1" />

        <a
          href={imageUrl}
          download="atelier_sainte_anne_media"
          target="_blank"
          rel="noopener noreferrer"
          title="Télécharger l'image"
          className="p-2 text-slate-300 hover:text-emerald-400 rounded-xl hover:bg-slate-800 transition flex items-center gap-1.5 text-xs font-bold"
        >
          <Download className="w-5 h-5" />
          <span className="hidden sm:inline">Télécharger</span>
        </a>

        <div className="h-4 w-px bg-slate-700 mx-1" />

        <button
          onClick={onClose}
          title="Fermer"
          className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main High-Res Image Display */}
      <div
        className="w-full h-full flex items-center justify-center overflow-auto p-8 cursor-grab active:cursor-grabbing"
        onClick={onClose}
      >
        <img
          src={imageUrl}
          alt="Vue haute définition"
          onClick={(e) => e.stopPropagation()}
          style={{
            transform: `scale(${scale}) rotate(${rotation}deg)`,
            transition: 'transform 0.2s ease-out',
          }}
          className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border border-white/10"
        />
      </div>
    </div>
  );
};
