import React, { useState, useEffect } from 'react';
import { Story } from '../types';
import { X, Heart, Send, ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';

interface StoryViewerModalProps {
  story: Story;
  allStories: Story[];
  onClose: () => void;
  onSelectStory: (story: Story) => void;
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  story,
  allStories,
  onClose,
  onSelectStory,
}) => {
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentsSent, setCommentsSent] = useState<string[]>([]);

  const currentIndex = allStories.findIndex((s) => s.id === story.id);

  useEffect(() => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [story.id]);

  useEffect(() => {
    if (progress >= 100) {
      if (currentIndex < allStories.length - 1) {
        onSelectStory(allStories[currentIndex + 1]);
      } else {
        onClose();
      }
    }
  }, [progress, currentIndex, allStories, onSelectStory, onClose]);

  const handleNext = () => {
    if (currentIndex < allStories.length - 1) {
      onSelectStory(allStories[currentIndex + 1]);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      onSelectStory(allStories[currentIndex - 1]);
    }
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentsSent([...commentsSent, commentText]);
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4">
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 p-2 rounded-full bg-white/10 hover:bg-white/20 transition z-50"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Navigation Arrows Desktop */}
      {currentIndex > 0 && (
        <button
          onClick={handlePrev}
          className="hidden md:flex absolute left-8 text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
      )}

      {currentIndex < allStories.length - 1 && (
        <button
          onClick={handleNext}
          className="hidden md:flex absolute right-8 text-white p-3 rounded-full bg-white/10 hover:bg-white/20 transition"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      )}

      {/* Main Container Story Card */}
      <div className="relative w-full max-w-sm h-[85vh] max-h-[700px] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between">
        {/* Background Image */}
        <img
          src={story.mediaUrl}
          alt="Story content"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Gradient Overlay Top */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 via-black/40 to-transparent z-10 p-4">
          {/* Progress Bar */}
          <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-white transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* User Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={story.user.avatar}
                alt={story.user.name}
                className="w-10 h-10 rounded-full border-2 border-pink-500 object-cover"
              />
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-white text-sm font-semibold">{story.user.name}</span>
                  {story.user.verified && (
                    <span className="text-sky-400 text-xs font-bold">✓</span>
                  )}
                </div>
                <span className="text-white/70 text-xs">{story.createdAt}</span>
              </div>
            </div>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="text-white/80 hover:text-white p-1 rounded-full bg-black/20"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Click zones for left / right navigation on mobile */}
        <div className="absolute inset-0 flex z-20">
          <div className="w-1/3 h-full cursor-pointer" onClick={handlePrev} />
          <div className="w-2/3 h-full cursor-pointer" onClick={handleNext} />
        </div>

        {/* Story Caption & Bottom Bar */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 z-30 flex flex-col gap-3">
          {story.caption && (
            <p className="text-white text-sm font-medium bg-black/40 backdrop-blur-sm p-3 rounded-xl border border-white/10">
              {story.caption}
            </p>
          )}

          {/* Recent sent comments notification */}
          {commentsSent.map((msg, i) => (
            <div
              key={i}
              className="text-xs text-pink-300 bg-pink-950/70 border border-pink-500/30 rounded-lg p-2 animate-bounce"
            >
              Message envoyé : "{msg}"
            </div>
          ))}

          {/* Reply Form */}
          <form onSubmit={handleSendComment} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={`Répondre à ${story.user.name}...`}
              className="flex-1 bg-white/20 text-white placeholder-white/60 text-sm px-4 py-2.5 rounded-full border border-white/20 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <button
              type="button"
              onClick={() => setIsLiked(!isLiked)}
              className={`p-2.5 rounded-full transition ${
                isLiked ? 'text-pink-500 bg-pink-500/20' : 'text-white/80 bg-white/10 hover:text-white'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-pink-500' : ''}`} />
            </button>
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="p-2.5 bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white rounded-full transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
