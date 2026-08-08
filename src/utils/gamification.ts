import { User } from '../types';

export interface Badge {
  id: string;
  label: string;
  icon: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  description: string;
}

export function getUserBadges(user?: User, stats?: { postsCount?: number; totalReactionsReceived?: number }): Badge[] {
  if (!user) return [];

  const badges: Badge[] = [];
  const likes = (stats?.totalReactionsReceived ?? user.totalLikesReceived) || 0;
  const posts = stats?.postsCount ?? 0;
  const followers = user.followersCount || 0;

  // 1. Owner / Fondateur
  if (user.isOwner || user.username?.includes('mugisho') || user.name?.toLowerCase().includes('mugisho')) {
    badges.push({
      id: 'founder',
      label: 'Fondateur',
      icon: '👑',
      bgClass: 'bg-amber-500/15 dark:bg-amber-500/25',
      borderClass: 'border-amber-400 dark:border-amber-500/50',
      textClass: 'text-amber-700 dark:text-amber-300',
      description: 'Créateur & Développeur Principal de la plateforme',
    });
  }

  // 2. Verified Badge
  if (user.verified) {
    badges.push({
      id: 'certified',
      label: 'Certifié CTSA',
      icon: '💎',
      bgClass: 'bg-sky-500/15 dark:bg-sky-500/25',
      borderClass: 'border-sky-400 dark:border-sky-500/50',
      textClass: 'text-sky-700 dark:text-sky-300',
      description: 'Élève certifié officiellement par l\'Atelier Sainte Anne',
    });
  }

  // 3. Top Contributeur
  if (likes >= 10 || posts >= 3 || followers >= 15) {
    badges.push({
      id: 'top_contributor',
      label: 'Top Contributeur',
      icon: '🔥',
      bgClass: 'bg-rose-500/15 dark:bg-rose-500/25',
      borderClass: 'border-rose-400 dark:border-rose-500/50',
      textClass: 'text-rose-700 dark:text-rose-300',
      description: 'Auteur très actif avec un niveau élevé de réactions et de publications',
    });
  }

  // 4. Érudit
  if (likes >= 5 || user.verified || user.className?.includes('Bâtiment') || user.className?.includes('Électronique')) {
    badges.push({
      id: 'erudit',
      label: 'Érudit',
      icon: '🎓',
      bgClass: 'bg-indigo-500/15 dark:bg-indigo-500/25',
      borderClass: 'border-indigo-400 dark:border-indigo-500/50',
      textClass: 'text-indigo-700 dark:text-indigo-300',
      description: 'Reconnu pour la qualité de ses partages académiques et conseils',
    });
  }

  // 5. Vedette / Star
  if (followers >= 20 || likes >= 20) {
    badges.push({
      id: 'star',
      label: 'Vedette CTSA',
      icon: '🏆',
      bgClass: 'bg-purple-500/15 dark:bg-purple-500/25',
      borderClass: 'border-purple-400 dark:border-purple-500/50',
      textClass: 'text-purple-700 dark:text-purple-300',
      description: 'Membre populaire suivit par de nombreux camarades',
    });
  }

  // 6. Membre Actif (Fallback to ensure every member gets active engagement acknowledgment)
  if (badges.length === 0 || (posts >= 1 || likes >= 1 || followers >= 1)) {
    badges.push({
      id: 'active_member',
      label: 'Membre Actif',
      icon: '⚡',
      bgClass: 'bg-emerald-500/15 dark:bg-emerald-500/25',
      borderClass: 'border-emerald-400 dark:border-emerald-500/50',
      textClass: 'text-emerald-700 dark:text-emerald-300',
      description: 'Participe régulièrement à la vie de la communauté',
    });
  }

  return badges;
}
