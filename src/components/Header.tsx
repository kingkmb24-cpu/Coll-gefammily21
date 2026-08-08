import React, { useState, useEffect } from 'react';
import { User, NotificationItem } from '../types';
import {
  Search,
  Bell,
  MessageCircle,
  Plus,
  Sun,
  Moon,
  Layers,
  CheckCircle2,
  X,
  Palette,
  Volume2,
  VolumeX,
  BellRing,
  Heart,
  MessageSquare,
  UserPlus,
  Repeat,
  Users,
  ShoppingBag,
  CheckCheck,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { soundFx } from '../utils/sound';
import { requestNotificationPermission, getNotificationPermissionState, sendWebPushNotification } from '../utils/notifications';

interface HeaderProps {
  currentUser: User;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFeedFilter: string;
  onSelectFeedFilter: (filter: string) => void;
  onOpenCreatePost: () => void;
  onToggleMessenger: () => void;
  unreadMessagesCount: number;
  notifications: NotificationItem[];
  onMarkAllNotificationsAsRead?: () => void;
  onMarkNotificationAsRead?: (id: string) => void;
  onClearNotifications?: () => void;
  onAddTestNotification?: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigateProfile: () => void;
  onOpenAuthModal: () => void;
  onOpenGlobalSearch: () => void;
  activeAccentColor: string;
  onSelectAccentColor: (color: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  searchQuery,
  onSearchChange,
  activeFeedFilter,
  onSelectFeedFilter,
  onOpenCreatePost,
  onToggleMessenger,
  unreadMessagesCount,
  notifications,
  onMarkAllNotificationsAsRead,
  onMarkNotificationAsRead,
  onClearNotifications,
  onAddTestNotification,
  isDarkMode,
  onToggleDarkMode,
  onNavigateProfile,
  onOpenAuthModal,
  onOpenGlobalSearch,
  activeAccentColor,
  onSelectAccentColor,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundFx.getIsMuted());
  const [pushState, setPushState] = useState<string>(() => getNotificationPermissionState());
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    setPushState(getNotificationPermissionState());
  }, []);

  const handleEnablePush = async () => {
    const granted = await requestNotificationPermission();
    setPushState(getNotificationPermissionState());
    if (granted) {
      sendWebPushNotification({
        title: 'school anne13 - Web Push Activé ! 🔔',
        body: 'Vous recevrez désormais des alertes instantanées pour tous vos messages et mentions.',
        icon: '/app-icon.jpg',
        url: '/',
      });
    }
  };

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (notifFilter === 'unread') return !n.read;
    return true;
  });

  const getNotifIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'like':
        return <Heart className="w-2.5 h-2.5 text-white fill-white" />;
      case 'comment':
        return <MessageSquare className="w-2.5 h-2.5 text-white fill-white" />;
      case 'follow':
        return <UserPlus className="w-2.5 h-2.5 text-white" />;
      case 'repost':
        return <Repeat className="w-2.5 h-2.5 text-white" />;
      case 'group':
        return <Users className="w-2.5 h-2.5 text-white" />;
      case 'marketplace':
        return <ShoppingBag className="w-2.5 h-2.5 text-white" />;
      default:
        return <Bell className="w-2.5 h-2.5 text-white" />;
    }
  };

  const getNotifBg = (type: NotificationItem['type']) => {
    switch (type) {
      case 'like': return 'bg-rose-500';
      case 'comment': return 'bg-sky-500';
      case 'follow': return 'bg-emerald-500';
      case 'repost': return 'bg-purple-500';
      case 'group': return 'bg-amber-500';
      case 'marketplace': return 'bg-teal-500';
      default: return 'bg-indigo-500';
    }
  };

  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundFx.setMuted(nextMuted);
    if (!nextMuted) {
      soundFx.playNotification();
    }
  };

  const accentColors = [
    { name: 'Sky', value: 'sky', bg: 'bg-sky-500' },
    { name: 'Émeraude', value: 'emerald', bg: 'bg-emerald-500' },
    { name: 'Violet', value: 'purple', bg: 'bg-purple-600' },
    { name: 'Ambre', value: 'amber', bg: 'bg-amber-500' },
    { name: 'Rose', value: 'rose', bg: 'bg-rose-500' },
    { name: 'Cyan', value: 'cyan', bg: 'bg-cyan-500' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3 sm:gap-4">
        {/* Brand Logo */}
        <div
          onClick={() => onSelectFeedFilter('all')}
          className="flex items-center gap-2.5 cursor-pointer group flex-shrink-0"
        >
          <div className="w-10 h-10 rounded-2xl overflow-hidden border border-sky-400/30 shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform duration-200">
            <img
              src="/app-icon.jpg"
              alt="school anne13 icon"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-slate-900 dark:text-slate-100 text-sm sm:text-lg tracking-tight leading-none group-hover:text-sky-500 transition">
              school anne13
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold text-sky-500 tracking-wider uppercase mt-0.5">
              Réseau Académique & Scolaire
            </span>
          </div>
        </div>

        {/* Global Search Bar (Trigger Modal or Live Input) */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <div
            onClick={onOpenGlobalSearch}
            className="relative flex items-center cursor-pointer group"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none group-hover:text-sky-500 transition" />
            <input
              type="text"
              readOnly
              value={searchQuery}
              placeholder="Recherche instantanée (Ctrl + K)..."
              className="w-full bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-xs sm:text-sm pl-10 pr-12 py-2.5 rounded-full border border-transparent group-hover:border-sky-500/50 cursor-pointer transition"
            />
            <span className="absolute right-3 text-[10px] font-mono font-bold text-slate-400 bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-md">
              Ctrl+K
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Mobile Search Button */}
          <button
            onClick={onOpenGlobalSearch}
            className="p-2.5 md:hidden text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
            title="Recherche instantanée"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Create Post Button */}
          <button
            onClick={onOpenCreatePost}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-sky-500 via-indigo-600 to-pink-500 hover:opacity-95 text-white text-xs sm:text-sm font-bold rounded-full shadow-md transition transform hover:scale-102"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Publier</span>
          </button>

          {/* Theme & Sound Customization Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
              title="Personnaliser les thèmes et sons"
            >
              <Palette className="w-5 h-5 text-indigo-500" />
            </button>

            {showThemeMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 z-50 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
                    Thème & Sons
                  </h4>
                  <button onClick={() => setShowThemeMenu(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-500 block">Couleur d'accentuation :</span>
                  <div className="flex items-center gap-2">
                    {accentColors.map((c) => (
                      <button
                        key={c.value}
                        onClick={() => {
                          onSelectAccentColor(c.value);
                          soundFx.playNotification();
                        }}
                        className={`w-6 h-6 rounded-full ${c.bg} transition transform ${
                          activeAccentColor === c.value ? 'scale-125 ring-2 ring-white dark:ring-slate-900 ring-offset-2' : 'opacity-70 hover:opacity-100'
                        }`}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Sons d'ambiance :</span>
                  <button
                    onClick={handleToggleSound}
                    className={`p-1.5 rounded-lg font-bold flex items-center gap-1 transition ${
                      isMuted ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Messenger Button */}
          <button
            onClick={onToggleMessenger}
            className="relative p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
            title="Messagerie Instantanée"
          >
            <MessageCircle className="w-5 h-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-sky-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadMessagesCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
              title="Notifications & Alertes"
            >
              <Bell className={`w-5 h-5 ${unreadNotifsCount > 0 ? 'text-sky-500 animate-bounce' : ''}`} />
              {unreadNotifsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 text-white text-[10px] font-black flex items-center justify-center shadow-md shadow-pink-500/30 border-2 border-white dark:border-slate-900 animate-pulse">
                  {unreadNotifsCount > 99 ? '99+' : unreadNotifsCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 z-50 space-y-3">
                {/* Header Title & Actions */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                      Notifications
                    </h4>
                    {unreadNotifsCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-500 text-white">
                        {unreadNotifsCount} nouvelle{unreadNotifsCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadNotifsCount > 0 && (
                      <button
                        onClick={() => {
                          onMarkAllNotificationsAsRead?.();
                          soundFx.playNotification();
                        }}
                        className="text-[10px] font-bold text-sky-500 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-1 cursor-pointer transition"
                        title="Tout marquer comme lu"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Tout lire
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={() => onClearNotifications?.()}
                        className="text-[10px] font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1 cursor-pointer transition"
                        title="Vider la liste"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl text-xs font-bold">
                  <button
                    onClick={() => setNotifFilter('all')}
                    className={`flex-1 py-1 rounded-lg transition text-center ${
                      notifFilter === 'all'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    Toutes ({notifications.length})
                  </button>
                  <button
                    onClick={() => setNotifFilter('unread')}
                    className={`flex-1 py-1 rounded-lg transition text-center ${
                      notifFilter === 'unread'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    Non lues ({unreadNotifsCount})
                  </button>
                </div>

                {/* Web Push Banner in Dropdown */}
                <div className="p-2.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BellRing className={`w-4 h-4 ${pushState === 'granted' ? 'text-emerald-500' : 'text-sky-500 animate-bounce'}`} />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Web Push Notifications
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {pushState === 'granted' ? 'Notifications Web activées' : 'Alertes messages & mentions'}
                      </span>
                    </div>
                  </div>
                  {pushState !== 'granted' ? (
                    <button
                      onClick={handleEnablePush}
                      className="px-2.5 py-1 bg-sky-500 hover:bg-sky-600 active:scale-95 text-white text-[10px] font-bold rounded-lg shadow-sm transition shrink-0"
                    >
                      Activer
                    </button>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                      Activé
                    </span>
                  )}
                </div>

                {/* Notifications List */}
                <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100 dark:divide-slate-800/60 scrollbar-thin">
                  {filteredNotifications.length === 0 ? (
                    <div className="py-8 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
                      <Sparkles className="w-8 h-8 text-slate-300 dark:text-slate-700" />
                      <p className="text-xs font-semibold">Aucune notification pour le moment.</p>
                      <p className="text-[10px] text-slate-400">Vous êtes à jour sur school anne13 ! ✨</p>
                    </div>
                  ) : (
                    filteredNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => onMarkNotificationAsRead?.(notif.id)}
                        className={`p-2.5 rounded-xl transition cursor-pointer flex items-start gap-3 relative group ${
                          !notif.read
                            ? 'bg-sky-50/80 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900/40'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        {/* Avatar with type badge */}
                        <div className="relative shrink-0">
                          <img
                            src={notif.user.avatar}
                            alt={notif.user.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-sm"
                          />
                          <div className={`absolute -bottom-1 -right-1 p-1 rounded-full ${getNotifBg(notif.type)} shadow-sm border border-white dark:border-slate-900`}>
                            {getNotifIcon(notif.type)}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 text-xs">
                          <p className="text-slate-800 dark:text-slate-200 leading-snug">
                            <span className="font-extrabold text-slate-900 dark:text-white mr-1">
                              {notif.user.name}
                            </span>
                            {notif.text}
                          </p>
                          <span className="block text-[10px] font-medium text-slate-400 mt-1">
                            {notif.createdAt}
                          </span>
                        </div>

                        {/* Unread indicator / Media preview */}
                        <div className="flex items-center gap-1 shrink-0">
                          {notif.postMediaPreview && (
                            <img
                              src={notif.postMediaPreview}
                              alt="preview"
                              className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                            />
                          )}
                          {!notif.read && (
                            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 ring-4 ring-sky-500/20 animate-pulse" />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Simulation Button */}
                {onAddTestNotification && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => {
                        onAddTestNotification();
                      }}
                      className="w-full py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 active:scale-95 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Simuler une alerte en direct
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dark Mode Switcher */}
          <button
            onClick={onToggleDarkMode}
            className="flex items-center gap-1.5 px-3 py-2 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition border border-slate-200 dark:border-slate-700"
            title={isDarkMode ? "Passer en Mode Clair" : "Passer en Mode Sombre"}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {/* User Profile Avatar & Login trigger */}
          <div className="flex items-center gap-1.5 border-l border-slate-200 dark:border-slate-800 pl-2 sm:pl-3">
            <button
              onClick={onNavigateProfile}
              className="p-0.5 rounded-full border-2 border-sky-500 hover:opacity-90 transition flex-shrink-0 relative"
              title="Voir votre profil"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white dark:border-slate-900" />
            </button>
            <button
              onClick={onOpenAuthModal}
              className="hidden lg:flex px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-full transition"
            >
              Connexion
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
