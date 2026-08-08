import React, { useState, useEffect, useMemo } from 'react';
import { Post, User, Group, MarketplaceItem } from '../types';
import { Search, X, User as UserIcon, Users, ShoppingBag, FileText, Sparkles, Volume2, VolumeX, Palette, Calendar, Filter, ArrowUpDown, SlidersHorizontal } from 'lucide-react';
import { soundFx } from '../utils/sound';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  posts: Post[];
  allUsers: User[];
  groups: Group[];
  marketplaceItems: MarketplaceItem[];
  onSelectPost?: (post: Post) => void;
  onSelectUser?: (user: User) => void;
  onSelectGroup?: (group: Group) => void;
  onSelectMarketplace?: (item: MarketplaceItem) => void;
  activeAccentColor: string;
  onSelectAccentColor: (color: string) => void;
}

export type SortOrder = 'relevance' | 'recent' | 'oldest';
export type FilterType = 'all' | 'users' | 'posts' | 'groups' | 'market';

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  posts,
  allUsers,
  groups,
  marketplaceItems,
  onSelectPost,
  onSelectUser,
  onSelectGroup,
  onSelectMarketplace,
  activeAccentColor,
  onSelectAccentColor,
}) => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterType>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('recent');
  const [showFilters, setShowFilters] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundFx.getIsMuted());

  // Listen for Ctrl+K global shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          soundFx.playNotification();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundFx.setMuted(nextMuted);
    if (!nextMuted) {
      soundFx.playNotification();
    }
  };

  const cleanQuery = query.trim().toLowerCase();

  // Helper to parse date strings for sorting
  const parseDateScore = (dateStr?: string, id?: string): number => {
    if (!dateStr) return 0;
    if (dateStr.includes("instant") || dateStr.includes("À l'instant") || dateStr.includes("minute")) return Date.now();
    if (dateStr.includes("h") || dateStr.includes("heure")) return Date.now() - 3600000;
    if (dateStr.includes("Hier") || dateStr.includes("hier")) return Date.now() - 86400000;
    
    const parsed = Date.parse(dateStr);
    if (!isNaN(parsed)) return parsed;

    // Extract numeric timestamp from ID if format is post_123456789
    if (id) {
      const match = id.match(/\d+/);
      if (match) return parseInt(match[0], 10);
    }
    return 0;
  };

  const filteredUsers = useMemo(() => {
    let list = allUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(cleanQuery) ||
        u.username.toLowerCase().includes(cleanQuery) ||
        u.className?.toLowerCase().includes(cleanQuery)
    );
    if (sortOrder === 'recent') {
      list = [...list].sort((a, b) => (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0));
    }
    return list;
  }, [allUsers, cleanQuery, sortOrder]);

  const filteredPosts = useMemo(() => {
    let list = posts.filter(
      (p) =>
        p.content.toLowerCase().includes(cleanQuery) ||
        p.author.name.toLowerCase().includes(cleanQuery) ||
        p.title?.toLowerCase().includes(cleanQuery) ||
        p.hashtags?.some((h) => h.toLowerCase().includes(cleanQuery))
    );

    if (sortOrder === 'recent') {
      list = [...list].sort((a, b) => parseDateScore(b.createdAt, b.id) - parseDateScore(a.createdAt, a.id));
    } else if (sortOrder === 'oldest') {
      list = [...list].sort((a, b) => parseDateScore(a.createdAt, a.id) - parseDateScore(b.createdAt, b.id));
    }
    return list;
  }, [posts, cleanQuery, sortOrder]);

  const filteredGroups = useMemo(() => {
    let list = groups.filter(
      (g) =>
        g.name.toLowerCase().includes(cleanQuery) ||
        g.category.toLowerCase().includes(cleanQuery) ||
        g.description.toLowerCase().includes(cleanQuery)
    );

    if (sortOrder === 'recent') {
      list = [...list].sort((a, b) => b.membersCount - a.membersCount);
    } else if (sortOrder === 'oldest') {
      list = [...list].sort((a, b) => a.membersCount - b.membersCount);
    }
    return list;
  }, [groups, cleanQuery, sortOrder]);

  const filteredMarketplace = useMemo(() => {
    let list = marketplaceItems.filter(
      (m) =>
        m.title.toLowerCase().includes(cleanQuery) ||
        m.category.toLowerCase().includes(cleanQuery) ||
        m.description.toLowerCase().includes(cleanQuery)
    );

    if (sortOrder === 'recent') {
      list = [...list].sort((a, b) => parseDateScore(b.createdAt, b.id) - parseDateScore(a.createdAt, a.id));
    } else if (sortOrder === 'oldest') {
      list = [...list].sort((a, b) => parseDateScore(a.createdAt, a.id) - parseDateScore(b.createdAt, b.id));
    }
    return list;
  }, [marketplaceItems, cleanQuery, sortOrder]);

  const accentColors = [
    { name: 'Sky', value: 'sky', bg: 'bg-sky-500' },
    { name: 'Émeraude', value: 'emerald', bg: 'bg-emerald-500' },
    { name: 'Violet', value: 'purple', bg: 'bg-purple-600' },
    { name: 'Ambre', value: 'amber', bg: 'bg-amber-500' },
    { name: 'Rose', value: 'rose', bg: 'bg-rose-500' },
    { name: 'Cyan', value: 'cyan', bg: 'bg-cyan-500' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Search Input Box */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-900">
          <Search className="w-5 h-5 text-sky-500 flex-shrink-0 animate-pulse" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Recherche instantanée (utilisateurs, posts, groupes, matériel)..."
            className="w-full bg-transparent text-slate-900 dark:text-slate-100 text-sm font-medium focus:outline-none placeholder-slate-400"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border ${
              showFilters
                ? 'bg-sky-500 text-white border-sky-500 shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            title="Options de filtrage et tri"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filtres</span>
          </button>

          <span className="hidden sm:inline-block text-[10px] font-mono font-bold text-slate-400 bg-slate-200 dark:bg-slate-800 px-2 py-1 rounded-md">
            ESC
          </span>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-red-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Settings Bar (Accent Colors & Mute Sounds) */}
        <div className="px-4 py-2 bg-slate-100/70 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Palette className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-bold text-slate-600 dark:text-slate-300">Couleur d'accent :</span>
            <div className="flex items-center gap-1.5 ml-1">
              {accentColors.map((c) => (
                <button
                  key={c.value}
                  onClick={() => onSelectAccentColor(c.value)}
                  className={`w-4 h-4 rounded-full ${c.bg} transition transform ${
                    activeAccentColor === c.value ? 'scale-125 ring-2 ring-white dark:ring-slate-900 ring-offset-1' : 'opacity-70 hover:opacity-100'
                  }`}
                  title={`Couleur ${c.name}`}
                />
              ))}
            </div>
          </div>

          <button
            onClick={handleToggleSound}
            className={`flex items-center gap-1.5 font-bold px-2.5 py-1 rounded-lg transition ${
              isMuted ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
            }`}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isMuted ? 'Sons coupés' : 'Sons actifs'}</span>
          </button>
        </div>

        {/* Filter & Date Sorting Options Drawer */}
        {showFilters && (
          <div className="p-3 bg-sky-50/70 dark:bg-slate-800/90 border-b border-sky-100 dark:border-slate-700/80 space-y-3 animate-in fade-in duration-150">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* Type Filter */}
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-sky-500 font-bold" />
                <span className="font-extrabold text-slate-700 dark:text-slate-300">Filtrer par type :</span>
                <select
                  value={activeTab}
                  onChange={(e) => setActiveTab(e.target.value as FilterType)}
                  className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-bold focus:ring-2 focus:ring-sky-500 outline-none"
                >
                  <option value="all">Tous les types</option>
                  <option value="users">Utilisateurs / Membres</option>
                  <option value="posts">Publications</option>
                  <option value="groups">Groupes</option>
                  <option value="market">Marketplace</option>
                </select>
              </div>

              {/* Date / Relevance Sort */}
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-3.5 h-3.5 text-amber-500 font-bold" />
                <span className="font-extrabold text-slate-700 dark:text-slate-300">Trier par date :</span>
                <div className="inline-flex rounded-xl p-0.5 bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-bold text-[11px]">
                  <button
                    onClick={() => setSortOrder('recent')}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      sortOrder === 'recent'
                        ? 'bg-sky-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Plus récents
                  </button>
                  <button
                    onClick={() => setSortOrder('oldest')}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      sortOrder === 'oldest'
                        ? 'bg-sky-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Plus anciens
                  </button>
                  <button
                    onClick={() => setSortOrder('relevance')}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      sortOrder === 'relevance'
                        ? 'bg-sky-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Pertinence
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Category Tabs */}
        <div className="flex items-center gap-1 p-2 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              activeTab === 'all'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            Tout ({filteredUsers.length + filteredPosts.length + filteredGroups.length + filteredMarketplace.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              activeTab === 'users'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            Membres ({filteredUsers.length})
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              activeTab === 'posts'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            Posts ({filteredPosts.length})
          </button>
          <button
            onClick={() => setActiveTab('groups')}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              activeTab === 'groups'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            Groupes ({filteredGroups.length})
          </button>
          <button
            onClick={() => setActiveTab('market')}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              activeTab === 'market'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            Marketplace ({filteredMarketplace.length})
          </button>
        </div>

        {/* Results List */}
        <div className="p-4 overflow-y-auto space-y-6 flex-1">
          {/* Members / Users */}
          {(activeTab === 'all' || activeTab === 'users') && filteredUsers.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-sky-500" />
                <span>Membres & Élèves ({filteredUsers.length})</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredUsers.map((u) => (
                  <div
                    key={u.id}
                    onClick={() => {
                      if (onSelectUser) onSelectUser(u);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 dark:hover:border-sky-500 hover:bg-sky-50/50 dark:hover:bg-sky-950/30 flex items-center gap-3 cursor-pointer transition"
                  >
                    <div className="relative">
                      <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover" />
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
                          u.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{u.name}</h5>
                      <span className="text-[11px] text-slate-400 truncate block">@{u.username} • {u.className || 'Élève'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Posts */}
          {(activeTab === 'all' || activeTab === 'posts') && filteredPosts.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-500" />
                <span>Publications ({filteredPosts.length})</span>
              </h4>
              <div className="space-y-2">
                {filteredPosts.slice(0, 10).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      if (onSelectPost) onSelectPost(p);
                      onClose();
                    }}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 dark:hover:border-sky-500 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <img src={p.author.avatar} alt={p.author.name} className="w-6 h-6 rounded-full object-cover" />
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{p.author.name}</span>
                      <span className="text-[10px] text-slate-400">• {p.createdAt}</span>
                      {p.subject && (
                        <span className="ml-auto text-[10px] font-bold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-200 dark:border-sky-800">
                          {p.subject}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">{p.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Groups */}
          {(activeTab === 'all' || activeTab === 'groups') && filteredGroups.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-pink-500" />
                <span>Groupes ({filteredGroups.length})</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredGroups.map((g) => (
                  <div
                    key={g.id}
                    onClick={() => {
                      if (onSelectGroup) onSelectGroup(g);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-pink-500 flex items-center gap-3 cursor-pointer transition"
                  >
                    <img src={g.coverImage} alt={g.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{g.name}</h5>
                      <span className="text-[10px] text-slate-400 block">{g.membersCount} membres • {g.category}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Marketplace */}
          {(activeTab === 'all' || activeTab === 'market') && filteredMarketplace.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-emerald-500" />
                <span>Marketplace ({filteredMarketplace.length})</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredMarketplace.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      if (onSelectMarketplace) onSelectMarketplace(m);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center gap-3 cursor-pointer transition"
                  >
                    <img src={m.image} alt={m.title} className="w-10 h-10 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{m.title}</h5>
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 block">
                        {m.price} {m.currency}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty search fallback */}
          {cleanQuery &&
            filteredUsers.length === 0 &&
            filteredPosts.length === 0 &&
            filteredGroups.length === 0 &&
            filteredMarketplace.length === 0 && (
              <div className="text-center py-12 space-y-2">
                <Sparkles className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto animate-bounce" />
                <p className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Aucun résultat pour "{query}"
                </p>
                <span className="text-xs text-slate-400">Essayez un autre mot clé, nom d'élève ou filtre.</span>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

