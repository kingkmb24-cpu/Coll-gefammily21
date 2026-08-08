import React, { useState, useRef } from 'react';
import { Story, User } from '../types';
import { Plus, Sparkles, Image as ImageIcon, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { StoryViewerModal } from './StoryViewerModal';
import { StoryOverlayEditor } from './StoryOverlayEditor';

interface StoryBarProps {
  stories: Story[];
  currentUser: User;
  onAddStory?: (mediaUrl: string, caption: string) => void;
}

export const StoryBar: React.FC<StoryBarProps> = ({ stories, currentUser, onAddStory }) => {
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [showAddStoryModal, setShowAddStoryModal] = useState(false);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -220, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 220, behavior: 'smooth' });
    }
  };

  return (
    <>
      <div className="relative group/bar w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 mb-4 shadow-sm">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Histoires Éphémères</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 font-medium">
              Stories
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={scrollLeft}
              className="p-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition active:scale-95"
              title="Défiler vers la gauche"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={scrollRight}
              className="p-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition active:scale-95"
              title="Défiler vers la droite"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer ml-1">
              Tout voir
            </span>
          </div>
        </div>

        {/* Snap Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory scroll-smooth"
        >
          {/* Add Story Button */}
          <div
            className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group snap-start"
            onClick={() => setShowAddStoryModal(true)}
          >
            <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-slate-200 dark:border-slate-700 p-0.5 group-hover:border-pink-500 transition">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-full h-full rounded-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-pink-600 text-white flex items-center justify-center shadow-lg">
                  <Plus className="w-4 h-4" />
                </div>
              </div>
            </div>
            <span className="text-xs text-slate-700 dark:text-slate-300 font-medium text-center w-16 truncate">
              Votre story
            </span>
          </div>

          {/* Stories List */}
          {stories.map((story) => (
            <div
              key={story.id}
              onClick={() => setSelectedStory(story)}
              className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group snap-start transition-transform duration-200 hover:scale-105"
            >
              <div
                className={`w-16 h-16 rounded-full p-0.5 transition transform group-hover:scale-105 ${
                  story.hasUnseen
                    ? 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div className="w-full h-full rounded-full p-0.5 bg-white dark:bg-slate-900">
                  <img
                    src={story.user.avatar}
                    alt={story.user.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
              </div>
              <span className="text-xs text-slate-700 dark:text-slate-300 font-medium text-center w-16 truncate">
                {story.user.name.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Story Viewer Modal */}
      {selectedStory && (
        <StoryViewerModal
          story={selectedStory}
          allStories={stories}
          onClose={() => setSelectedStory(null)}
          onSelectStory={(s) => setSelectedStory(s)}
        />
      )}

      {/* Add Story Modal */}
      {showAddStoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-500" />
                Créer une Story
              </h3>
              <button
                onClick={() => {
                  setShowAddStoryModal(false);
                  setNewMediaUrl('');
                  setNewCaption('');
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!newMediaUrl ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choisissez une photo depuis votre galerie ou entrez une URL pour commencer votre story.
                </p>

                {/* File selection from gallery or camera */}
                <label className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-pink-300 dark:border-pink-800/60 bg-pink-50/50 dark:bg-pink-950/20 hover:bg-pink-50 dark:hover:bg-pink-950/40 rounded-2xl cursor-pointer transition text-center group">
                  <div className="p-3 bg-pink-500 text-white rounded-full shadow-md group-hover:scale-110 transition">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-slate-800 dark:text-slate-200">
                      Sélectionner une photo
                    </span>
                    <span className="block text-xs text-slate-400 mt-0.5">
                      Galerie, appareil photo ou fichiers (JPG, PNG, WebP)
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                          if (evt.target?.result) {
                            setNewMediaUrl(evt.target.result as string);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                    Ou utiliser une URL d'image externe
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={newMediaUrl}
                      onChange={(e) => setNewMediaUrl(e.target.value)}
                      className="flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <StoryOverlayEditor
                imageSrc={newMediaUrl}
                caption={newCaption}
                onCaptionChange={setNewCaption}
                onCancel={() => {
                  setNewMediaUrl('');
                  setNewCaption('');
                }}
                onComplete={(finalCompositeUrl, finalCaption) => {
                  if (onAddStory) {
                    onAddStory(finalCompositeUrl, finalCaption);
                  }
                  setNewMediaUrl('');
                  setNewCaption('');
                  setShowAddStoryModal(false);
                }}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};
