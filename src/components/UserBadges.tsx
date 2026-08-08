import React from 'react';
import { User } from '../types';
import { getUserBadges, Badge } from '../utils/gamification';

interface UserBadgesProps {
  user?: User;
  postsCount?: number;
  totalReactionsReceived?: number;
  size?: 'sm' | 'md' | 'lg';
  maxDisplay?: number;
  showDescription?: boolean;
}

export const UserBadges: React.FC<UserBadgesProps> = ({
  user,
  postsCount,
  totalReactionsReceived,
  size = 'sm',
  maxDisplay = 3,
  showDescription = false,
}) => {
  const badges = getUserBadges(user, { postsCount, totalReactionsReceived });

  if (!badges || badges.length === 0) return null;

  const visibleBadges = maxDisplay ? badges.slice(0, maxDisplay) : badges;

  const sizeClasses = {
    sm: 'text-[10px] px-1.5 py-0.5 gap-1',
    md: 'text-xs px-2 py-1 gap-1.5',
    lg: 'text-sm px-2.5 py-1.5 gap-2',
  }[size];

  return (
    <div className="flex flex-wrap items-center gap-1.5 my-0.5">
      {visibleBadges.map((badge: Badge) => (
        <span
          key={badge.id}
          title={badge.description}
          className={`inline-flex items-center font-bold rounded-full border shadow-2xs backdrop-blur-xs transition hover:scale-105 cursor-default ${sizeClasses} ${badge.bgClass} ${badge.borderClass} ${badge.textClass}`}
        >
          <span className="leading-none">{badge.icon}</span>
          <span className="truncate">{badge.label}</span>
        </span>
      ))}
      {badges.length > visibleBadges.length && (
        <span
          title={`${badges.length - visibleBadges.length} autres badges débloqués`}
          className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded-full"
        >
          +{badges.length - visibleBadges.length}
        </span>
      )}
    </div>
  );
};
