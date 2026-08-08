import React from 'react';
import { User } from '../types';
import {
  Home,
  GraduationCap,
  MessageSquare,
  Compass,
  Clapperboard,
  Users,
  Store,
  MessageCircle,
  Bookmark,
  User as UserIcon,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Bot,
  LogIn,
  Sun,
  Moon,
  Timer,
  LogOut,
  Megaphone,
  Code,
  Terminal,
} from 'lucide-react';

interface SidebarLeftProps {
  currentUser: User;
  activeFeedFilter: string;
  onSelectFeedFilter: (filter: string) => void;
  onToggleMessenger: () => void;
  unreadMessagesCount: number;
  onOpenAuthModal?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  onLogout?: () => void;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({
  currentUser,
  activeFeedFilter,
  onSelectFeedFilter,
  onToggleMessenger,
  unreadMessagesCount,
  onOpenAuthModal,
  isDarkMode = true,
  onToggleDarkMode,
  onLogout,
}) => {
  const navItems = [
    {
      id: 'all',
      label: 'Fil Unifié',
      icon: Home,
      badge: 'Mix',
      badgeColor: 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
    },
    {
      id: 'my_class',
      label: `Ma Classe (${currentUser.className || 'Ma classe'})`,
      icon: GraduationCap,
      badge: 'Classe',
      badgeColor: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'devoirs',
      label: 'Devoirs & Échéances',
      icon: BookOpen,
      badge: 'Atelier',
      badgeColor: 'bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400',
    },
    {
      id: 'school_info',
      label: 'Informations École',
      icon: Megaphone,
      badge: 'Officiel',
      badgeColor: 'bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400',
    },
    {
      id: 'study',
      label: 'Espace Révision & Pomodoro',
      icon: Timer,
      badge: 'Nouveau',
      badgeColor: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'ai',
      label: 'Assistant IA',
      icon: Bot,
      badge: 'IA',
      badgeColor: 'bg-sky-100 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400',
    },
    {
      id: 'directory',
      label: 'Annuaire Élèves',
      icon: Users,
      badge: 'Sections',
      badgeColor: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400',
    },
    {
      id: 'microblog',
      label: "Fil d'Actualité",
      icon: MessageSquare,
      badge: 'Actualités',
      badgeColor: 'bg-sky-100 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400',
    },
    {
      id: 'media',
      label: 'Photos & Galerie',
      icon: Compass,
      badge: 'Médias',
      badgeColor: 'bg-pink-100 dark:bg-pink-950/80 text-pink-600 dark:text-pink-400',
    },
    {
      id: 'reels',
      label: 'Reels & Shorts',
      icon: Clapperboard,
      badge: 'Vidéos',
      badgeColor: 'bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400',
    },
    {
      id: 'groups',
      label: 'Groupes & Clubs',
      icon: Users,
      badge: 'Clubs',
      badgeColor: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400',
    },
    {
      id: 'marketplace',
      label: 'Marketplace',
      icon: Store,
      badge: 'Offres',
      badgeColor: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'messages',
      label: 'Messagerie',
      icon: MessageCircle,
      badge: unreadMessagesCount > 0 ? `${unreadMessagesCount}` : undefined,
      badgeColor: 'bg-sky-500 text-white font-bold',
      action: onToggleMessenger,
    },
    {
      id: 'bookmarks',
      label: 'Signets & Enregistrés',
      icon: Bookmark,
    },
    {
      id: 'profile',
      label: 'Mon Profil',
      icon: UserIcon,
    },
  ];

  if (currentUser?.isOwner || currentUser?.username === 'kevin_mugisho') {
    navItems.push({
      id: 'developer',
      label: 'Option Développeur',
      icon: Terminal,
      badge: 'Admin',
      badgeColor: 'bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 font-black',
    });
  }

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:flex flex-col justify-between sticky top-20 h-[calc(100vh-6rem)] pr-2">
      {/* Menu Navigation */}
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Navigation
        </div>

        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeFeedFilter === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.action) {
                  item.action();
                } else {
                  onSelectFeedFilter(item.id);
                }
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition ${
                isActive
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <IconComponent className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActive ? 'bg-white/20 text-white' : item.badgeColor
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Theme Toggle Card & Mini Profile Box */}
      <div className="space-y-2">
        {onToggleDarkMode && (
          <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isDarkMode ? (
                <Moon className="w-4 h-4 text-indigo-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-none">
                  {isDarkMode ? 'Mode Sombre' : 'Mode Clair'}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Anti-fatigue oculaire</span>
              </div>
            </div>
            <button
              onClick={onToggleDarkMode}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${
                isDarkMode ? 'bg-indigo-600 justify-end' : 'bg-amber-400 justify-start'
              }`}
              title="Basculer le thème"
            >
              <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-transform" />
            </button>
          </div>
        )}

        {/* Mini Profile Box & Auth Switch */}
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-2">
        <div
          onClick={() => onSelectFeedFilter('profile')}
          className="hover:opacity-90 cursor-pointer flex items-center gap-3"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 font-bold text-slate-900 dark:text-slate-100 text-xs truncate">
              {currentUser.name}
              {currentUser.verified && <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />}
            </div>
            <span className="text-[11px] text-slate-400 block truncate">@{currentUser.username}</span>
          </div>
        </div>

        {onOpenAuthModal && (
          <button
            onClick={onOpenAuthModal}
            className="w-full py-1.5 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-500 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Se connecter / Compte</span>
          </button>
        )}
        </div>
      </div>
    </aside>
  );
};
