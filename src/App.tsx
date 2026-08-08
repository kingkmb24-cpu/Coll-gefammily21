import React, { useState, useEffect, useMemo } from 'react';
import {
  currentUser as initialUser,
  sampleUsers,
  sampleStories,
  samplePosts,
  sampleReels,
  sampleGroups,
  sampleMarketplace,
  sampleTrends,
  sampleConversations,
  sampleNotifications,
} from './data/mockData';
import {
  Post,
  Story,
  Reel,
  Group,
  MarketplaceItem,
  ReactionType,
  User,
  ChatConversation,
  Message,
  VerificationRequest,
  NotificationItem,
} from './types';
import { Header } from './components/Header';
import { SidebarLeft } from './components/SidebarLeft';
import { SidebarRight } from './components/SidebarRight';
import { StoryBar } from './components/StoryBar';
import { PostCard } from './components/PostCard';
import { CreatePostModal } from './components/CreatePostModal';
import { ReelsFeed } from './components/ReelsFeed';
import { GroupsView } from './components/GroupsView';
import { MarketplaceView } from './components/MarketplaceView';
import { DirectMessages } from './components/DirectMessages';
import { ProfileView } from './components/ProfileView';
import { SavedPostsView } from './components/SavedPostsView';
import { DevoirsView } from './components/DevoirsView';
import { StudyToolsView } from './components/StudyToolsView';
import { AiAssistantView } from './components/AiAssistantView';
import { DirectoryView } from './components/DirectoryView';
import { SchoolInfoView } from './components/SchoolInfoView';
import { AuthModal } from './components/AuthModal';
import { CertificationModal } from './components/CertificationModal';
import { OwnerAdminModal } from './components/OwnerAdminModal';
import { ImageLightboxModal } from './components/ImageLightboxModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { MobileAppStoreModal } from './components/MobileAppStoreModal';
import { getApiUrl } from './config';
import { ArrowUp, Undo2, Trash2, GraduationCap, Globe } from 'lucide-react';
import { soundFx } from './utils/sound';
import { sendWebPushNotification } from './utils/notifications';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('sa_currentUser');
    return saved ? JSON.parse(saved) : initialUser;
  });
  const [allUsersList, setAllUsersList] = useState<User[]>(() => {
    const saved = localStorage.getItem('sa_allUsers');
    return saved ? JSON.parse(saved) : [initialUser, ...Object.values(sampleUsers)];
  });
  const [selectedUserProfile, setSelectedUserProfile] = useState<User | null>(null);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem('sa_posts');
    return saved ? JSON.parse(saved) : samplePosts;
  });
  const [stories, setStories] = useState<Story[]>(sampleStories);
  const [reels, setReels] = useState<Reel[]>(() => {
    const saved = localStorage.getItem('sa_reels');
    return saved ? JSON.parse(saved) : sampleReels;
  });
  const [groups, setGroups] = useState<Group[]>(sampleGroups);
  const [marketplaceItems, setMarketplaceItems] = useState<MarketplaceItem[]>(() => {
    const saved = localStorage.getItem('sa_marketplace');
    return saved ? JSON.parse(saved) : sampleMarketplace;
  });
  const [conversations, setConversations] = useState<ChatConversation[]>(() => {
    const saved = localStorage.getItem('sa_conversations');
    return saved ? JSON.parse(saved) : sampleConversations;
  });
  const [notifications, setNotifications] = useState(sampleNotifications);
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>([]);

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  const handleAddTestNotification = () => {
    const newNotif: NotificationItem = {
      id: `notif_test_${Date.now()}`,
      user: {
        id: 'u_test_user',
        name: 'Élève CTSA Bukavu',
        username: 'eleve_bukavu',
        phoneNumber: '0848000000',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
        followersCount: 15,
        followingCount: 10,
        friendsCount: 5,
      },
      type: 'comment',
      text: 'a réagi en direct : "Excellente mise à jour de la plateforme school anne13 !" 🔥',
      createdAt: 'À l’instant',
      read: false,
    };

    setNotifications((prev) => [newNotif, ...prev]);
    soundFx.playNotification();
    sendWebPushNotification({
      title: 'school anne13 - Nouvelle alerte ! 🔔',
      body: `${newNotif.user.name} ${newNotif.text}`,
      icon: newNotif.user.avatar,
      url: '/',
    });
  };

  // Accent Color Theme state
  const [activeAccentColor, setActiveAccentColor] = useState<string>(() => {
    return localStorage.getItem('sa_accent_color') || 'sky';
  });

  const handleSelectAccentColor = (color: string) => {
    setActiveAccentColor(color);
    localStorage.setItem('sa_accent_color', color);
  };

  // Temporary Trash / Undo state
  const [deletedPostToast, setDeletedPostToast] = useState<{ post: Post; timeoutId: any } | null>(null);

  // Global Search Modal State
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

  // Mobile Store & Capacitor Modal State
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);

  // Scroll To Top state
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Synchronize state with backend server persistently with exponential backoff & silent recovery
  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let isMounted = true;
    let retryCount = 0;
    const baseDelayMs = 5000;
    const maxDelayMs = 60000;

    const syncWithServer = async () => {
      try {
        const res = await fetch(getApiUrl('/api/sync')).catch(() => null);
        if (!res || !res.ok) {
          retryCount++;
          const backoffDelay = Math.min(baseDelayMs * Math.pow(2, retryCount - 1), maxDelayMs);
          if (isMounted) {
            timerId = setTimeout(syncWithServer, backoffDelay);
          }
          return;
        }

        const json = await res.json().catch(() => null);
        if (json && json.success && json.data) {
          if (json.data.posts && Array.isArray(json.data.posts)) setPosts(json.data.posts);
          if (json.data.reels && Array.isArray(json.data.reels)) {
            setReels((prev) => {
              const prevMap = new Map(prev.map((r) => [r.id, r]));
              json.data.reels.forEach((serverReel: Reel) => {
                if (!prevMap.has(serverReel.id)) {
                  prevMap.set(serverReel.id, serverReel);
                }
              });
              return Array.from(prevMap.values());
            });
          }
          if (json.data.stories && Array.isArray(json.data.stories)) setStories(json.data.stories);
          if (json.data.groups && Array.isArray(json.data.groups)) setGroups(json.data.groups);
          if (json.data.marketplace && Array.isArray(json.data.marketplace)) setMarketplaceItems(json.data.marketplace);
          if (json.data.conversations && Array.isArray(json.data.conversations)) setConversations(json.data.conversations);
          if (json.data.users && Array.isArray(json.data.users)) setAllUsersList(json.data.users);
        }

        retryCount = 0;
        if (isMounted) {
          timerId = setTimeout(syncWithServer, baseDelayMs);
        }
      } catch {
        retryCount++;
        const backoffDelay = Math.min(baseDelayMs * Math.pow(2, retryCount - 1), maxDelayMs);
        if (isMounted) {
          timerId = setTimeout(syncWithServer, backoffDelay);
        }
      }
    };

    syncWithServer();

    return () => {
      isMounted = false;
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Safe LocalStorage helper to prevent QuotaExceededError white screen crashes
  const safeSaveToLocalStorage = (key: string, value: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`[LocalStorage] Quota exceeded for key "${key}", applying fallback storage compression.`, err);
      try {
        if (Array.isArray(value)) {
          // Clean heavy base64 data URLs to prevent quota crash
          const cleaned = value.map((item) => {
            if (item && typeof item === 'object') {
              const copy = { ...item };
              if (typeof copy.videoUrl === 'string' && copy.videoUrl.startsWith('data:')) {
                copy.videoUrl = 'https://assets.mixkit.co/videos/preview/mixkit-circuit-board-with-glowing-lines-41566-large.mp4';
              }
              if (typeof copy.mediaUrl === 'string' && copy.mediaUrl.startsWith('data:')) {
                copy.mediaUrl = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80';
              }
              if (Array.isArray(copy.mediaUrl)) {
                copy.mediaUrl = copy.mediaUrl.map((url: string) =>
                  typeof url === 'string' && url.startsWith('data:') && url.length > 50000
                    ? 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80'
                    : url
                );
              }
              return copy;
            }
            return item;
          });
          localStorage.setItem(key, JSON.stringify(cleaned.slice(0, 30)));
        }
      } catch (fallbackErr) {
        console.warn(`[LocalStorage] Fallback save failed for "${key}"`, fallbackErr);
      }
    }
  };

  // Sync state changes to LocalStorage safely
  useEffect(() => {
    safeSaveToLocalStorage('sa_currentUser', currentUser);
  }, [currentUser]);

  useEffect(() => {
    safeSaveToLocalStorage('sa_allUsers', allUsersList);
  }, [allUsersList]);

  useEffect(() => {
    safeSaveToLocalStorage('sa_posts', posts);
  }, [posts]);

  useEffect(() => {
    safeSaveToLocalStorage('sa_reels', reels);
  }, [reels]);

  useEffect(() => {
    safeSaveToLocalStorage('sa_marketplace', marketplaceItems);
  }, [marketplaceItems]);

  useEffect(() => {
    safeSaveToLocalStorage('sa_conversations', conversations);
  }, [conversations]);

  // Auth Session State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('sa_isLoggedIn') === 'true';
  });

  // Filters & Views
  const [activeFeedFilter, setActiveFeedFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Drawers
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [showMessenger, setShowMessenger] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(() => {
    return localStorage.getItem('sa_isLoggedIn') !== 'true';
  });
  const [isCertificationModalOpen, setIsCertificationModalOpen] = useState(false);
  const [isOwnerAdminModalOpen, setIsOwnerAdminModalOpen] = useState(false);
  const [activeChatPartner, setActiveChatPartner] = useState<User | null>(null);
  const [initialCallType, setInitialCallType] = useState<'audio' | 'video' | null>(null);

  // User Administration Handlers
  const handleToggleBlockUser = (userId: string) => {
    setAllUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u))
    );
  };

  const handleToggleSuspendUser = (userId: string, reason?: string) => {
    setAllUsersList((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const isSus = !u.isSuspended;
          return {
            ...u,
            isSuspended: isSus,
            suspendedReason: isSus ? (reason || 'Inobservation des règles de CTSA Family (Contenu vulgaires/porno/droits d\'auteur/sécurité)') : undefined,
            suspendedAt: isSus ? new Date().toISOString() : undefined,
          };
        }
        return u;
      })
    );
  };

  const handleDeleteUser = (userId: string) => {
    setAllUsersList((prev) => prev.filter((u) => u.id !== userId));
    setPosts((prev) => prev.filter((p) => p.author.id !== userId));
  };

  const handleDeleteAllPosts = () => {
    setPosts([]);
    localStorage.removeItem('sa_posts');
  };

  const handleClearAllBookmarks = () => {
    setPosts((prev) => prev.map((p) => ({ ...p, isBookmarked: false })));
  };

  const handleDeleteAllUsers = () => {
    setAllUsersList([initialUser]);
    localStorage.setItem('sa_allUsers', JSON.stringify([initialUser]));
  };

  const handlePurgeEverything = () => {
    setPosts([]);
    setConversations([]);
    setAllUsersList([initialUser]);
    localStorage.removeItem('sa_posts');
    localStorage.removeItem('sa_conversations');
    localStorage.removeItem('sa_allUsers');
    localStorage.removeItem('sa_marketplace');
    localStorage.removeItem('sa_reels');
  };

  const handleUpdateCurrentUser = (updatedFields: Partial<User>) => {
    setCurrentUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      setAllUsersList((users) => users.map((u) => (u.id === updated.id ? updated : u)));
      setPosts((posts) =>
        posts.map((p) => (p.author.id === updated.id ? { ...p, author: updated } : p))
      );
      return updated;
    });
  };

  const handleImpersonateUser = (user: User) => {
    setCurrentUser(user);
    setSelectedUserProfile(null);
  };

  const handleToggleVerifyUser = (userId: string) => {
    setAllUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, verified: !u.verified } : u))
    );
    if (currentUser.id === userId) {
      setCurrentUser((prev) => ({ ...prev, verified: !prev.verified }));
    }
  };

  const handleCertifyUser = (userId: string) => {
    setAllUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, verified: true } : u))
    );
    if (currentUser.id === userId) {
      setCurrentUser((prev) => ({ ...prev, verified: true }));
    }
  };

  const handleSelectUser = (user: User) => {
    if (!user) return;
    const fullUser = allUsersList.find((usr) => usr.id === user.id) || user;
    setSelectedUserProfile({
      followersCount: 120,
      followingCount: 85,
      friendsCount: 42,
      verified: false,
      ...fullUser,
    });
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('sa_isLoggedIn');
    setSelectedUserProfile(null);
    setActiveFeedFilter('all');
    setIsAuthModalOpen(true);
  };

  const handleSubmitVerificationRequest = (data: { nom: string; postNom: string; phoneNumber: string; passwordConfirm: string }) => {
    const newReq: VerificationRequest = {
      id: `vr_${Date.now()}`,
      user: currentUser,
      nom: data.nom,
      postNom: data.postNom,
      phoneNumber: data.phoneNumber,
      paymentNumber: '0859116224',
      timestamp: "À l'instant",
      status: 'pending',
    };
    setVerificationRequests([newReq, ...verificationRequests]);
    setCurrentUser({ ...currentUser, verificationRequested: true });
  };

  const handleApproveVerification = (requestId: string, userId: string) => {
    setVerificationRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'approved' } : r))
    );
    handleCertifyUser(userId);
  };

  const handleRejectVerification = (requestId: string) => {
    setVerificationRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
    );
  };

  // Dark Mode Theme
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handlers for Posts
  const handleReaction = (postId: string, reaction: ReactionType) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;

        const currentReaction = post.userReaction;
        const newReactions = { ...post.reactions };

        if (currentReaction === reaction) {
          // Toggle off
          newReactions[reaction] = Math.max(0, newReactions[reaction] - 1);
          return { ...post, userReaction: undefined, reactions: newReactions };
        } else {
          // Remove old reaction if existed
          if (currentReaction) {
            newReactions[currentReaction] = Math.max(0, newReactions[currentReaction] - 1);
          }
          // Add new reaction
          newReactions[reaction] = (newReactions[reaction] || 0) + 1;
          return { ...post, userReaction: reaction, reactions: newReactions };
        }
      })
    );
  };

  const handleRepost = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;
        const isReposted = !post.isReposted;
        return {
          ...post,
          isReposted,
          repostsCount: isReposted ? post.repostsCount + 1 : Math.max(0, post.repostsCount - 1),
        };
      })
    );
  };

  const handleBookmark = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;
        return { ...post, isBookmarked: !post.isBookmarked };
      })
    );
  };

  const handlePinPost = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;
        return { ...post, pinned: !post.pinned };
      })
    );
  };

  const handleEditPost = (postId: string, newContent: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;
        return { ...post, content: newContent };
      })
    );
  };

  const handleDeletePostWithUndo = (postId: string) => {
    const postToDelete = posts.find((p) => p.id === postId);
    if (!postToDelete) return;

    soundFx.playTrash();
    setPosts((prev) => prev.filter((p) => p.id !== postId));

    // Clear existing timer if any
    if (deletedPostToast?.timeoutId) {
      clearTimeout(deletedPostToast.timeoutId);
    }

    const timeoutId = setTimeout(() => {
      setDeletedPostToast(null);
    }, 5000);

    setDeletedPostToast({ post: postToDelete, timeoutId });
  };

  const handleUndoDeletePost = () => {
    if (!deletedPostToast) return;
    clearTimeout(deletedPostToast.timeoutId);
    setPosts((prev) => [deletedPostToast.post, ...prev]);
    setDeletedPostToast(null);
    soundFx.playNotification();
  };

  const handleVotePoll = (postId: string, optionId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId || !post.poll) return post;
        if (post.poll.userVotedOptionId === optionId) return post;

        const previousOptionId = post.poll.userVotedOptionId;
        const updatedOptions = post.poll.options.map((opt) => {
          if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
          if (opt.id === previousOptionId) return { ...opt, votes: Math.max(0, opt.votes - 1) };
          return opt;
        });

        const newTotalVotes = previousOptionId ? post.poll.totalVotes : post.poll.totalVotes + 1;

        return {
          ...post,
          poll: {
            ...post.poll,
            options: updatedOptions,
            totalVotes: newTotalVotes,
            userVotedOptionId: optionId,
          },
        };
      })
    );
  };

  const handleAddComment = (postId: string, text: string) => {
    const newComment = {
      id: `c_${Date.now()}`,
      author: currentUser,
      content: text,
      createdAt: "À l'instant",
      likes: 0,
    };

    const targetPost = posts.find((p) => p.id === postId);

    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          commentsCount: post.commentsCount + 1,
          comments: [...post.comments, newComment],
        };
      })
    );

    // Trigger push notification if user was mentioned or on comment
    if (text.includes('@')) {
      const notifItem: NotificationItem = {
        id: `notif_m_${Date.now()}`,
        user: currentUser,
        type: 'comment',
        text: `vous a mentionné dans un commentaire : "${text}"`,
        createdAt: "À l'instant",
        read: false,
      };
      setNotifications((prev) => [notifItem, ...prev]);
      sendWebPushNotification({
        title: `Mention de ${currentUser.name}`,
        body: `Vous a mentionné : "${text}"`,
        icon: currentUser.avatar,
        url: '/',
      });
    } else if (targetPost && targetPost.author.id !== currentUser.id) {
      const notifItem: NotificationItem = {
        id: `notif_c_${Date.now()}`,
        user: currentUser,
        type: 'comment',
        text: `a commenté votre publication : "${text}"`,
        createdAt: "À l'instant",
        read: false,
      };
      setNotifications((prev) => [notifItem, ...prev]);
      sendWebPushNotification({
        title: `Nouveau commentaire de ${currentUser.name}`,
        body: text,
        icon: currentUser.avatar,
        url: '/',
      });
    }

    fetch(getApiUrl(`/api/posts/${postId}/comment`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment: newComment }),
    }).catch(() => {});
  };

  const handleSubmitNewPost = (newPostData: Partial<Post>) => {
    const fullPost: Post = {
      id: `p_${Date.now()}`,
      type: newPostData.type || 'microblog',
      author: currentUser,
      createdAt: "À l'instant",
      title: newPostData.title,
      subject: newPostData.subject,
      isDevoir: newPostData.isDevoir,
      dueDate: newPostData.dueDate,
      content: newPostData.content || '',
      mediaUrl: newPostData.mediaUrl,
      hashtags: newPostData.hashtags,
      poll: newPostData.poll,
      groupName: newPostData.groupName,
      reactions: { like: 1, love: 0, haha: 0, wow: 0, sad: 0, angry: 0 },
      userReaction: 'like',
      commentsCount: 0,
      repostsCount: 0,
      comments: [],
      viewsCount: 1,
    };

    setPosts([fullPost, ...posts]);
    soundFx.playSend();

    fetch(getApiUrl('/api/posts'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullPost),
    }).catch(() => {});
  };

  const handleAddReel = (newReel: Reel) => {
    setReels((prev) => [newReel, ...prev]);
    fetch(getApiUrl('/api/reels'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReel),
    }).catch(() => {});
  };

  const handleAddStory = (mediaUrl: string, caption: string) => {
    const newStoryItem: Story = {
      id: `s_${Date.now()}`,
      user: currentUser,
      mediaUrl,
      type: 'image',
      createdAt: "À l'instant",
      hasUnseen: false,
      caption,
    };
    setStories([newStoryItem, ...stories]);
    soundFx.playSend();

    fetch(getApiUrl('/api/stories'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStoryItem),
    }).catch(() => {});
  };

  const handleToggleJoinGroup = (groupId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              isJoined: !g.isJoined,
              membersCount: g.isJoined ? g.membersCount - 1 : g.membersCount + 1,
            }
          : g
      )
    );
  };

  const handleCreateGroup = (name: string, category: string, description: string, coverImage?: string) => {
    const newGroup: Group = {
      id: `g_${Date.now()}`,
      name,
      coverImage: coverImage || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
      category,
      membersCount: 1,
      description,
      isJoined: true,
      privacy: 'Public',
    };
    setGroups([newGroup, ...groups]);
    soundFx.playSend();

    fetch(getApiUrl('/api/groups'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newGroup),
    }).catch(() => {});
  };

  const handleAddMarketplaceItem = (item: MarketplaceItem) => {
    setMarketplaceItems([item, ...marketplaceItems]);
    soundFx.playSend();

    fetch(getApiUrl('/api/marketplace'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    }).catch(() => {});
  };

  const handleSendMessage = (
    partnerId: string,
    text: string,
    extra?: {
      mediaUrl?: string;
      audioUrl?: string;
      audioDuration?: number;
      type?: 'text' | 'image' | 'audio' | 'call_log';
      isViewOnce?: boolean;
    }
  ) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    soundFx.playSend();

    setConversations((prev) =>
      prev.map((c) => {
        if (c.partner.id !== partnerId) return c;
        const newMsg: Message = {
          id: `m_${Date.now()}`,
          senderId: currentUser.id,
          receiverId: partnerId,
          text,
          timestamp,
          mediaUrl: extra?.mediaUrl,
          audioUrl: extra?.audioUrl,
          audioDuration: extra?.audioDuration,
          type: extra?.type || (extra?.audioUrl ? 'audio' : extra?.mediaUrl ? 'image' : 'text'),
          isViewOnce: extra?.isViewOnce,
          isOpened: false,
        };

        fetch(getApiUrl('/api/messages'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ partnerId, message: newMsg }),
        }).catch(() => {});
        return {
          ...c,
          lastMessage: extra?.isViewOnce
            ? '👁️ Photo à vue unique'
            : extra?.type === 'image'
            ? '📷 Photo'
            : extra?.type === 'audio'
            ? '🎙️ Message vocal'
            : text,
          lastMessageTime: timestamp,
          messages: [...c.messages, newMsg],
        };
      })
    );

    // Find recipient partner
    const targetPartner = conversations.find((c) => c.partner.id === partnerId)?.partner || allUsersList.find((u) => u.id === partnerId);
    const isOwnerTarget = targetPartner?.isOwner || 
      targetPartner?.username === 'kev_mugisho' || 
      targetPartner?.username === 'kevin_mugisho' || 
      targetPartner?.id === 'u_owner' ||
      targetPartner?.name?.toLowerCase().includes('mugisho');

    // Auto-reply reserved exclusively for messages sent to the owner/propriétaire
    if (isOwnerTarget && !currentUser.isOwner) {
      setTimeout(() => {
        soundFx.playNotification();

        const partnerName = targetPartner?.name || 'Kevin Mugisho';
        const replyText = `Merci pour ton message ! Je te réponds dès que possible. 👍`;

        sendWebPushNotification({
          title: `💬 Message de ${partnerName}`,
          body: replyText,
          icon: targetPartner?.avatar || '/app-icon.jpg',
          url: '/messages',
        });

        if (targetPartner) {
          setNotifications((prev) => [
            {
              id: `notif_msg_${Date.now()}`,
              user: targetPartner,
              type: 'comment',
              text: `vous a envoyé un message : "${replyText}"`,
              createdAt: 'À l’instant',
              read: false,
            },
            ...prev,
          ]);
        }

        setConversations((prev) =>
          prev.map((c) => {
            if (c.partner.id !== partnerId) return c;
            const replyMsg: Message = {
              id: `m_reply_${Date.now()}`,
              senderId: partnerId,
              receiverId: currentUser.id,
              text: replyText,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            return {
              ...c,
              lastMessage: replyMsg.text,
              lastMessageTime: replyMsg.timestamp,
              messages: [...c.messages, replyMsg],
            };
          })
        );
      }, 1500);
    }
  };

  const handleOpenChatWithUser = (user: User, prefilledMsg?: string) => {
    setActiveChatPartner(user);
    setShowMessenger(true);

    const exists = conversations.some((c) => c.partner.id === user.id);
    if (!exists) {
      const newConv: ChatConversation = {
        id: `conv_${Date.now()}`,
        partner: user,
        lastMessage: prefilledMsg || 'Nouvelle conversation',
        lastMessageTime: "À l'instant",
        unreadCount: 0,
        messages: prefilledMsg
          ? [
              {
                id: `m_${Date.now()}`,
                senderId: currentUser.id,
                receiverId: user.id,
                text: prefilledMsg,
                timestamp: "À l'instant",
              },
            ]
          : [],
      };
      setConversations([newConv, ...conversations]);
    }
  };

  const handleStartCall = (user: User, type: 'audio' | 'video') => {
    setActiveChatPartner(user);
    setInitialCallType(type);
    setShowMessenger(true);

    const exists = conversations.some((c) => c.partner.id === user.id);
    if (!exists) {
      const newConv: ChatConversation = {
        id: `conv_${Date.now()}`,
        partner: user,
        lastMessage: type === 'video' ? '📹 Appel vidéo en cours...' : '📞 Appel audio en cours...',
        lastMessageTime: "À l'instant",
        unreadCount: 0,
        messages: [],
      };
      setConversations([newConv, ...conversations]);
    }
  };

  // Sorting & Filtering posts (Pinned first, then date)
  const filteredPosts = useMemo(() => {
    return (posts || [])
      .filter((post) => {
        if (!post) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchContent = post.content ? post.content.toLowerCase().includes(q) : false;
          const matchAuthor =
            (post.author?.name || '').toLowerCase().includes(q) ||
            (post.author?.username || '').toLowerCase().includes(q);
          const matchHashtags = post.hashtags?.some((h) => h.toLowerCase().includes(q));
          if (!matchContent && !matchAuthor && !matchHashtags) return false;
        }

        if (activeFeedFilter === 'my_class') {
          if (!currentUser?.className) return true;
          const userClass = currentUser.className.trim().toLowerCase();
          const authorClass = (post.author?.className || '').trim().toLowerCase();
          const postSubject = (post.subject || '').trim().toLowerCase();
          const isClassMatch =
            (authorClass && (authorClass === userClass || authorClass.includes(userClass) || userClass.includes(authorClass))) ||
            (postSubject && (postSubject.includes(userClass) || userClass.includes(postSubject))) ||
            post.author?.id === currentUser?.id;
          if (!isClassMatch) return false;
        }

        if (activeFeedFilter === 'microblog') return post.type === 'microblog' || !!post.poll;
        if (activeFeedFilter === 'media') return post.type === 'media';
        if (activeFeedFilter === 'bookmarks') return !!post.isBookmarked;

        return true;
      })
      .sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return 0;
      });
  }, [posts, searchQuery, activeFeedFilter]);

  const totalUnreadMessages = conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors selection:bg-sky-500 selection:text-white">
      {/* Account Suspended Overlay Banner if current logged-in user is suspended */}
      {currentUser.isSuspended && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 border-2 border-red-500/80 w-full max-w-lg p-6 rounded-3xl shadow-2xl relative text-center">
            <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold animate-bounce">
              🚨
            </div>
            <h2 className="text-xl font-black text-red-600 dark:text-red-400 mb-2">
              Votre compte a été suspendu
            </h2>
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-left text-xs space-y-2 mb-4 text-slate-800 dark:text-slate-200">
              <p className="font-semibold text-red-600 dark:text-red-300">
                Votre compte a été suspendu pour n'avoir pas respecté les règles de CTSA Family.
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                <strong>Motif :</strong> {currentUser.suspendedReason || "Inobservation des directives de la communauté (Contenus vulgaires/porno/droits d'auteur/sécurité)."}<br />
                {currentUser.suspendedAt && <span><strong>Date :</strong> {new Date(currentUser.suspendedAt).toLocaleDateString()}</span>}
              </p>
            </div>

            <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-2xl text-xs text-sky-800 dark:text-sky-300 mb-5 text-left">
              💡 <strong>Service d'Aide :</strong> Veuillez contacter directement le fondateur / service d'aide <strong>Kevin Mugisho Bakenga Suédois</strong> pour fournir vos explications et débloquer votre compte.
              <br />
              <strong>WhatsApp :</strong> 0848567132 (ou +243848567132)
              <br />
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold block mt-1">
                ⚠️ Note : Après 30 jours sans réponse, votre compte sera définitivement supprimé.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href="https://wa.me/243848567132?text=Bonjour%20Kevin%20Mugisho,%20mon%20compte%20CTSA%20Family%20a%20été%20suspendu.%20Voici%20mes%20explications%20:"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 px-4 rounded-full text-xs shadow transition flex items-center justify-center gap-2"
              >
                <span>Contacter le Service d'Aide (WhatsApp)</span>
              </a>
              <button
                onClick={handleLogout}
                className="px-4 py-3 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-full text-xs hover:bg-slate-300 transition"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
      {/* PWA Install Banner */}
      <PWAInstallBanner onOpenStoreModal={() => setIsStoreModalOpen(true)} />

      {/* Top Header */}
      <Header
        currentUser={currentUser}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeFeedFilter={activeFeedFilter}
        onSelectFeedFilter={(f) => {
          setActiveFeedFilter(f);
          setSelectedUserProfile(null);
        }}
        onOpenCreatePost={() => setShowCreatePostModal(true)}
        onToggleMessenger={() => setShowMessenger(!showMessenger)}
        unreadMessagesCount={totalUnreadMessages}
        notifications={notifications}
        onMarkAllNotificationsAsRead={handleMarkAllNotificationsAsRead}
        onMarkNotificationAsRead={handleMarkNotificationAsRead}
        onClearNotifications={handleClearNotifications}
        onAddTestNotification={handleAddTestNotification}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onNavigateProfile={() => {
          setActiveFeedFilter('profile');
          setSelectedUserProfile(null);
        }}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenGlobalSearch={() => setIsGlobalSearchOpen(true)}
        activeAccentColor={activeAccentColor}
        onSelectAccentColor={handleSelectAccentColor}
      />

      {/* Main Container */}
      <main className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-4 pb-24 lg:pb-6 flex gap-6 overflow-x-hidden">
        {/* Left Navigation Menu */}
        <SidebarLeft
          currentUser={currentUser}
          activeFeedFilter={activeFeedFilter}
          onSelectFeedFilter={(f) => {
            setActiveFeedFilter(f);
            setSelectedUserProfile(null);
            if (f !== 'messages') setShowMessenger(false);
          }}
          onToggleMessenger={() => setShowMessenger(!showMessenger)}
          unreadMessagesCount={totalUnreadMessages}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          onLogout={handleLogout}
        />

        {/* Center Main Feed Column */}
        <div className="flex-1 min-w-0">
          {/* Top Mode Filter Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-2 scrollbar-none lg:hidden">
            {[
              { id: 'all', label: 'Tout (Mix)' },
              { id: 'devoirs', label: 'Devoirs & Échéances' },
              { id: 'school_info', label: 'Infos École' },
              { id: 'study', label: 'Révision & Pomodoro' },
              { id: 'ai', label: 'Assistant IA' },
              { id: 'directory', label: 'Annuaire' },
              { id: 'microblog', label: "Fil d'Actualité" },
              { id: 'media', label: 'Photos & Galerie' },
              { id: 'reels', label: 'Vidéos Shorts' },
              { id: 'groups', label: 'Groupes & Clubs' },
              { id: 'marketplace', label: 'Marketplace' },
              { id: 'bookmarks', label: '🔖 Enregistrés' },
              { id: 'profile', label: 'Profil' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFeedFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-full whitespace-nowrap transition ${
                  activeFeedFilter === tab.id
                    ? 'bg-sky-500 text-white shadow'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* View Render Logic */}
          {selectedUserProfile ? (
            <div className="space-y-4">
              <button
                onClick={() => setSelectedUserProfile(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition flex items-center gap-2 border border-slate-200 dark:border-slate-700 shadow-sm"
              >
                <span>← Retour au fil d'actualité</span>
              </button>

              <ProfileView
                user={selectedUserProfile}
                userPosts={posts.filter((p) => p.author.id === selectedUserProfile.id)}
                joinedGroups={groups.filter((g) => g.isJoined)}
                bookmarkedPosts={posts.filter((p) => p.isBookmarked)}
                currentUser={currentUser}
                onReaction={handleReaction}
                onRepost={handleRepost}
                onBookmark={handleBookmark}
                onVotePoll={handleVotePoll}
                onAddComment={handleAddComment}
                onUpdateBio={(bio) => handleUpdateCurrentUser({ bio })}
                onUpdateUser={handleUpdateCurrentUser}
                onOpenCertificationModal={() => setIsCertificationModalOpen(true)}
                onOpenAdminModal={
                  currentUser.isOwner || currentUser.username === 'kevin_mugisho'
                    ? () => setIsOwnerAdminModalOpen(true)
                    : undefined
                }
                onOpenLightbox={(img) => setLightboxImageUrl(img)}
                onOpenChatWithUser={(u) => handleOpenChatWithUser(u)}
                onStartCall={(u, type) => handleStartCall(u, type)}
                isDarkMode={isDarkMode}
                onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
                onLogout={handleLogout}
              />
            </div>
          ) : activeFeedFilter === 'devoirs' ? (
            <DevoirsView
              posts={posts}
              currentUser={currentUser}
              onAddComment={handleAddComment}
            />
          ) : activeFeedFilter === 'school_info' ? (
            <SchoolInfoView currentUser={currentUser} />
          ) : activeFeedFilter === 'study' ? (
            <StudyToolsView currentUser={currentUser} />
          ) : activeFeedFilter === 'ai' ? (
            <AiAssistantView currentUser={currentUser} />
          ) : activeFeedFilter === 'directory' ? (
            <DirectoryView
              users={allUsersList}
              currentUser={currentUser}
              onOpenChatWithUser={(user) => handleOpenChatWithUser(user)}
              onStartCall={(user, type) => handleStartCall(user, type)}
              onDeleteAccount={handleDeleteUser}
              onToggleBlockUser={handleToggleBlockUser}
              onCertifyUser={handleCertifyUser}
              onSelectUser={handleSelectUser}
            />
          ) : activeFeedFilter === 'messages' ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm h-[calc(100dvh-120px)] sm:h-[650px] max-h-[850px] w-full">
              <DirectMessages
                conversations={conversations}
                currentUser={currentUser}
                activePartner={activeChatPartner}
                onSendMessage={handleSendMessage}
                initialCallType={initialCallType}
              />
            </div>
          ) : activeFeedFilter === 'reels' ? (
            <ReelsFeed
              reels={reels}
              currentUser={currentUser}
              onAddReel={handleAddReel}
              onOpenChatWithUser={(user) => handleOpenChatWithUser(user)}
            />
          ) : activeFeedFilter === 'groups' ? (
            <GroupsView
              groups={groups}
              currentUser={currentUser}
              onToggleJoin={handleToggleJoinGroup}
              onCreateGroup={handleCreateGroup}
              onOpenChatWithUser={(user) => handleOpenChatWithUser(user)}
            />
          ) : activeFeedFilter === 'marketplace' ? (
            <MarketplaceView
              items={marketplaceItems}
              currentUser={currentUser}
              onOpenChatWithSeller={(seller, msg) => handleOpenChatWithUser(seller, msg)}
              onAddItem={handleAddMarketplaceItem}
            />
          ) : activeFeedFilter === 'bookmarks' ? (
            <SavedPostsView
              posts={posts}
              currentUser={currentUser}
              onReaction={handleReaction}
              onRepost={handleRepost}
              onBookmark={handleBookmark}
              onVotePoll={handleVotePoll}
              onAddComment={handleAddComment}
              onDeletePost={handleDeletePostWithUndo}
              onPinPost={handlePinPost}
              onEditPost={handleEditPost}
              onSelectUser={handleSelectUser}
              onOpenLightbox={(img) => setLightboxImageUrl(img)}
              onGoToFeed={() => setActiveFeedFilter('all')}
              onClearAllBookmarks={handleClearAllBookmarks}
            />
          ) : activeFeedFilter === 'profile' ? (
            <ProfileView
              user={currentUser}
              userPosts={posts.filter((p) => p.author.id === currentUser.id)}
              joinedGroups={groups.filter((g) => g.isJoined)}
              bookmarkedPosts={posts.filter((p) => p.isBookmarked)}
              currentUser={currentUser}
              onReaction={handleReaction}
              onRepost={handleRepost}
              onBookmark={handleBookmark}
              onVotePoll={handleVotePoll}
              onAddComment={handleAddComment}
              onUpdateBio={(bio) => handleUpdateCurrentUser({ bio })}
              onUpdateUser={handleUpdateCurrentUser}
              onOpenCertificationModal={() => setIsCertificationModalOpen(true)}
              onOpenAdminModal={
                currentUser.isOwner || currentUser.username === 'kevin_mugisho'
                  ? () => setIsOwnerAdminModalOpen(true)
                  : undefined
              }
              onOpenLightbox={(img) => setLightboxImageUrl(img)}
              onOpenChatWithUser={(u) => handleOpenChatWithUser(u)}
              onStartCall={(u, type) => handleStartCall(u, type)}
              isDarkMode={isDarkMode}
              onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
              onLogout={handleLogout}
            />
          ) : (activeFeedFilter === 'developer' || activeFeedFilter === 'dev') && (currentUser.isOwner || currentUser.username === 'kevin_mugisho') ? (
            <OwnerAdminModal
              currentUser={currentUser}
              users={allUsersList}
              verificationRequests={verificationRequests}
              onClose={() => setActiveFeedFilter('all')}
              onApproveVerification={handleApproveVerification}
              onRejectVerification={handleRejectVerification}
              onDeleteUser={handleDeleteUser}
              onToggleBlockUser={handleToggleBlockUser}
              onToggleSuspendUser={handleToggleSuspendUser}
              onImpersonateUser={handleImpersonateUser}
              onToggleVerifyUser={handleToggleVerifyUser}
              isFullView={true}
            />
          ) : (
            <>
              {/* Sainte Anne Stories Bar */}
              <StoryBar
                stories={stories}
                currentUser={currentUser}
                onAddStory={handleAddStory}
              />

              {/* Class Feed Filter Switcher Bar */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 mb-4 shadow-sm flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveFeedFilter('my_class')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition whitespace-nowrap ${
                      activeFeedFilter === 'my_class'
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Ma Classe ({currentUser.className || 'Classe'})</span>
                  </button>

                  <button
                    onClick={() => setActiveFeedFilter('all')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition whitespace-nowrap ${
                      activeFeedFilter === 'all'
                        ? 'bg-sky-500 text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                    <span>Toute l'École</span>
                  </button>
                </div>

                <div className="text-[11px] font-bold text-slate-400 hidden sm:block pr-2">
                  {activeFeedFilter === 'my_class' ? (
                    <span className="text-emerald-500">🎓 Mode Classe Actif</span>
                  ) : (
                    <span>🌐 Mode Réseau Global</span>
                  )}
                </div>
              </div>

              {/* Quick Publisher Box */}
              <div
                onClick={() => setShowCreatePostModal(true)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 mb-4 shadow-sm hover:border-sky-300 dark:hover:border-sky-700 cursor-pointer transition"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div className="flex-1 bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-xs sm:text-sm px-4 py-2.5 rounded-full">
                    Quoi de neuf, {currentUser.name.split(' ')[0]} ? Partagez vos idées, photos ou sondages...
                  </div>
                </div>
              </div>

              {/* Posts Feed */}
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={currentUser}
                    onReaction={handleReaction}
                    onRepost={handleRepost}
                    onBookmark={handleBookmark}
                    onVotePoll={handleVotePoll}
                    onAddComment={handleAddComment}
                    onDeletePost={handleDeletePostWithUndo}
                    onPinPost={handlePinPost}
                    onEditPost={handleEditPost}
                    onSelectUser={handleSelectUser}
                    onOpenLightbox={(img) => setLightboxImageUrl(img)}
                  />
                ))
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
                  Aucune publication ne correspond à votre recherche.
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Sidebar */}
        <SidebarRight
          trends={sampleTrends}
          suggestedUsers={allUsersList}
          onlineFriends={allUsersList.filter((u) => u.id !== currentUser.id)}
          currentUser={currentUser}
          upcomingDevoirs={posts.filter((p) => p.isDevoir)}
          onSelectHashtag={(tag) => setSearchQuery(tag)}
          onOpenChatWithUser={(user) => handleOpenChatWithUser(user)}
        />
      </main>

      {/* Temporary Delete Undo Toast Notification (5 seconds) */}
      {deletedPostToast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white border border-slate-700 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-4 text-xs font-bold animate-in fade-in slide-in-from-bottom-5">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-red-400" />
            <span>Publication supprimée</span>
          </div>
          <button
            onClick={handleUndoDeletePost}
            className="px-3 py-1 bg-sky-500 hover:bg-sky-400 text-white rounded-xl flex items-center gap-1.5 transition"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Annuler (5s)</span>
          </button>
        </div>
      )}

      {/* Floating Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={handleScrollToTop}
          className="fixed bottom-20 right-6 z-40 p-3 bg-sky-500 hover:bg-sky-600 text-white rounded-full shadow-2xl transition transform hover:scale-110 flex items-center justify-center"
          title="Retourner en haut de page"
        >
          <ArrowUp className="w-5 h-5 font-black" />
        </button>
      )}

      {/* Global Search Command Palette Modal */}
      <GlobalSearchModal
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
        posts={posts}
        allUsers={allUsersList}
        groups={groups}
        marketplaceItems={marketplaceItems}
        onSelectUser={handleSelectUser}
        activeAccentColor={activeAccentColor}
        onSelectAccentColor={handleSelectAccentColor}
      />

      {/* Floating Messenger Modal / Overlay */}
      {showMessenger && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
          <DirectMessages
            conversations={conversations}
            currentUser={currentUser}
            activePartner={activeChatPartner}
            onSendMessage={handleSendMessage}
            initialCallType={initialCallType}
            onClose={() => {
              setShowMessenger(false);
              setInitialCallType(null);
            }}
          />
        </div>
      )}

      {/* Create Post Modal */}
      {showCreatePostModal && (
        <CreatePostModal
          currentUser={currentUser}
          groups={groups}
          onClose={() => setShowCreatePostModal(false)}
          onSubmitPost={handleSubmitNewPost}
        />
      )}

      {/* Auth / Login Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        canClose={isLoggedIn}
        onClose={() => {
          if (isLoggedIn) setIsAuthModalOpen(false);
        }}
        onLoginSuccess={(user) => {
          setIsLoggedIn(true);
          localStorage.setItem('sa_isLoggedIn', 'true');
          setCurrentUser(user);
          setIsAuthModalOpen(false);

          setAllUsersList((prev) => {
            const exists = prev.some((u) => u.id === user.id || u.name.toLowerCase() === user.name.toLowerCase());
            if (!exists) {
              return [user, ...prev];
            }
            return prev;
          });

          const owner = allUsersList.find((u) => u.isOwner || u.name.toLowerCase() === 'kev mugisho') || {
            id: 'u_owner',
            name: 'Kev Mugisho',
            username: 'kev_mugisho',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            verified: true,
            isOwner: true,
            followersCount: 5000,
            followingCount: 100,
            friendsCount: 300,
          };

          if (user.id !== owner.id) {
            setConversations((prev) => {
              const hasOwnerChat = prev.some((c) => c.partner.id === owner.id || c.partner.name.toLowerCase() === 'kev mugisho');
              if (!hasOwnerChat) {
                const welcomeConv: ChatConversation = {
                  id: `conv_owner_${user.id}`,
                  partner: owner,
                  lastMessage: `Bienvenue sur le site ${user.name} ! Tu es automatiquement ami avec le propriétaire. N'hésite pas si tu as des questions !`,
                  lastMessageTime: "À l'instant",
                  unreadCount: 1,
                  messages: [
                    {
                      id: `m_welcome_${Date.now()}`,
                      senderId: owner.id,
                      receiverId: user.id,
                      text: `Bonjour ${user.name} ! Bienvenue sur l'application de l'Atelier Sainte Anne. En tant que nouveau membre, nous sommes désormais amis.`,
                      timestamp: "À l'instant",
                    },
                  ],
                };
                return [welcomeConv, ...prev];
              }
              return prev;
            });
          }
        }}
        existingUsers={allUsersList}
      />

      {/* Certification Survey Modal */}
      {isCertificationModalOpen && (
        <CertificationModal
          currentUser={currentUser}
          onClose={() => setIsCertificationModalOpen(false)}
          onSubmitRequest={handleSubmitVerificationRequest}
        />
      )}

      {/* Owner Admin Modal */}
      {isOwnerAdminModalOpen && (currentUser?.isOwner || currentUser?.username === 'kevin_mugisho') && (
        <OwnerAdminModal
          currentUser={currentUser}
          users={allUsersList}
          verificationRequests={verificationRequests}
          onClose={() => setIsOwnerAdminModalOpen(false)}
          onApproveVerification={handleApproveVerification}
          onRejectVerification={handleRejectVerification}
          onDeleteUser={handleDeleteUser}
          onToggleBlockUser={handleToggleBlockUser}
          onToggleSuspendUser={handleToggleSuspendUser}
          onImpersonateUser={handleImpersonateUser}
          onToggleVerifyUser={handleToggleVerifyUser}
          onDeleteAllPosts={handleDeleteAllPosts}
          onClearAllBookmarks={handleClearAllBookmarks}
          onDeleteAllUsers={handleDeleteAllUsers}
          onPurgeEverything={handlePurgeEverything}
        />
      )}

      {/* Image Lightbox Modal */}
      {lightboxImageUrl && (
        <ImageLightboxModal
          imageUrl={lightboxImageUrl}
          onClose={() => setLightboxImageUrl(null)}
        />
      )}

      {/* Mobile App Store & Capacitor Guide Modal */}
      <MobileAppStoreModal
        isOpen={isStoreModalOpen}
        onClose={() => setIsStoreModalOpen(false)}
      />

      {/* Mobile Navigation */}
      <MobileBottomNav
        currentUser={currentUser}
        activeFeedFilter={activeFeedFilter}
        onSelectFeedFilter={(f) => {
          setActiveFeedFilter(f);
          if (f !== 'messages') setShowMessenger(false);
        }}
        onToggleMessenger={() => setShowMessenger(!showMessenger)}
        unreadMessagesCount={totalUnreadMessages}
        onOpenCreatePost={() => setShowCreatePostModal(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onNavigateProfile={() => setActiveFeedFilter('profile')}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />
    </div>
  );
}
