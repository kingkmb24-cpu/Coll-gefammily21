import React, { useState } from 'react';
import { User } from '../types';
import {
  Home,
  BookOpen,
  Bot,
  MessageCircle,
  Menu,
  X,
  Compass,
  Clapperboard,
  Users,
  Store,
  Timer,
  Megaphone,
  User as UserIcon,
  Sun,
  Moon,
  LogOut,
  ShieldAlert,
  Bookmark,
  Search,
} from 'lucide-react';

interface MobileBottomNavProps {
  currentUser: User;
  activeFeedFilter: string;
  onSelectFeedFilter: (filter: string) => void;
  onToggleMessenger: () => void;
  unreadMessagesCount: number;
  onOpenCreatePost: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigateProfile: () => void;
  onOpenAuthModal: () => void;
  onLogout: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentUser,
  activeFeedFilter,
  onSelectFeedFilter,
  onToggleMessenger,
  unreadMessagesCount,
  onOpenCreatePost,
  isDarkMode,
  onToggleDarkMode,
  onNavigateProfile,
  onOpenAuthModal,
  onLogout,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const mainTabs = [
    { id: 'all', label: 'Accueil', icon: Home },
    { id: 'devoirs', label: 'Devoirs', icon: BookOpen },
    { id: 'ai', label: 'IA Éleve', icon: Bot },
  ];

  const drawerSections = [
    { id: 'all', label: 'Fil Unifié', icon: Home, color: 'text-sky-500' },
    { id: 'devoirs', label: 'Devoirs & Échéances', icon: BookOpen, color: 'text-amber-500' },
    { id: 'school_info', label: 'Infos École (Sainte Anne)', icon: Megaphone, color: 'text-purple-500' },
    { id: 'study', label: 'Espace Révision & Pomodoro', icon: Timer, color: 'text-emerald-500' },
    { id: 'ai', label: 'Assistant IA Scolaire', icon: Bot, color: 'text-sky-500' },
    { id: 'directory', label: 'Annuaire des Élèves', icon: Users, color: 'text-indigo-500' },
    { id: 'media', label: 'Photos & Galerie', icon: Compass, color: 'text-pink-500' },
    { id: 'reels', label: 'Reels Vidéos', icon: Clapperboard, color: 'text-rose-500' },
    { id: 'groups', label: 'Groupes & Clubs', icon: Users, color: 'text-violet-500' },
    { id: 'marketplace', label: 'Marketplace Fournitures', icon: Store, color: 'text-emerald-600' },
    { id: 'bookmarks', label: 'Signets & Enregistrés', icon: Bookmark, color: 'text-amber-500' },
    { id: 'profile', label: 'Mon Profil & Mes Posts', icon: UserIcon, color: 'text-blue-500' },
  ];

  const handleSelectFromDrawer = (filterId: string) => {
    onSelectFeedFilter(filterId);
    setIsDrawerOpen(false);
  };

  return (
    <>
      {/* Mobile Drawer Slide-Up Menu */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col justify-end lg:hidden animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setIsDrawerOpen(false)}
          />
          <div className="relative bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 rounded-t-3xl max-h-[85vh] flex flex-col p-5 shadow-2xl z-10 animate-in slide-in-from-bottom-5">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-sky-500"
                />
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    {currentUser.name}
                  </h3>
                  <span className="text-xs text-slate-400">@{currentUser.username} • {currentUser.className || 'Élève'}</span>
                </div>
              </div>

              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white bg-slate-100 dark:bg-slate-800 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Actions in Drawer */}
            <div className="py-3 grid grid-cols-2 gap-2 border-b border-slate-100 dark:border-slate-800">
              <button
                onClick={onToggleDarkMode}
                className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 transition"
              >
                {isDarkMode ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>Mode Clair</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-indigo-500" />
                    <span>Mode Sombre</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setIsDrawerOpen(false);
                  onNavigateProfile();
                }}
                className="p-3 bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/60 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-sky-700 dark:text-sky-300 transition"
              >
                <UserIcon className="w-4 h-4 text-sky-500" />
                <span>Voir mon Profil</span>
              </button>
            </div>

            {/* Scrollable Navigation Grid */}
            <div className="overflow-y-auto py-3 space-y-1.5 flex-1 pr-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block px-2 mb-1">
                Toutes les sections
              </span>
              {drawerSections.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeFeedFilter === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectFromDrawer(item.id)}
                    className={`w-full p-3 rounded-2xl flex items-center justify-between text-xs font-bold transition min-h-[44px] ${
                      isActive
                        ? 'bg-sky-500 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent className={`w-4 h-4 ${isActive ? 'text-white' : item.color}`} />
                      <span>{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer Logout / Auth */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={onOpenAuthModal}
                className="text-xs font-bold text-sky-500 hover:underline"
              >
                Changer de compte
              </button>
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-600 px-3 py-1.5 bg-red-50 dark:bg-red-950/40 rounded-xl"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Sticky Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 lg:hidden shadow-lg">
        <div className="flex items-center justify-around h-16 px-2 max-w-md mx-auto">
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeFeedFilter === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onSelectFeedFilter(tab.id)}
                className={`flex flex-col items-center justify-center flex-1 h-full transition min-h-[44px] min-w-[44px] ${
                  isActive
                    ? 'text-sky-500 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                </div>
                <span className="text-[10px] mt-1">{tab.label}</span>
              </button>
            );
          })}

          {/* Messages Direct Link Button */}
          <button
            onClick={onToggleMessenger}
            className="flex flex-col items-center justify-center flex-1 h-full text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition min-h-[44px] min-w-[44px]"
          >
            <div className="relative">
              <MessageCircle className="w-5 h-5" />
              {unreadMessagesCount > 0 && (
                <span className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full bg-sky-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                  {unreadMessagesCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1">Chat</span>
          </button>

          {/* All Sections Drawer Toggle */}
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="flex flex-col items-center justify-center flex-1 h-full text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition min-h-[44px] min-w-[44px]"
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] mt-1">Menu</span>
          </button>
        </div>
      </nav>
    </>
  );
};
