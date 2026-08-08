export type PostType = 'microblog' | 'media' | 'poll' | 'marketplace_share' | 'group_post';

export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';

export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  verified?: boolean;
  bio?: string;
  followersCount: number;
  followingCount: number;
  friendsCount: number;
  coverImage?: string;
  className?: string;
  isOnline?: boolean;
  isOwner?: boolean;
  isBlocked?: boolean;
  isSuspended?: boolean;
  suspendedReason?: string;
  suspendedAt?: string;
  securityQ?: string;
  securityA?: string;
  twoFA?: boolean;
  pin?: string;
  postNom?: string;
  phoneNumber?: string;
  address?: string;
  verificationRequested?: boolean;
  verificationPaid?: boolean;
  totalLikesReceived?: number;
  earnedReward?: boolean;
}

export interface VerificationRequest {
  id: string;
  user: User;
  nom: string;
  postNom: string;
  phoneNumber: string;
  paymentNumber: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVotedOptionId?: string;
}

export interface Comment {
  id: string;
  author: User;
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
}

export interface Post {
  id: string;
  type: PostType;
  author: User;
  createdAt: string;
  content: string;
  title?: string;
  subject?: 'Électronique' | 'Bâtiment' | 'Électricité' | 'Général' | string;
  isDevoir?: boolean;
  dueDate?: string;
  pinned?: boolean;
  mediaUrl?: string[];
  aspectRatio?: 'square' | 'portrait' | 'landscape';
  hashtags?: string[];
  poll?: Poll;
  groupName?: string;
  groupId?: string;
  
  // Engagement metrics
  reactions: Record<ReactionType, number>;
  userReaction?: ReactionType;
  commentsCount: number;
  repostsCount: number;
  isReposted?: boolean;
  isBookmarked?: boolean;
  comments: Comment[];
  viewsCount?: number;
}

export interface Story {
  id: string;
  user: User;
  mediaUrl: string;
  type: 'image' | 'video';
  createdAt: string;
  hasUnseen: boolean;
  caption?: string;
}

export interface Reel {
  id: string;
  user: User;
  videoUrl: string;
  posterUrl: string;
  caption: string;
  audioName: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked?: boolean;
  createdAtTimestamp?: number;
}

export interface Group {
  id: string;
  name: string;
  coverImage: string;
  category: string;
  membersCount: number;
  description: string;
  isJoined?: boolean;
  privacy: 'Public' | 'Privé';
}

export interface MarketplaceItem {
  id: string;
  title: string;
  price: number;
  currency: string;
  location: string;
  image: string;
  category: string;
  condition: 'Neuf' | 'Excellent' | 'Bon état';
  seller: User;
  description: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  mediaUrl?: string;
  audioUrl?: string;
  audioDuration?: number;
  type?: 'text' | 'image' | 'audio' | 'call_log';
  isViewOnce?: boolean;
  isOpened?: boolean;
  isOpenedViewOnce?: boolean;
  status?: 'sent' | 'delivered' | 'read';
  reactions?: { emoji: string; count: number; users: string[] }[];
  isEdited?: boolean;
  isPinned?: boolean;
  isStarred?: boolean;
}

export interface ChatConversation {
  id: string;
  partner: User;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: Message[];
  isMuted?: boolean;
  isFavorite?: boolean;
}

export interface Trend {
  id: string;
  hashtag: string;
  category: string;
  postsCount: string;
}

export interface NotificationItem {
  id: string;
  user: User;
  type: 'like' | 'repost' | 'comment' | 'follow' | 'group' | 'marketplace';
  text: string;
  createdAt: string;
  read: boolean;
  postMediaPreview?: string;
}

export interface AiChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  category?: string;
}

