import { User, Post, Story, Reel, Group, MarketplaceItem, Trend, ChatConversation, NotificationItem } from '../types';

export const ownerUser: User = {
  id: 'u_owner',
  name: 'Kev Mugisho',
  username: 'kev_mugisho',
  phoneNumber: '0848567132',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  verified: true,
  isOwner: true,
  bio: 'Fondateur & Développeur Principal de school anne13 (Bukavu) 🎓',
  followersCount: 1,
  followingCount: 0,
  friendsCount: 0,
  coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80',
};

export const currentUser: User = ownerUser;

export const sampleUsers: Record<string, User> = {
  u_owner: ownerUser,
};

export const sampleStories: Story[] = [];

export const samplePosts: Post[] = [
  {
    id: 'p_welcome',
    type: 'microblog',
    author: ownerUser,
    createdAt: 'À l’instant',
    title: 'Bienvenue sur la plateforme school anne13 !',
    subject: 'Annonce Officielle',
    content: "Bienvenue sur la plateforme officielle de school anne13 (Bukavu) ! Vous pouvez désormais créer votre compte élève avec votre numéro de téléphone, publier vos travaux, partager des stories, échanger des messages et bien plus encore.",
    hashtags: ['Bienvenue', 'school_anne13', 'Bukavu'],
    reactions: { like: 1, love: 1, haha: 0, wow: 0, sad: 0, angry: 0 },
    commentsCount: 0,
    repostsCount: 0,
    viewsCount: 1,
    comments: [],
  },
];

export const sampleReels: Reel[] = [];

export const sampleGroups: Group[] = [
  {
    id: 'g1',
    name: 'Section Électronique & Robotique ⚡',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
    category: 'Technique',
    membersCount: 1,
    description: 'Espace de discussion et entraide pour les élèves et professeurs de la section Électronique.',
    isJoined: true,
    privacy: 'Public',
  },
  {
    id: 'g2',
    name: 'Section Bâtiment & Génie Civil 🏗️',
    coverImage: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?w=800&auto=format&fit=crop&q=80',
    category: 'Génie Civil',
    membersCount: 1,
    description: 'Calculs de métré, plans d architecture et techniques de construction.',
    isJoined: false,
    privacy: 'Public',
  },
];

export const sampleMarketplace: MarketplaceItem[] = [];

export const sampleTrends: Trend[] = [
  { id: 't1', hashtag: '#school_anne13', category: 'Éducation • Bukavu', postsCount: '1 post' },
  { id: 't2', hashtag: '#Électronique', category: 'Technique', postsCount: '0 post' },
  { id: 't3', hashtag: '#Bâtiment', category: 'Technique', postsCount: '0 post' },
];

export const sampleConversations: ChatConversation[] = [];

export const sampleNotifications: NotificationItem[] = [
  {
    id: 'notif_1',
    user: {
      id: 'u_prof_alain',
      name: 'Prof. Alain M.',
      username: 'prof_alain',
      phoneNumber: '0812345678',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      verified: true,
      followersCount: 42,
      followingCount: 10,
      friendsCount: 15,
    },
    type: 'comment',
    text: 'a commenté votre travail : "Très bonnes réponses sur la logique numérique !" ⚡',
    createdAt: 'Il y a 10 min',
    read: false,
  },
  {
    id: 'notif_2',
    user: {
      id: 'u_marie',
      name: 'Marie-Jeanne K.',
      username: 'marie_j',
      phoneNumber: '0823456789',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      verified: false,
      followersCount: 12,
      followingCount: 5,
      friendsCount: 8,
    },
    type: 'like',
    text: 'a aimé votre publication sur la plateforme school anne13 ❤️',
    createdAt: 'Il y a 45 min',
    read: false,
  },
  {
    id: 'notif_3',
    user: {
      id: 'u_direction',
      name: 'Direction CTSA',
      username: 'ctsa_official',
      phoneNumber: '0800000000',
      avatar: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=150&auto=format&fit=crop&q=80',
      verified: true,
      followersCount: 350,
      followingCount: 1,
      friendsCount: 50,
    },
    type: 'group',
    text: 'Annonce administrative : "Horaires des examens disponibles." 📚',
    createdAt: 'Il y a 2h',
    read: true,
  },
];
