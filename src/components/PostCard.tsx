import React, { useState } from 'react';
import { Post, ReactionType, User } from '../types';
import { checkContentModeration, reportContent } from '../utils/moderation';
import { UserBadges } from './UserBadges';
import {
  MessageSquare,
  Repeat2,
  Bookmark,
  Share2,
  MoreHorizontal,
  CheckCircle2,
  BarChart2,
  Heart,
  Users,
  Maximize2,
  Pin,
  Flag,
  Edit2,
  Trash2,
  ExternalLink,
  Globe,
  AlertTriangle,
  X,
  Send,
  ChevronLeft,
  ChevronRight,
  Video,
  FileText,
  Download,
  Film,
  Sparkles,
  Languages,
  Loader2,
} from 'lucide-react';
import { soundFx } from '../utils/sound';

interface PostCardProps {
  post: Post;
  currentUser: User;
  onReaction: (postId: string, reaction: ReactionType) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onDeletePost?: (postId: string) => void;
  onPinPost?: (postId: string) => void;
  onEditPost?: (postId: string, newContent: string) => void;
  onSelectUser?: (user: User) => void;
  onOpenLightbox?: (imageUrl: string) => void;
}

const REACTION_EMOJIS: Record<ReactionType, { emoji: string; label: string; color: string }> = {
  like: { emoji: '👍', label: 'J’aime', color: 'text-blue-500' },
  love: { emoji: '❤️', label: 'J’adore', color: 'text-red-500' },
  haha: { emoji: '😂', label: 'Haha', color: 'text-yellow-500' },
  wow: { emoji: '😮', label: 'Wouah', color: 'text-yellow-500' },
  sad: { emoji: '😢', label: 'Triste', color: 'text-amber-600' },
  angry: { emoji: '😡', label: 'Grrr', color: 'text-orange-600' },
};

const PostCardComponent: React.FC<PostCardProps> = ({
  post,
  currentUser,
  onReaction,
  onRepost,
  onBookmark,
  onVotePoll,
  onAddComment,
  onDeletePost,
  onPinPost,
  onEditPost,
  onSelectUser,
  onOpenLightbox,
}) => {
  const [showReactionMenu, setShowReactionMenu] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Gemini AI Translation state
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [translationEngine, setTranslationEngine] = useState<string>('Gemini AI');
  const [targetLang, setTargetLang] = useState<string>('Français');
  const [translationError, setTranslationError] = useState<string | null>(null);

  const handleTranslate = async (requestedLang = 'Français') => {
    if (showTranslation && targetLang === requestedLang && translatedText) {
      setShowTranslation(false);
      return;
    }

    if (translatedText && targetLang === requestedLang) {
      setShowTranslation(true);
      return;
    }

    setIsTranslating(true);
    setTranslationError(null);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: post.content,
          targetLanguage: requestedLang,
        }),
      });
      const data = await res.json();
      if (data.success && data.translation) {
        setTranslatedText(data.translation);
        setTargetLang(requestedLang);
        setTranslationEngine(data.engine || 'Gemini AI');
        setShowTranslation(true);
      } else {
        setTranslationError(data.error || 'Impossible de traduire le texte.');
      }
    } catch (err) {
      setTranslationError('Erreur de connexion au service de traduction.');
    } finally {
      setIsTranslating(false);
    }
  };

  // More Options Dropdown & Modals
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Contenu inapproprié');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const totalReactionsCount = (Object.values(post.reactions) as number[]).reduce((a, b) => a + b, 0);

  // Link preview detection
  const urlMatch = post.content.match(/(https?:\/\/[^\s]+)/g);
  const detectedUrl = urlMatch ? urlMatch[0] : null;

  const handleMediaDoubleClick = () => {
    onReaction(post.id, 'love');
    soundFx.playLike();
    setShowHeartOverlay(true);
    setTimeout(() => setShowHeartOverlay(false), 800);
  };

  const [commentModError, setCommentModError] = useState<string | null>(null);

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCommentModError(null);
    if (!commentInput.trim()) return;

    const modCheck = checkContentModeration(commentInput);
    if (!modCheck.isClean) {
      setCommentModError(modCheck.reason || 'Commentaire signalé par la modération.');
      return;
    }

    onAddComment(post.id, commentInput);
    soundFx.playSend();
    setCommentInput('');
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    soundFx.playNotification();
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleSaveEdit = () => {
    if (onEditPost && editContent.trim()) {
      onEditPost(post.id, editContent.trim());
      setIsEditing(false);
      setShowOptionsMenu(false);
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reportContent({
      targetId: post.id,
      targetType: 'post',
      reportedBy: currentUser.id,
      reason: reportReason,
    });
    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setShowReportModal(false);
    }, 1500);
  };

  return (
    <div className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-5 mb-4 shadow-sm transition relative ${
      post.pinned ? 'border-amber-400/80 bg-amber-50/20 dark:bg-amber-950/10' : 'border-slate-200 dark:border-slate-800'
    }`}>
      {/* Pinned Badge */}
      {post.pinned && (
        <div className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 mb-2">
          <Pin className="w-3.5 h-3.5 fill-amber-500" />
          <span>Publication Épinglée</span>
        </div>
      )}

      {/* Group Context Badge (FB style) */}
      {post.groupName && (
        <div className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-semibold mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Users className="w-3.5 h-3.5" />
          <span>Posté dans {post.groupName}</span>
        </div>
      )}

      {/* Post Header */}
      <div className="flex items-center justify-between mb-3">
        <div
          onClick={() => onSelectUser && onSelectUser(post.author)}
          className="flex items-center gap-3 cursor-pointer group/user"
        >
          <div className="relative">
            <img
              src={post.author.avatar}
              alt={post.author.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 group-hover/user:scale-105 transition"
            />
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white dark:border-slate-900 ${
                post.author.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-slate-900 dark:text-slate-100 text-sm sm:text-base group-hover/user:text-sky-500 transition">
                {post.author.name}
              </span>
              {post.author.verified && (
                <CheckCircle2 className="w-4 h-4 text-sky-500 fill-sky-500/20" />
              )}
              <span className="text-xs text-slate-400 dark:text-slate-500">
                @{post.author.username}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap mt-0.5">
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {post.createdAt}
              </span>
              <UserBadges user={post.author} size="sm" maxDisplay={2} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 relative">
          {/* Subject Badge */}
          {post.subject && (
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              {post.subject}
            </span>
          )}
          {/* Devoir Badge */}
          {post.isDevoir && (
            <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Devoir
            </span>
          )}

          {/* More Actions Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setShowOptionsMenu(!showOptionsMenu)}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showOptionsMenu && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-1.5 z-40 text-xs space-y-1">
                {onPinPost && (
                  <button
                    onClick={() => {
                      onPinPost(post.id);
                      setShowOptionsMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200"
                  >
                    <Pin className="w-3.5 h-3.5 text-amber-500" />
                    <span>{post.pinned ? 'Désépingler' : 'Épingler au top'}</span>
                  </button>
                )}

                {post.author.id === currentUser.id && (
                  <>
                    <button
                      onClick={() => {
                        setIsEditing(true);
                        setShowOptionsMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-sky-500" />
                      <span>Modifier</span>
                    </button>

                    {onDeletePost && (
                      <button
                        onClick={() => {
                          onDeletePost(post.id);
                          setShowOptionsMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 rounded-xl flex items-center gap-2 font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Supprimer</span>
                      </button>
                    )}
                  </>
                )}

                <button
                  onClick={() => {
                    setShowReportModal(true);
                    setShowOptionsMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-amber-600 rounded-xl flex items-center gap-2 font-bold"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Signaler la pub</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Title & Devoir Deadline banner */}
      {(post.title || post.dueDate) && (
        <div className="mb-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
          {post.title && <span className="font-bold text-sm text-sky-600 dark:text-sky-400">{post.title}</span>}
          {post.dueDate && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              ⏰ Date limite : {post.dueDate}
            </span>
          )}
        </div>
      )}

      {/* Post Content / Edit Mode */}
      {isEditing ? (
        <div className="space-y-2 mb-3">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-sky-500 text-sm focus:outline-none"
            rows={3}
          />
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setIsEditing(false)}
              className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-xs font-bold rounded-lg"
            >
              Annuler
            </button>
            <button
              onClick={handleSaveEdit}
              className="px-3 py-1 bg-sky-500 text-white text-xs font-bold rounded-lg shadow"
            >
              Enregistrer
            </button>
          </div>
        </div>
      ) : (
        <div className="text-slate-800 dark:text-slate-200 text-sm sm:text-base leading-relaxed mb-2 whitespace-pre-line">
          {post.content}
        </div>
      )}

      {/* Gemini AI Translation Card */}
      {showTranslation && translatedText && !isEditing && (
        <div className="my-2.5 p-3 rounded-2xl bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-purple-500/10 border border-sky-500/20 text-slate-900 dark:text-slate-100 relative group animate-fadeIn">
          <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-sky-500/15">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-sky-500 animate-pulse" />
              <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
                Traduction automatique ({targetLang})
              </span>
              <span className="text-[10px] bg-sky-500/15 text-sky-600 dark:text-sky-300 font-semibold px-2 py-0.5 rounded-full">
                {translationEngine}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {['Français', 'Kiswahili', 'English'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => handleTranslate(lang)}
                  disabled={isTranslating}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition ${
                    targetLang === lang
                      ? 'bg-sky-500 text-white shadow-xs'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang === 'Kiswahili' ? 'Swahili' : lang}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line text-slate-800 dark:text-slate-200 font-sans">
            {translatedText}
          </p>
        </div>
      )}

      {translationError && (
        <div className="text-xs text-rose-500 font-medium my-1">
          {translationError}
        </div>
      )}

      {/* Auto Web Link Preview Card */}
      {detectedUrl && !isEditing && (
        <a
          href={detectedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="my-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center gap-3 hover:border-sky-500 transition group block"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center flex-shrink-0 group-hover:bg-sky-500 group-hover:text-white transition">
            <Globe className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
              Aperçu du lien externe
              <ExternalLink className="w-3 h-3 text-sky-500" />
            </span>
            <span className="text-[11px] text-slate-400 truncate block">{detectedUrl}</span>
          </div>
        </a>
      )}

      {/* Translate Button */}
      {post.content && post.content.trim().length > 0 && !isEditing && (
        <div className="mb-3">
          {isTranslating ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-500" />
              Traduction avec Gemini AI en cours...
            </span>
          ) : showTranslation ? (
            <button
              type="button"
              onClick={() => setShowTranslation(false)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:underline transition"
            >
              <Languages className="w-3.5 h-3.5" />
              Masquer la traduction (Voir l'original)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleTranslate('Français')}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:underline transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-500" />
              Traduire avec Gemini
            </button>
          )}
        </div>
      )}

      {/* Hashtags */}
      {post.hashtags && post.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.hashtags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Media Carousel */}
      {post.mediaUrl && post.mediaUrl.length > 0 && (
        <div className="relative rounded-xl overflow-hidden mb-3 bg-black/5 dark:bg-black/40 border border-slate-200 dark:border-slate-800 group">
          {(() => {
            const currentUrl = post.mediaUrl[activeMediaIndex] || '';
            const isVideo =
              currentUrl.includes('.mp4') ||
              currentUrl.includes('.webm') ||
              currentUrl.includes('.mov') ||
              currentUrl.includes('.mkv') ||
              currentUrl.startsWith('data:video') ||
              (currentUrl.startsWith('blob:') && !currentUrl.includes('#doc='));
            const isDoc = currentUrl.includes('#doc=') || currentUrl.endsWith('.pdf') || currentUrl.endsWith('.zip');

            let docName = 'Document joint';
            let docSize = '';
            if (currentUrl.includes('#doc=')) {
              try {
                const hashParams = new URLSearchParams(currentUrl.split('#')[1] || '');
                docName = hashParams.get('doc') || 'Document joint';
                docSize = hashParams.get('size') || '';
              } catch (e) {
                docName = 'Document joint';
              }
            }

            if (isDoc) {
              const cleanDownloadUrl = currentUrl.split('#')[0];
              return (
                <div className="p-4 bg-slate-900 text-white rounded-xl flex items-center justify-between gap-3 border border-slate-700 my-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl flex-shrink-0">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-sm text-slate-100 truncate block">{docName}</span>
                      <span className="text-xs text-emerald-400 font-mono block">
                        Fichier Document {docSize ? `• ${docSize}` : '(Haute capacité)'}
                      </span>
                    </div>
                  </div>
                  <a
                    href={cleanDownloadUrl}
                    download={docName}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow flex-shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Télécharger</span>
                  </a>
                </div>
              );
            }

            if (isVideo) {
              const cleanVideoUrl = currentUrl.split('#')[0];
              return (
                <div className="relative w-full bg-black rounded-xl overflow-hidden min-h-[220px]">
                  <video
                    src={cleanVideoUrl}
                    controls
                    playsInline
                    className="w-full max-h-[520px] object-contain rounded-xl"
                  />
                </div>
              );
            }

            return (
              <div
                onDoubleClick={handleMediaDoubleClick}
                onClick={() => onOpenLightbox && onOpenLightbox(currentUrl)}
                className="relative cursor-pointer select-none"
              >
                <img
                  src={currentUrl}
                  alt="Media"
                  className="w-full max-h-[480px] object-cover rounded-xl"
                />

                {/* Image counter badge for multi-image posts */}
                {post.mediaUrl.length > 1 && (
                  <div className="absolute top-3 left-3 px-2.5 py-1 bg-slate-900/80 text-white rounded-full text-xs font-bold font-mono backdrop-blur-md shadow">
                    {activeMediaIndex + 1} / {post.mediaUrl.length}
                  </div>
                )}

                {/* Expand / Lightbox Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onOpenLightbox) onOpenLightbox(currentUrl);
                  }}
                  className="absolute top-3 right-3 p-2 bg-slate-900/70 hover:bg-slate-900 text-white rounded-xl backdrop-blur-sm opacity-0 group-hover:opacity-100 transition shadow"
                  title="Agrandir en haute définition"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                {/* Double Tap Animated Heart Overlay */}
                {showHeartOverlay && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10 animate-ping">
                    <Heart className="w-20 h-20 text-red-500 fill-red-500 drop-shadow-lg" />
                  </div>
                )}
              </div>
            );
          })()}

          {/* Left / Right Carousel Controls */}
          {post.mediaUrl.length > 1 && (
            <>
              {activeMediaIndex > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMediaIndex((prev) => prev - 1);
                  }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-full backdrop-blur-md transition shadow hover:scale-110 z-20"
                  title="Image précédente"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {activeMediaIndex < post.mediaUrl.length - 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMediaIndex((prev) => prev + 1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-full backdrop-blur-md transition shadow hover:scale-110 z-20"
                  title="Image suivante"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

              {/* Carousel dots */}
              <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10">
                {post.mediaUrl.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMediaIndex(idx);
                    }}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeMediaIndex
                        ? 'bg-sky-500 w-5'
                        : 'bg-white/60 hover:bg-white w-2'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Poll Component */}
      {post.poll && (
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 mb-3 border border-slate-200 dark:border-slate-700/60">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            <BarChart2 className="w-4 h-4 text-sky-500" />
            <span>Sondage ({post.poll.totalVotes} votes)</span>
          </div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            {post.poll.question}
          </p>
          <div className="space-y-2">
            {post.poll.options.map((opt) => {
              const pct = post.poll!.totalVotes > 0
                ? Math.round((opt.votes / post.poll!.totalVotes) * 100)
                : 0;
              const isSelected = post.poll!.userVotedOptionId === opt.id;

              return (
                <button
                  key={opt.id}
                  onClick={() => {
                    onVotePoll(post.id, opt.id);
                    soundFx.playLike();
                  }}
                  className={`relative w-full text-left p-3 rounded-xl border text-sm font-medium transition overflow-hidden ${
                    isSelected
                      ? 'border-sky-500 text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div
                    className="absolute inset-y-0 left-0 bg-sky-500/15 dark:bg-sky-400/20 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative z-10 flex items-center justify-between">
                    <span>{opt.text}</span>
                    <span className="font-bold text-xs">{pct}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Engagement Summary Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1 py-1 border-b border-slate-100 dark:border-slate-800/80 mb-2">
        <div className="flex items-center gap-1.5">
          {totalReactionsCount > 0 && (
            <div className="flex items-center -space-x-1">
              <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-[10px] text-white shadow-sm">
                👍
              </span>
              <span className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center text-[10px] text-white shadow-sm">
                ❤️
              </span>
            </div>
          )}
          <span>{totalReactionsCount} réactions</span>
        </div>

        <div className="flex items-center gap-3">
          <span>{post.commentsCount} commentaires</span>
          <span>{post.repostsCount} reposts</span>
          {post.viewsCount ? <span>{(post.viewsCount ?? 0).toLocaleString()} vues</span> : null}
        </div>
      </div>

      {/* Action Buttons Bar */}
      <div className="flex items-center justify-between pt-1 relative">
        <div
          className="relative"
          onMouseEnter={() => setShowReactionMenu(true)}
          onMouseLeave={() => setShowReactionMenu(false)}
        >
          {showReactionMenu && (
            <div className="absolute bottom-full left-0 mb-2 bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 rounded-full px-3 py-1.5 flex items-center gap-2 z-30 animate-in fade-in slide-in-from-bottom-2">
              {(Object.keys(REACTION_EMOJIS) as ReactionType[]).map((rKey) => (
                <button
                  key={rKey}
                  onClick={() => {
                    onReaction(post.id, rKey);
                    soundFx.playLike();
                    setShowReactionMenu(false);
                  }}
                  className="text-xl transform hover:scale-130 transition duration-150 p-1"
                  title={REACTION_EMOJIS[rKey].label}
                >
                  {REACTION_EMOJIS[rKey].emoji}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => {
              onReaction(post.id, post.userReaction ? post.userReaction : 'like');
              soundFx.playLike();
            }}
            className={`flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition ${
              post.userReaction
                ? `${REACTION_EMOJIS[post.userReaction].color} bg-slate-100 dark:bg-slate-800`
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>{post.userReaction ? REACTION_EMOJIS[post.userReaction].emoji : '👍'}</span>
            <span>{post.userReaction ? REACTION_EMOJIS[post.userReaction].label : 'Réagir'}</span>
          </button>
        </div>

        <button
          onClick={() => {
            onRepost(post.id);
            soundFx.playSend();
          }}
          className={`flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition ${
            post.isReposted
              ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Repeat2 className="w-4 h-4" />
          <span>Repost</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-3 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Commenter</span>
        </button>

        <button
          onClick={() => {
            onBookmark(post.id);
            soundFx.playNotification();
          }}
          className={`p-2 rounded-xl transition ${
            post.isBookmarked
              ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Enregistrer dans les favoris"
        >
          <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-amber-500' : ''}`} />
        </button>

        <button
          onClick={handleShare}
          className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition relative"
          title="Partager"
        >
          <Share2 className="w-4 h-4" />
          {copiedShare && (
            <span className="absolute bottom-full right-0 mb-1 text-[10px] bg-black text-white px-2 py-0.5 rounded whitespace-nowrap">
              Lien copié !
            </span>
          )}
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {commentModError && (
            <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
              <span>{commentModError}</span>
            </div>
          )}
          {post.comments.map((comment) => (
            <div key={comment.id} className="flex gap-2.5 text-xs sm:text-sm">
              <img
                src={comment.author.avatar}
                alt={comment.author.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
              />
              <div className="flex-1 bg-slate-100 dark:bg-slate-800 p-2.5 rounded-2xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {comment.author.name}
                  </span>
                  <span className="text-[10px] text-slate-400">{comment.createdAt}</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{comment.content}</p>
              </div>
            </div>
          ))}

          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 pt-1">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-7 h-7 rounded-full object-cover flex-shrink-0"
            />
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Écrivez un commentaire..."
              className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-xs sm:text-sm px-3.5 py-2 rounded-full border border-transparent focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!commentInput.trim()}
              className="p-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white rounded-full transition"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl max-w-sm w-full space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Signaler cette publication
              </h4>
              <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {reportSubmitted ? (
              <div className="text-center py-4 space-y-1 text-emerald-500 font-bold text-xs">
                ✓ Signalement envoyé à la modération. Merci !
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
                <label className="block text-slate-600 dark:text-slate-300 font-medium">Motif du signalement :</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold"
                >
                  <option value="Contenu inapproprié">Contenu inapproprié / Invectives</option>
                  <option value="Spam">Spam / Publicité intempestive</option>
                  <option value="Propos offensants">Discours de haine / Harcèlement</option>
                  <option value="Désinformation">Fausse information / Fake news académique</option>
                </select>
                <button
                  type="submit"
                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow transition"
                >
                  Envoyer le signalement
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const PostCard = React.memo(PostCardComponent);
export default PostCard;
