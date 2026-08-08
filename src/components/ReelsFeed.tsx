import React, { useState, useRef, useEffect, useMemo } from 'react';
import { getApiUrl } from '../config';
import { Reel, User } from '../types';
import {
  Heart,
  MessageSquare,
  Share2,
  Volume2,
  VolumeX,
  Music,
  CheckCircle2,
  Plus,
  Upload,
  X,
  Send,
  UserCheck,
  UserPlus,
  Play,
  Video,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Download,
  Disc,
  Headphones,
  Sliders,
  Copy,
  Radio,
  Check,
} from 'lucide-react';
import { soundFx } from '../utils/sound';

interface ReelsFeedProps {
  reels: Reel[];
  currentUser?: User;
  onAddReel?: (newReel: Reel) => void;
  onOpenChatWithUser?: (user: User) => void;
}

const SAMPLE_SHORT_VIDEOS = [
  {
    name: 'Atelier Robotique & Microcontrôleurs',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-circuit-board-with-glowing-lines-41566-large.mp4',
    poster: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Câblage Électrique Haute Précision',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-man-working-with-a-computer-keyboard-41535-large.mp4',
    poster: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Inauguration Nouvel Atelier Bukavu',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-3d-render-of-a-futuristic-city-41221-large.mp4',
    poster: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
  },
];

// Popular preset audio tracks for video shorts
const TIKTOK_TRENDING_SOUNDS = [
  { id: 's1', title: 'Afrobeat Energy Bukavu 2026', artist: 'Kevin Mugisho Suedois', category: 'Afrobeat', duration: '0:30', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 's2', title: 'Acoustic Guitar Sainte Anne', artist: 'Atelier Music Club', category: 'Acoustique', duration: '0:45', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 's3', title: 'Rumba Congolaise Instrumental', artist: 'Orchestre Kivu Tech', category: 'Traditionnel', duration: '0:35', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: 's4', title: 'Electro Robotique Bass Boosted', artist: 'DJ Bukavu Beats', category: 'Electro', duration: '0:28', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
  { id: 's5', title: 'Motivation & Success High Vibe', artist: 'Inspiration Kivu', category: 'Motivation', duration: '0:40', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
];

const EMOJI_LIST = ['🔥', '⚡', '💡', '🎓', '🛠️', '🚀', '❤️', '👏', '🤖', '📐', '🇨🇩', '💯'];

export const ReelsFeed: React.FC<ReelsFeedProps> = ({
  reels: initialReels,
  currentUser,
  onAddReel,
  onOpenChatWithUser,
}) => {
  const [localReels, setLocalReels] = useState<Reel[]>(initialReels);
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [pausedStates, setPausedStates] = useState<Record<string, boolean>>({});

  // Show active reels without ever leaving the list empty or filtering out newly created shorts
  const activeReels = useMemo(() => {
    if (!localReels || !Array.isArray(localReels) || localReels.length === 0) return [];
    const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const filtered = localReels.filter((reel) => {
      if (!reel) return false;
      if (!reel.createdAtTimestamp || reel.id.startsWith('reel_')) return true;
      return now - reel.createdAtTimestamp <= FIVE_DAYS_MS;
    });
    return filtered.length > 0 ? filtered : localReels;
  }, [localReels]);

  useEffect(() => {
    if (initialReels && initialReels.length > 0) {
      setLocalReels((prev) => {
        const prevMap = new Map(prev.map((r) => [r.id, r]));
        initialReels.forEach((r) => {
          if (!prevMap.has(r.id)) {
            prevMap.set(r.id, r);
          }
        });
        return Array.from(prevMap.values());
      });
      setLikeCounts((prev) => ({
        ...initialReels.reduce((acc, r) => ({ ...acc, [r.id]: r.likesCount }), {}),
        ...prev,
      }));
    }
  }, [initialReels]);
  const [mutedStates, setMutedStates] = useState<Record<string, boolean>>({});
  const [likedReels, setLikedReels] = useState<Record<string, boolean>>({ r1: true });
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>(
    initialReels.reduce((acc, r) => ({ ...acc, [r.id]: r.likesCount }), {})
  );
  const [followedUsers, setFollowedUsers] = useState<Record<string, boolean>>({});

  // Modals & Drawers state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCommentsDrawer, setShowCommentsDrawer] = useState(false);
  const [showCreatorProfile, setShowCreatorProfile] = useState<User | null>(null);
  const [selectedAudioTrackDetail, setSelectedAudioTrackDetail] = useState<{ title: string; artist: string; audioUrl?: string } | null>(null);

  // Audio Player for custom audio overlays
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingAudioPreview, setIsPlayingAudioPreview] = useState(false);

  // Scroll Container Ref for continuous TikTok-style snap scrolling
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  // Comments state per reel
  const [reelComments, setReelComments] = useState<Record<string, { id: string; author: string; text: string; time: string }[]>>({
    r1: [
      { id: '1', author: 'Ir. Gloire', text: 'Superbe réalisation technique ! 👏', time: 'Il y a 5m' },
      { id: '2', author: 'Prince Bukavu', text: 'Projet inspirant pour notre promotion ! ⚡', time: 'Il y a 2m' },
    ],
  });
  const [commentInput, setCommentInput] = useState('');

  // Create Short Form state
  const [caption, setCaption] = useState('');
  const [audioName, setAudioName] = useState('Son original - Atelier Sainte Anne');
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioFileName, setCustomAudioFileName] = useState<string | null>(null);
  const [videoUrlInput, setVideoUrlInput] = useState(SAMPLE_SHORT_VIDEOS[0].url);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sharedNotice, setSharedNotice] = useState<string | null>(null);

  const currentReel =
    (activeReels && activeReels[activeReelIndex]) ||
    activeReels[0] ||
    localReels[0] ||
    null;

  // Continuous Vertical Scroll Detection (IntersectionObserver)
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const indexAttr = entry.target.getAttribute('data-index');
            if (indexAttr !== null) {
              const idx = parseInt(indexAttr, 10);
              setActiveReelIndex(idx);
            }
          }
        });
      },
      {
        root: container,
        threshold: 0.6,
      }
    );

    const items = container.querySelectorAll('.reel-snap-item');
    items.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
    };
  }, [activeReels.length]);

  // Handle Play / Pause based on active index (TikTok style restart ONLY when scrolling to a new reel)
  const previousActiveIndexRef = useRef<number>(-1);

  useEffect(() => {
    const isNewReel = previousActiveIndexRef.current !== activeReelIndex;
    previousActiveIndexRef.current = activeReelIndex;

    Object.keys(videoRefs.current).forEach((reelId) => {
      const vid = videoRefs.current[reelId];
      if (!vid) return;

      const reelIdx = activeReels.findIndex((r) => r.id === reelId);
      if (reelIdx === activeReelIndex) {
        if (isNewReel) {
          vid.currentTime = 0;
          vid.play().catch(() => {});
        } else if (vid.paused && !pausedStates[reelId]) {
          vid.play().catch(() => {});
        }
        setPausedStates((prev) => ({ ...prev, [reelId]: false }));
      } else {
        vid.pause();
      }
    });
  }, [activeReelIndex, activeReels]);

  // Toggle video play / pause on click/tap
  const togglePlayPause = (reelId: string) => {
    const vid = videoRefs.current[reelId];
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPausedStates((prev) => ({ ...prev, [reelId]: false }));
    } else {
      vid.pause();
      setPausedStates((prev) => ({ ...prev, [reelId]: true }));
    }
  };

  const toggleLike = (reelId: string) => {
    const isCurrentlyLiked = likedReels[reelId];
    setLikedReels((prev) => ({ ...prev, [reelId]: !isCurrentlyLiked }));
    setLikeCounts((prev) => ({
      ...prev,
      [reelId]: isCurrentlyLiked ? Math.max(0, (prev[reelId] || 0) - 1) : (prev[reelId] || 0) + 1,
    }));
    soundFx.playLike();

    fetch(getApiUrl(`/api/reels/${reelId}/like`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => {});
  };

  const toggleMute = (reelId: string) => {
    setMutedStates((prev) => ({ ...prev, [reelId]: !prev[reelId] }));
  };

  const toggleFollow = (userId: string) => {
    setFollowedUsers((prev) => ({ ...prev, [userId]: !prev[userId] }));
    soundFx.playNotification();
  };

  // Video file selection from device gallery
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Instant Blob URL for streaming playback without size limitations or base64 truncation
      const objectUrl = URL.createObjectURL(file);
      setFilePreviewUrl(objectUrl);
    }
  };

  // Audio MP3/WAV file selection from device gallery
  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setCustomAudioUrl(objectUrl);
      setCustomAudioFileName(file.name);
      setAudioName(file.name.replace(/\.[^/.]+$/, ''));
      soundFx.playNotification();
    }
  };

  // Publish Short
  const handlePublishShort = (e: React.FormEvent) => {
    e.preventDefault();
    const finalVideoUrl = filePreviewUrl || videoUrlInput || SAMPLE_SHORT_VIDEOS[0].url;

    // Guaranteed complete user structure with fallback
    const reelUser: User = {
      id: currentUser?.id || 'u_kevin',
      name: currentUser?.name || 'Kevin Mugisho',
      username: currentUser?.username || 'kevin_suedois',
      avatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      verified: currentUser?.verified ?? true,
      bio: currentUser?.bio || 'Fondateur & Créateur',
      followersCount: currentUser?.followersCount ?? 1280,
      followingCount: currentUser?.followingCount ?? 340,
      friendsCount: currentUser?.friendsCount ?? 150,
    };

    const newShort: Reel = {
      id: `reel_${Date.now()}`,
      user: reelUser,
      videoUrl: finalVideoUrl,
      posterUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
      caption: caption.trim() || 'Nouveau Short publié sur l\'Atelier Sainte Anne ! 🚀',
      audioName: audioName.trim() || 'Son original - Atelier Sainte Anne',
      likesCount: 1,
      commentsCount: 0,
      sharesCount: 0,
      createdAtTimestamp: Date.now(),
    };

    setLocalReels((prev) => [newShort, ...prev]);
    setLikeCounts((prev) => ({ ...prev, [newShort.id]: 1 }));
    
    if (onAddReel) {
      try {
        onAddReel(newShort);
      } catch (err) {
        console.warn('Error in onAddReel callback:', err);
      }
    }

    // Reset Form
    setCaption('');
    setSelectedFile(null);
    setFilePreviewUrl(null);
    setCustomAudioUrl(null);
    setCustomAudioFileName(null);
    setShowCreateModal(false);
    setActiveReelIndex(0);

    // Scroll back to top automatically
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    soundFx.playSend();
  };

  // Add comment to short
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !currentReel) return;

    const newC = {
      id: Date.now().toString(),
      author: currentUser ? currentUser.name : 'Moi',
      text: commentInput.trim(),
      time: 'À l\'instant',
    };

    setReelComments((prev) => ({
      ...prev,
      [currentReel.id]: [...(prev[currentReel.id] || []), newC],
    }));

    // Increment count
    setLocalReels((prev) =>
      prev.map((r) => (r.id === currentReel.id ? { ...r, commentsCount: r.commentsCount + 1 } : r))
    );

    setCommentInput('');
    soundFx.playSend();
  };

  // Social Sharing
  const handleShareToPlatform = (platform: string) => {
    const shareText = `Regarde ce Short sur l'Atelier Sainte Anne : "${currentReel?.caption}"`;
    const shareUrl = window.location.href;

    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank');
    } else if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
    } else if (platform === 'instagram') {
      setSharedNotice('Lien copié ! Vous pouvez le coller dans votre story Instagram 📸');
      navigator.clipboard?.writeText(shareUrl);
    } else if (platform === 'tiktok') {
      setSharedNotice('Lien copié pour TikTok 🎵 !');
      navigator.clipboard?.writeText(shareUrl);
    } else if (platform === 'copy') {
      navigator.clipboard?.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } else if (platform === 'direct') {
      if (onOpenChatWithUser && currentReel?.user) {
        onOpenChatWithUser(currentReel.user);
        setShowShareModal(false);
      }
    }
    soundFx.playNotification();
  };

  // Scroll smooth manually up or down
  const scrollToNextReel = (direction: 'up' | 'down') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const itemHeight = container.clientHeight;
    if (direction === 'down') {
      container.scrollBy({ top: itemHeight, behavior: 'smooth' });
    } else {
      container.scrollBy({ top: -itemHeight, behavior: 'smooth' });
    }
  };

  // Export / Reuse Audio Track
  const handleUseAudioForMyShort = (trackTitle: string) => {
    setAudioName(trackTitle);
    setSelectedAudioTrackDetail(null);
    setShowCreateModal(true);
  };

  const creatorReels = currentReel
    ? localReels.filter(
        (r) => r.user.id === currentReel.user.id || r.user.username === currentReel.user.username
      )
    : [];

  return (
    <div className="w-full max-w-md mx-auto py-1">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between mb-2 px-2">
        <div className="flex items-center gap-2">
          <span className="font-black text-slate-900 dark:text-slate-100 text-lg tracking-tight">
            Shorts TikTok
          </span>
          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 text-white shadow-sm flex items-center gap-1">
            <Sparkles className="w-3 h-3 animate-pulse" />
            Défilé Continu
          </span>
        </div>

        {/* Create Short Button */}
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5 transition transform hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          <span>Créer Short</span>
        </button>
      </div>

      {/* CONTINUOUS VERTICAL SNAP SCROLL FEED CONTAINER */}
      <div
        ref={scrollContainerRef}
        className="relative w-full h-[78vh] max-h-[660px] bg-slate-950 rounded-3xl overflow-y-scroll snap-y snap-mandatory scrollbar-none border border-slate-800 shadow-2xl touch-pan-y"
      >
        {activeReels.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400">
            <Video className="w-12 h-12 mb-3 text-purple-400 animate-bounce" />
            <p className="font-bold text-white text-base">Aucune vidéo disponible</p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Les vidéos expirées (plus de 5 jours) sont automatiquement retirées. Soyez le premier à publier un nouveau Short !
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-full font-bold text-xs shadow hover:bg-purple-500 transition"
            >
              Créer un Short
            </button>
          </div>
        ) : (
          activeReels.map((reel, index) => (
            <div
              key={reel.id}
              data-index={index}
              className="reel-snap-item relative w-full h-full snap-start snap-always flex-shrink-0 bg-black overflow-hidden flex flex-col justify-between"
            >
              {/* Video Element & Tap Play/Pause Click Handler */}
              <video
                ref={(el) => {
                  videoRefs.current[reel.id] = el;
                }}
                src={reel.videoUrl}
                poster={reel.posterUrl}
                loop
                muted={mutedStates[reel.id] !== false}
                playsInline
                preload="auto"
                onError={(e) => {
                  console.warn('Video load error for reel:', reel.id, reel.videoUrl);
                  const target = e.currentTarget;
                  // Only fallback if the src is completely broken or unavailable
                  if (target.src !== SAMPLE_SHORT_VIDEOS[0].url && !reel.videoUrl.startsWith('blob:')) {
                    target.src = SAMPLE_SHORT_VIDEOS[0].url;
                  }
                }}
                onClick={() => togglePlayPause(reel.id)}
                className="absolute inset-0 w-full h-full object-cover cursor-pointer"
              />

              {/* TikTok Pause/Play Icon Overlay */}
              {pausedStates[reel.id] && (
                <div
                  onClick={() => togglePlayPause(reel.id)}
                  className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer bg-black/30 backdrop-blur-[2px] transition-all"
                >
                  <div className="p-5 rounded-full bg-slate-900/80 border border-white/30 text-white shadow-2xl animate-in zoom-in-50 duration-200">
                    <Play className="w-12 h-12 fill-white ml-1 text-white" />
                  </div>
                </div>
              )}

            {/* Top Overlay Header */}
            <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-black/85 via-black/40 to-transparent p-4 flex items-start justify-between z-10">
              <button
                type="button"
                onClick={() => reel.user && setShowCreatorProfile(reel.user)}
                className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-white hover:bg-black/70 transition"
              >
                <img
                  src={reel.user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt={reel.user?.name || 'Utilisateur'}
                  className="w-6 h-6 rounded-full object-cover border border-white/40"
                />
                <span className="text-xs font-bold truncate max-w-[120px]">
                  @{reel.user?.username || 'utilisateur'}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleMute(reel.id)}
                  className="p-2 text-white bg-black/50 backdrop-blur-md rounded-full border border-white/20 hover:bg-black/70 transition shadow"
                  title={
                    mutedStates[reel.id] !== false ? 'Activer le son' : 'Couper le son'
                  }
                >
                  {mutedStates[reel.id] !== false ? (
                    <VolumeX className="w-5 h-5 text-red-400" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-emerald-400" />
                  )}
                </button>
              </div>
            </div>

            {/* Floating Right Action Bar */}
            <div className="absolute right-3 bottom-20 flex flex-col items-center gap-4 z-20">
              {/* Like */}
              <button
                type="button"
                onClick={() => toggleLike(reel.id)}
                className="flex flex-col items-center gap-1 group/btn"
              >
                <div
                  className={`p-3 rounded-full bg-black/50 backdrop-blur-md border border-white/20 transition transform group-hover/btn:scale-110 shadow-lg ${
                    likedReels[reel.id]
                      ? 'text-pink-500 bg-pink-500/20 border-pink-500/50'
                      : 'text-white'
                  }`}
                >
                  <Heart
                    className={`w-6 h-6 ${
                      likedReels[reel.id] ? 'fill-pink-500 text-pink-500' : ''
                    }`}
                  />
                </div>
                <span className="text-white text-xs font-black drop-shadow-md">
                  {(likeCounts[reel.id] || 0).toLocaleString()}
                </span>
              </button>

              {/* Comment */}
              <button
                type="button"
                onClick={() => {
                  setActiveReelIndex(index);
                  setShowCommentsDrawer(true);
                }}
                className="flex flex-col items-center gap-1 group/btn"
              >
                <div className="p-3 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white group-hover/btn:scale-110 transition shadow-lg">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <span className="text-white text-xs font-black drop-shadow-md">
                  {reel.commentsCount}
                </span>
              </button>

              {/* Share */}
              <button
                type="button"
                onClick={() => {
                  setActiveReelIndex(index);
                  setShowShareModal(true);
                }}
                className="flex flex-col items-center gap-1 group/btn"
              >
                <div className="p-3 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white group-hover/btn:scale-110 transition shadow-lg">
                  <Share2 className="w-6 h-6" />
                </div>
                <span className="text-white text-xs font-black drop-shadow-md">
                  {reel.sharesCount}
                </span>
              </button>

              {/* Creator Avatar */}
              <button
                type="button"
                onClick={() => reel.user && setShowCreatorProfile(reel.user)}
                className="relative mt-1"
              >
                <img
                  src={reel.user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt={reel.user?.name || 'Utilisateur'}
                  className="w-10 h-10 rounded-full object-cover border-2 border-purple-500 shadow-xl"
                />
              </button>

              {/* TikTok Spinning Vinyl Disc / Music Track */}
              <button
                type="button"
                onClick={() =>
                  setSelectedAudioTrackDetail({
                    title: reel.audioName,
                    artist: reel.user?.name || 'Utilisateur',
                  })
                }
                className="mt-1 relative p-1.5 bg-slate-900/80 rounded-full border border-purple-500/50 shadow-xl hover:scale-110 transition group/disc"
                title="Piste Audio - Cliquez pour réutiliser ou exporter"
              >
                <Disc className="w-7 h-7 text-purple-400 animate-spin" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-pink-500 rounded-full animate-ping" />
              </button>
            </div>

            {/* Bottom Caption, Follow & Audio Badge */}
            <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-black/95 via-black/60 to-transparent z-10 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div
                  onClick={() => reel.user && setShowCreatorProfile(reel.user)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <img
                    src={reel.user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt={reel.user?.name || 'Utilisateur'}
                    className="w-9 h-9 rounded-full object-cover border border-white/40"
                  />
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-white font-bold text-sm hover:underline">
                        {reel.user?.name || 'Utilisateur'}
                      </span>
                      {reel.user?.verified && (
                        <CheckCircle2 className="w-4 h-4 text-sky-400 fill-sky-400/20" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-300">
                      @{reel.user?.username || 'utilisateur'}
                    </span>
                  </div>
                </div>

                {/* Follow Button */}
                {reel.user?.id && (
                  <button
                    type="button"
                    onClick={() => toggleFollow(reel.user.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition flex items-center gap-1 shadow ${
                      followedUsers[reel.user.id]
                        ? 'bg-slate-800 text-slate-200 border border-slate-700'
                        : 'bg-purple-600 hover:bg-purple-500 text-white'
                    }`}
                  >
                    {followedUsers[reel.user.id] ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Suivi</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Suivre</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="text-white text-sm leading-relaxed font-medium line-clamp-2 max-w-[82%]">
                {reel.caption}
              </p>

              {/* Clickable Audio Track Badge */}
              <button
                type="button"
                onClick={() =>
                  setSelectedAudioTrackDetail({
                    title: reel.audioName,
                    artist: reel.user.name,
                  })
                }
                className="flex items-center gap-2 text-purple-300 hover:text-white text-xs font-mono bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full w-fit border border-purple-500/40 transition hover:bg-purple-950/60"
              >
                <Music className="w-3.5 h-3.5 animate-spin text-pink-400" />
                <span className="truncate max-w-[200px]">{reel.audioName}</span>
                <span className="text-[10px] text-pink-400 uppercase font-black ml-1">
                  🎵 Exporter
                </span>
              </button>
            </div>
          </div>
        ))
        )}
      </div>

      {/* Floating Scroll Nav Helper */}
      <div className="flex items-center justify-between mt-2 px-2">
        <button
          type="button"
          onClick={() => scrollToNextReel('up')}
          disabled={activeReelIndex === 0}
          className="px-3.5 py-1.5 bg-slate-200 dark:bg-slate-800 disabled:opacity-30 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
        >
          <ChevronUp className="w-4 h-4" />
          <span>Haut</span>
        </button>

        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
          <span>Défilé Tactile ↕️</span>
          <span className="text-purple-500 font-black">
            ({activeReelIndex + 1}/{localReels.length})
          </span>
        </div>

        <button
          type="button"
          onClick={() => scrollToNextReel('down')}
          disabled={activeReelIndex === localReels.length - 1}
          className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-30 text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow transition"
        >
          <span>Bas</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* CREATE SHORT MODAL WITH AUDIO IMPORT & MUSIC TRACK CATALOG */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 text-white shadow-lg">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Créer & Importer un Short</h3>
                <p className="text-xs text-slate-400">
                  Choisissez votre vidéo et importez un fond sonore audio
                </p>
              </div>
            </div>

            <form onSubmit={handlePublishShort} className="space-y-4">
              {/* 1. Video File Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1">
                  <Video className="w-4 h-4 text-purple-400" />
                  <span>1. Importer la vidéo (Galerie Android / iOS / PC)</span>
                </label>
                <div className="relative border-2 border-dashed border-purple-500/40 hover:border-purple-500 rounded-2xl p-4 text-center cursor-pointer bg-slate-950/50 transition">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <Upload className="w-7 h-7 text-purple-400 mx-auto mb-1 animate-bounce" />
                  <p className="text-xs font-bold text-slate-200">
                    {selectedFile
                      ? selectedFile.name
                      : 'Cliquez ou glissez une vidéo de votre appareil'}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    MP4, MOV, WEBM jusqu'à 100 Mo
                  </p>
                </div>
              </div>

              {/* Sample videos selector if no custom video */}
              {!selectedFile && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Ou utiliser une vidéo démo :
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {SAMPLE_SHORT_VIDEOS.map((vid, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setVideoUrlInput(vid.url)}
                        className={`p-2 rounded-xl border text-left text-[11px] font-medium transition ${
                          videoUrlInput === vid.url
                            ? 'border-purple-500 bg-purple-500/20 text-white'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 text-purple-400 mb-1" />
                        <span className="line-clamp-2">{vid.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. AUDIO IMPORT & MUSIC TRACK CATALOG (TIKTOK STYLE) */}
              <div className="p-3.5 bg-slate-950 rounded-2xl border border-purple-500/30 space-y-3">
                <label className="block text-xs font-bold text-purple-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Music className="w-4 h-4 text-pink-400 animate-spin" />
                    <span>2. Piste Sonore & Chanson Audio (style TikTok)</span>
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 border border-pink-500/30">
                    MP3 / WAV
                  </span>
                </label>

                {/* Option A: Direct Audio File Upload from device */}
                <div>
                  <label className="flex items-center justify-center gap-2 px-3 py-2 bg-purple-900/40 hover:bg-purple-900/60 text-purple-200 border border-purple-500/50 rounded-xl text-xs font-bold cursor-pointer transition">
                    <Headphones className="w-4 h-4 text-pink-400" />
                    <span>
                      {customAudioFileName
                        ? `🎵 Audio : ${customAudioFileName}`
                        : '📁 Importer une chanson MP3 / Audio depuis ma galerie'}
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Option B: Choose from Trending TikTok Sounds */}
                <div>
                  <span className="block text-[11px] font-bold text-slate-400 mb-1.5">
                    Ou choisir une musique tendance :
                  </span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {TIKTOK_TRENDING_SOUNDS.map((snd) => (
                      <div
                        key={snd.id}
                        onClick={() => {
                          setAudioName(`${snd.title} - ${snd.artist}`);
                          setCustomAudioUrl(snd.url);
                          setCustomAudioFileName(null);
                        }}
                        className={`p-2 rounded-xl border flex items-center justify-between text-xs cursor-pointer transition ${
                          audioName.includes(snd.title)
                            ? 'border-pink-500 bg-pink-500/20 text-white font-bold'
                            : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-850'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Disc className="w-4 h-4 text-purple-400 flex-shrink-0" />
                          <div className="truncate">
                            <span className="block truncate font-bold text-xs">
                              {snd.title}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {snd.artist} • {snd.category}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-pink-300 font-bold ml-2">
                          {snd.duration}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audio Title Manual Edit */}
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Nom affiché de la musique :
                  </label>
                  <input
                    type="text"
                    value={audioName}
                    onChange={(e) => setAudioName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                    placeholder="Nom du morceau..."
                  />
                </div>
              </div>

              {/* 3. Description & Emojis */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  3. Description / Légende
                </label>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Écrivez une description captivante pour votre Short..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:border-purple-500 focus:outline-none"
                  rows={2}
                  required
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {EMOJI_LIST.map((emo) => (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => setCaption((prev) => prev + ' ' + emo)}
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs transition"
                    >
                      {emo}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Publier le Short</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EXPORT / AUDIO TRACK DETAIL MODAL */}
      {selectedAudioTrackDetail && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-purple-500/40 rounded-3xl w-full max-w-sm p-6 text-white shadow-2xl relative text-center">
            <button
              type="button"
              onClick={() => setSelectedAudioTrackDetail(null)}
              className="absolute top-4 right-4 p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 mx-auto flex items-center justify-center shadow-2xl mb-3 animate-pulse">
              <Disc className="w-10 h-10 text-white animate-spin" />
            </div>

            <h3 className="font-bold text-base text-white">
              {selectedAudioTrackDetail.title}
            </h3>
            <p className="text-xs text-purple-300 mt-0.5">
              Par {selectedAudioTrackDetail.artist}
            </p>

            <div className="my-4 p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2">
              <p className="font-medium">
                Vous aimez ce son ? Vous pouvez le réutiliser directement pour votre propre Short ou exporter l'audio !
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  handleUseAudioForMyShort(selectedAudioTrackDetail.title)
                }
                className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition"
              >
                <Music className="w-4 h-4" />
                <span>Utiliser ce son pour mon Short</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Piste Audio TikTok : ${selectedAudioTrackDetail.title}`
                  );
                  alert('Lien de la piste audio copié !');
                  setSelectedAudioTrackDetail(null);
                }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition"
              >
                <Copy className="w-4 h-4" />
                <span>Copier le nom du morceau</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SHARE MODAL WITH SOCIAL MEDIA NETWORKS */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm p-6 text-white shadow-2xl relative">
            <button
              type="button"
              onClick={() => {
                setShowShareModal(false);
                setSharedNotice(null);
              }}
              className="absolute top-4 right-4 p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-base mb-1">Partager le Short</h3>
            <p className="text-xs text-slate-400 mb-4">
              Exportez vers vos réseaux sociaux préférés
            </p>

            {sharedNotice && (
              <div className="mb-3 p-2.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl font-bold">
                {sharedNotice}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 mb-4">
              <button
                type="button"
                onClick={() => handleShareToPlatform('whatsapp')}
                className="flex flex-col items-center justify-center p-3 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 rounded-2xl transition group"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold mb-1 shadow">
                  WA
                </div>
                <span className="text-[11px] font-bold text-emerald-300">
                  WhatsApp
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleShareToPlatform('facebook')}
                className="flex flex-col items-center justify-center p-3 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 rounded-2xl transition group"
              >
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold mb-1 shadow">
                  FB
                </div>
                <span className="text-[11px] font-bold text-blue-300">
                  Facebook
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleShareToPlatform('instagram')}
                className="flex flex-col items-center justify-center p-3 bg-pink-600/20 hover:bg-pink-600/30 border border-pink-500/40 rounded-2xl transition group"
              >
                <div className="w-10 h-10 rounded-full bg-pink-500 text-white flex items-center justify-center font-bold mb-1 shadow">
                  IG
                </div>
                <span className="text-[11px] font-bold text-pink-300">
                  Instagram
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleShareToPlatform('tiktok')}
                className="flex flex-col items-center justify-center p-3 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 rounded-2xl transition group"
              >
                <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold mb-1 shadow border border-purple-500/50">
                  TT
                </div>
                <span className="text-[11px] font-bold text-purple-300">
                  TikTok
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleShareToPlatform('copy')}
                className="flex flex-col items-center justify-center p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-2xl transition group"
              >
                <div className="w-10 h-10 rounded-full bg-slate-700 text-white flex items-center justify-center font-bold mb-1 shadow">
                  <Copy className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-slate-300">
                  {copiedLink ? 'Copié !' : 'Lien'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleShareToPlatform('direct')}
                className="flex flex-col items-center justify-center p-3 bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 rounded-2xl transition group"
              >
                <div className="w-10 h-10 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold mb-1 shadow">
                  <Send className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-sky-300">
                  Message DM
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMMENTS DRAWER MODAL */}
      {showCommentsDrawer && currentReel && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md p-5 text-white shadow-2xl relative max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-purple-400" />
                <span>
                  Commentaires ({reelComments[currentReel.id]?.length || 0})
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setShowCommentsDrawer(false)}
                className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-3">
              {(reelComments[currentReel.id] || []).length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Soyez le premier à commenter ce Short !
                </p>
              ) : (
                (reelComments[currentReel.id] || []).map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 bg-slate-950 rounded-2xl border border-slate-800 text-xs"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-purple-300">
                        {c.author}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {c.time}
                      </span>
                    </div>
                    <p className="text-slate-200">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddComment}
              className="flex items-center gap-2 pt-2 border-t border-slate-800"
            >
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Ajouter un commentaire..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-full px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-full transition shadow"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATOR PROFILE DRAWER */}
      {showCreatorProfile && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm p-6 text-white shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowCreatorProfile(null)}
              className="absolute top-4 right-4 p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center mb-4">
              <img
                src={showCreatorProfile.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={showCreatorProfile.name || 'Créateur'}
                className="w-20 h-20 rounded-full object-cover border-4 border-purple-500 shadow-xl mb-2"
              />
              <div className="flex items-center gap-1">
                <h3 className="font-bold text-base">
                  {showCreatorProfile.name || 'Créateur'}
                </h3>
                {showCreatorProfile.verified && (
                  <CheckCircle2 className="w-4 h-4 text-sky-400 fill-sky-400/20" />
                )}
              </div>
              <span className="text-xs text-slate-400 mb-3">
                @{showCreatorProfile.username || 'createur'}
              </span>

              <div className="flex items-center gap-6 py-2 px-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs mb-3">
                <div>
                  <span className="font-black text-white block text-sm">
                    {creatorReels.length}
                  </span>
                  <span className="text-slate-400 text-[10px]">Shorts</span>
                </div>
                <div>
                  <span className="font-black text-white block text-sm">
                    {showCreatorProfile.followersCount || 1280}
                  </span>
                  <span className="text-slate-400 text-[10px]">Abonnés</span>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full">
                <button
                  type="button"
                  onClick={() => toggleFollow(showCreatorProfile.id)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 shadow ${
                    followedUsers[showCreatorProfile.id]
                      ? 'bg-slate-800 text-slate-200 border border-slate-700'
                      : 'bg-purple-600 hover:bg-purple-500 text-white'
                  }`}
                >
                  {followedUsers[showCreatorProfile.id] ? (
                    <>
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      <span>Suivi ✓</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Suivre</span>
                    </>
                  )}
                </button>

                {onOpenChatWithUser && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChatWithUser(showCreatorProfile);
                      setShowCreatorProfile(null);
                    }}
                    className="p-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl transition shadow"
                    title="Envoyer un message privé"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <h4 className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
              Vidéos de {showCreatorProfile.name}
            </h4>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
              {creatorReels.map((r) => (
                <div
                  key={r.id}
                  onClick={() => {
                    const idx = localReels.findIndex(
                      (item) => item.id === r.id
                    );
                    setActiveReelIndex(idx);
                    setShowCreatorProfile(null);
                  }}
                  className="relative h-24 rounded-xl overflow-hidden bg-black cursor-pointer group border border-slate-800"
                >
                  <img
                    src={r.posterUrl}
                    alt="reel"
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Play className="w-6 h-6 text-white" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
