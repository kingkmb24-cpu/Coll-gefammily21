import React, { useState, useRef, useEffect } from 'react';
import { Type, Smile, Trash2, RotateCw, Check, X, Sparkles, Move, Palette, Plus } from 'lucide-react';

export interface OverlayItem {
  id: string;
  type: 'text' | 'emoji';
  content: string;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  fontSize: number; // e.g. 20, 28, 36, 48
  color: string;
  bgColor: 'none' | 'dark' | 'light' | 'pink' | 'gradient';
  rotation: number; // -45 to 45 degrees
}

interface StoryOverlayEditorProps {
  imageSrc: string;
  caption: string;
  onCaptionChange: (caption: string) => void;
  onCancel: () => void;
  onComplete: (finalCompositeDataUrl: string, caption: string) => void;
}

const EMOJI_PALETTE = [
  '🔥', '❤️', '✨', '🎓', '🎉', '💯', '👑', '🚀', 
  '💬', '🌟', '😍', '😂', '👏', '🥳', '🎒', '🇨🇩', 
  '📚', '✍️', '🏆', '🎶', '⚡', '💡', '🙌', '⭐'
];

const COLOR_PALETTE = [
  { name: 'Blanc', value: '#FFFFFF' },
  { name: 'Jaune', value: '#FACC15' },
  { name: 'Rose', value: '#EC4899' },
  { name: 'Cyan', value: '#38BDF8' },
  { name: 'Lime', value: '#22C55E' },
  { name: 'Noir', value: '#0F172A' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Violet', value: '#A855F7' },
];

export const StoryOverlayEditor: React.FC<StoryOverlayEditorProps> = ({
  imageSrc,
  caption,
  onCaptionChange,
  onCancel,
  onComplete,
}) => {
  const [overlays, setOverlays] = useState<OverlayItem[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  
  // New Text Form State
  const [showAddTextModal, setShowAddTextModal] = useState(false);
  const [inputText, setInputText] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textBgColor, setTextBgColor] = useState<OverlayItem['bgColor']>('dark');
  const [textSize, setTextSize] = useState(28);

  // Emoji Picker State
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Dragging state
  const stageRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const activeOverlayIdRef = useRef<string | null>(null);

  const selectedOverlay = overlays.find((o) => o.id === selectedOverlayId);

  // Add Emoji Overlay
  const handleAddEmoji = (emoji: string) => {
    const newOverlay: OverlayItem = {
      id: `overlay_emoji_${Date.now()}`,
      type: 'emoji',
      content: emoji,
      x: 50,
      y: 50,
      fontSize: 44,
      color: '#FFFFFF',
      bgColor: 'none',
      rotation: 0,
    };
    setOverlays((prev) => [...prev, newOverlay]);
    setSelectedOverlayId(newOverlay.id);
    setShowEmojiPicker(false);
  };

  // Add Custom Text Overlay
  const handleAddTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newOverlay: OverlayItem = {
      id: `overlay_text_${Date.now()}`,
      type: 'text',
      content: inputText.trim(),
      x: 50,
      y: 40,
      fontSize: textSize,
      color: textColor,
      bgColor: textBgColor,
      rotation: 0,
    };

    setOverlays((prev) => [...prev, newOverlay]);
    setSelectedOverlayId(newOverlay.id);
    setInputText('');
    setShowAddTextModal(false);
  };

  // Remove Overlay
  const handleRemoveOverlay = (id: string) => {
    setOverlays((prev) => prev.filter((o) => o.id !== id));
    if (selectedOverlayId === id) {
      setSelectedOverlayId(null);
    }
  };

  // Drag Handlers
  const handlePointerDown = (id: string, e: React.PointerEvent) => {
    e.stopPropagation();
    setSelectedOverlayId(id);
    isDraggingRef.current = true;
    activeOverlayIdRef.current = id;
  };

  const handleStagePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !activeOverlayIdRef.current || !stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const yPx = e.clientY - rect.top;

    let xPercent = (xPx / rect.width) * 100;
    let yPercent = (yPx / rect.height) * 100;

    // Clamp
    xPercent = Math.max(5, Math.min(95, xPercent));
    yPercent = Math.max(5, Math.min(95, yPercent));

    setOverlays((prev) =>
      prev.map((o) =>
        o.id === activeOverlayIdRef.current
          ? { ...o, x: xPercent, y: yPercent }
          : o
      )
    );
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    activeOverlayIdRef.current = null;
  };

  // Composite Canvas Generation on Share
  const handleFinalShare = async () => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not create canvas context');

      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
        img.src = imageSrc;
      });

      // Standard Story resolution or Natural image dimensions
      const canvasWidth = img.naturalWidth || 1080;
      const canvasHeight = img.naturalHeight || 1920;

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      // Draw background image
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

      // Render Overlays
      if (stageRef.current) {
        for (const item of overlays) {
          ctx.save();

          const posX = (item.x / 100) * canvasWidth;
          const posY = (item.y / 100) * canvasHeight;

          ctx.translate(posX, posY);
          if (item.rotation) {
            ctx.rotate((item.rotation * Math.PI) / 180);
          }

          // Font calculation
          const scaleFactor = canvasWidth / 360; // relative to 360px editor preview width
          const scaledFontSize = Math.round(item.fontSize * scaleFactor);

          ctx.font = `bold ${scaledFontSize}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // Measure Text for background badge
          const metrics = ctx.measureText(item.content);
          const textWidth = metrics.width;
          const paddingX = scaledFontSize * 0.4;
          const paddingY = scaledFontSize * 0.25;

          // Draw Background Badge
          if (item.bgColor === 'dark') {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
            roundRect(
              ctx,
              -textWidth / 2 - paddingX,
              -scaledFontSize / 2 - paddingY,
              textWidth + paddingX * 2,
              scaledFontSize + paddingY * 2,
              scaledFontSize * 0.3
            );
            ctx.fill();
          } else if (item.bgColor === 'light') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            roundRect(
              ctx,
              -textWidth / 2 - paddingX,
              -scaledFontSize / 2 - paddingY,
              textWidth + paddingX * 2,
              scaledFontSize + paddingY * 2,
              scaledFontSize * 0.3
            );
            ctx.fill();
          } else if (item.bgColor === 'pink') {
            ctx.fillStyle = 'rgba(236, 72, 153, 0.9)';
            roundRect(
              ctx,
              -textWidth / 2 - paddingX,
              -scaledFontSize / 2 - paddingY,
              textWidth + paddingX * 2,
              scaledFontSize + paddingY * 2,
              scaledFontSize * 0.3
            );
            ctx.fill();
          } else if (item.bgColor === 'gradient') {
            const grad = ctx.createLinearGradient(-textWidth / 2, 0, textWidth / 2, 0);
            grad.addColorStop(0, '#EC4899');
            grad.addColorStop(1, '#8B5CF6');
            ctx.fillStyle = grad;
            roundRect(
              ctx,
              -textWidth / 2 - paddingX,
              -scaledFontSize / 2 - paddingY,
              textWidth + paddingX * 2,
              scaledFontSize + paddingY * 2,
              scaledFontSize * 0.3
            );
            ctx.fill();
          }

          // Text Drop Shadow
          ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
          ctx.shadowBlur = Math.round(4 * scaleFactor);
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = Math.round(2 * scaleFactor);

          // Fill Text
          ctx.fillStyle = item.color || '#FFFFFF';
          ctx.fillText(item.content, 0, 0);

          ctx.restore();
        }
      }

      const finalDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      onComplete(finalDataUrl, caption);
    } catch (err) {
      console.warn('Canvas export failed, falling back to original media URL:', err);
      // Fallback if cross-origin image fails canvas export
      onComplete(imageSrc, caption);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Editor Toolbar Header */}
      <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 p-2.5 rounded-2xl">
        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-pink-500" />
          Personnaliser votre Story
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowEmojiPicker(!showEmojiPicker);
              setShowAddTextModal(false);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 ${
              showEmojiPicker
                ? 'bg-pink-500 text-white shadow-md'
                : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-pink-50 dark:hover:bg-slate-600'
            }`}
          >
            <Smile className="w-4 h-4 text-yellow-500" />
            <span>+ Émoji</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAddTextModal(true);
              setShowEmojiPicker(false);
            }}
            className="px-3 py-1.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition"
          >
            <Type className="w-4 h-4" />
            <span>+ Texte</span>
          </button>
        </div>
      </div>

      {/* Emoji Palette Selector Dropdown */}
      {showEmojiPicker && (
        <div className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg animate-in fade-in duration-150">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Cliquez sur un émoji pour l'ajouter
            </span>
            <button
              onClick={() => setShowEmojiPicker(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-8 gap-2 max-h-36 overflow-y-auto p-1">
            {EMOJI_PALETTE.map((emoji, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAddEmoji(emoji)}
                className="text-2xl p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition transform hover:scale-125 active:scale-95 text-center"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Preview Stage Container */}
      <div className="relative w-full flex justify-center">
        <div
          ref={stageRef}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onClick={() => setSelectedOverlayId(null)}
          className="relative w-full max-w-[320px] h-[480px] rounded-2xl overflow-hidden border-2 border-slate-300 dark:border-slate-700 bg-black shadow-2xl select-none cursor-crosshair touch-none"
        >
          {/* Base Background Image */}
          <img
            src={imageSrc}
            alt="Preview Story"
            className="w-full h-full object-cover pointer-events-none"
          />

          {/* Instruction Overlay when empty */}
          {overlays.length === 0 && (
            <div className="absolute inset-x-4 top-4 bg-black/50 backdrop-blur-md p-2 rounded-xl text-center text-white text-[11px] font-medium border border-white/20 animate-pulse pointer-events-none">
              ✨ Ajoutez des émojis ou du texte, puis faites-les glisser sur l'image !
            </div>
          )}

          {/* Render Overlays on Stage */}
          {overlays.map((item) => {
            const isSelected = item.id === selectedOverlayId;

            return (
              <div
                key={item.id}
                onPointerDown={(e) => handlePointerDown(item.id, e)}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                  fontSize: `${item.fontSize}px`,
                  color: item.color,
                }}
                className={`absolute cursor-grab active:cursor-grabbing transition-shadow ${
                  isSelected ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-black rounded-lg z-30' : 'z-20'
                }`}
              >
                <div
                  className={`px-2 py-1 rounded-xl text-center font-bold tracking-wide drop-shadow-md whitespace-nowrap flex items-center justify-center ${
                    item.bgColor === 'dark'
                      ? 'bg-slate-900/80 text-white backdrop-blur-xs'
                      : item.bgColor === 'light'
                      ? 'bg-white/90 text-slate-900 shadow-md'
                      : item.bgColor === 'pink'
                      ? 'bg-pink-600/90 text-white shadow-md'
                      : item.bgColor === 'gradient'
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                      : ''
                  }`}
                >
                  {item.content}
                </div>

                {/* Quick Delete Control for selected item */}
                {isSelected && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveOverlay(item.id);
                    }}
                    className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-lg transition active:scale-95"
                    title="Supprimer cet élément"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Item Controls Panel (Resize, Rotate, Color) */}
      {selectedOverlay && (
        <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2.5 animate-in fade-in duration-150">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
            <span>Ajuster : "{selectedOverlay.content}"</span>
            <button
              onClick={() => handleRemoveOverlay(selectedOverlay.id)}
              className="text-rose-500 hover:text-rose-600 flex items-center gap-1 text-[11px]"
            >
              <Trash2 className="w-3.5 h-3.5" /> Supprimer
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {/* Taille Font Size Slider */}
            <div>
              <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Taille ({selectedOverlay.fontSize}px)</label>
              <input
                type="range"
                min={16}
                max={72}
                value={selectedOverlay.fontSize}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setOverlays((prev) =>
                    prev.map((o) => (o.id === selectedOverlay.id ? { ...o, fontSize: val } : o))
                  );
                }}
                className="w-full accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Rotation Slider */}
            <div>
              <label className="block text-[10px] text-slate-500 mb-1 font-semibold flex items-center gap-1">
                <RotateCw className="w-3 h-3 text-sky-500" />
                Orientation ({selectedOverlay.rotation}°)
              </label>
              <input
                type="range"
                min={-45}
                max={45}
                value={selectedOverlay.rotation}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setOverlays((prev) =>
                    prev.map((o) => (o.id === selectedOverlay.id ? { ...o, rotation: val } : o))
                  );
                }}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Story Caption Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
          Légende globale de la Story
        </label>
        <input
          type="text"
          placeholder="Entrez une légende ou une pensée..."
          value={caption}
          onChange={(e) => onCaptionChange(e.target.value)}
          className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-900 dark:text-white"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={handleFinalShare}
          className="px-5 py-2.5 text-xs font-extrabold text-white bg-gradient-to-r from-pink-600 via-rose-500 to-purple-600 hover:from-pink-500 hover:to-purple-500 rounded-xl shadow-lg flex items-center gap-1.5 active:scale-95 transition"
        >
          <Sparkles className="w-4 h-4" />
          <span>Partager en Story</span>
        </button>
      </div>

      {/* Add Text Modal */}
      {showAddTextModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Type className="w-4 h-4 text-sky-500" />
                Ajouter du texte sur la photo
              </span>
              <button
                onClick={() => setShowAddTextModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddTextSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Votre texte
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder="Tapez votre message..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                />
              </div>

              {/* Color Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  Couleur du texte
                </label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {COLOR_PALETTE.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setTextColor(c.value)}
                      style={{ backgroundColor: c.value }}
                      className={`w-7 h-7 rounded-full shrink-0 border-2 transition ${
                        textColor === c.value ? 'border-sky-500 scale-110 shadow-md' : 'border-slate-300 dark:border-slate-700'
                      }`}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>

              {/* Background Badge Style */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  Style de fond
                </label>
                <div className="grid grid-cols-3 gap-1.5 text-xs font-bold">
                  {[
                    { id: 'none', label: 'Transparent' },
                    { id: 'dark', label: 'Sombre 🖤' },
                    { id: 'light', label: 'Clair 🤍' },
                    { id: 'pink', label: 'Rose 💗' },
                    { id: 'gradient', label: 'Dégradé 🌈' },
                  ].map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setTextBgColor(style.id as OverlayItem['bgColor'])}
                      className={`py-1.5 px-2 rounded-xl text-[11px] border transition ${
                        textBgColor === style.id
                          ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTextModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-sky-500 hover:bg-sky-600 disabled:opacity-50 rounded-xl shadow-md flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Placer le texte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Canvas Helper Utility for Rounded Rectangles
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
