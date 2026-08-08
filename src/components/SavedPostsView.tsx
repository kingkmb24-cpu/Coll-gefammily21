import React, { useState } from 'react';
import { Bookmark, Search, Trash2, BookOpen, Image, MessageSquare, Filter, GraduationCap, Sparkles } from 'lucide-react';
import { Post, User, ReactionType } from '../types';
import { PostCard } from './PostCard';

interface SavedPostsViewProps {
  posts: Post[];
  currentUser: User;
  onReaction: (postId: string, reaction: ReactionType) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onDeletePost: (postId: string) => void;
  onPinPost?: (postId: string) => void;
  onEditPost?: (postId: string, newContent: string) => void;
  onSelectUser: (user: User) => void;
  onOpenLightbox?: (imageUrl: string) => void;
  onGoToFeed?: () => void;
  onClearAllBookmarks?: () => void;
}

export const SavedPostsView: React.FC<SavedPostsViewProps> = ({
  posts,
  currentUser,
  onReaction,
  onRepost,
  onBookmark,
  onVotePoll,
  onAddComment,
  onDeletePost,
  onPinPost,
  onEditPost,
  onSelectUser,
  onOpenLightbox,
  onGoToFeed,
  onClearAllBookmarks,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'devoirs' | 'media' | 'microblog'>('all');

  const bookmarkedPosts = posts.filter((p) => p.isBookmarked);

  const filteredSavedPosts = bookmarkedPosts.filter((post) => {
    // Category filter
    if (categoryFilter === 'devoirs' && !post.isDevoir) return false;
    if (categoryFilter === 'media' && post.type !== 'media' && (!post.mediaUrl || post.mediaUrl.length === 0)) return false;
    if (categoryFilter === 'microblog' && post.type !== 'microblog') return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const contentMatch = post.content.toLowerCase().includes(q);
      const titleMatch = post.title?.toLowerCase().includes(q) || false;
      const authorMatch = post.author.name.toLowerCase().includes(q) || post.author.username.toLowerCase().includes(q);
      const subjectMatch = post.subject?.toLowerCase().includes(q) || false;

      return contentMatch || titleMatch || authorMatch || subjectMatch;
    }

    return true;
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Banner Header */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-[-20px] top-[-20px] w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-2xl shadow-inner">
              <Bookmark className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black">Mes Publications Enregistrées</h1>
              <p className="text-xs sm:text-sm text-amber-100 font-medium">
                Retrouvez facilement vos cours, devoirs, astuces d'atelier et cours enregistrés.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="px-4 py-2 bg-white/20 backdrop-blur-md rounded-2xl text-xs font-black border border-white/20 shadow-sm">
              {bookmarkedPosts.length} {bookmarkedPosts.length > 1 ? 'éléments enregistrés' : 'élément enregistré'}
            </div>
            {bookmarkedPosts.length > 0 && onClearAllBookmarks && (
              <button
                onClick={() => {
                  if (confirm("Voulez-vous vraiment supprimer/vider TOUTES vos publications enregistrées ?")) {
                    onClearAllBookmarks();
                  }
                }}
                className="px-3.5 py-2 bg-red-600/90 hover:bg-red-700 text-white font-bold rounded-2xl text-xs backdrop-blur-md transition flex items-center gap-1.5 shadow"
                title="Supprimer toutes les sauvegardes"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Tout Vider</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher dans mes éléments enregistrés..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                Effacer
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 scrollbar-none">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filtrer :
          </span>

          {[
            { id: 'all', label: `Tout (${bookmarkedPosts.length})`, icon: Bookmark },
            { id: 'devoirs', label: `Devoirs (${bookmarkedPosts.filter(p => p.isDevoir).length})`, icon: BookOpen },
            { id: 'media', label: `Médias & Photos (${bookmarkedPosts.filter(p => p.type === 'media' || (p.mediaUrl && p.mediaUrl.length > 0)).length})`, icon: Image },
            { id: 'microblog', label: `Discussions (${bookmarkedPosts.filter(p => p.type === 'microblog').length})`, icon: MessageSquare },
          ].map((cat) => {
            const Icon = cat.icon;
            const isActive = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500 text-white shadow'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content List */}
      {filteredSavedPosts.length > 0 ? (
        <div className="space-y-4">
          {filteredSavedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={currentUser}
              onReaction={onReaction}
              onRepost={onRepost}
              onBookmark={onBookmark}
              onVotePoll={onVotePoll}
              onAddComment={onAddComment}
              onDeletePost={onDeletePost}
              onPinPost={onPinPost}
              onEditPost={onEditPost}
              onSelectUser={onSelectUser}
              onOpenLightbox={onOpenLightbox}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-3xl flex items-center justify-center mx-auto text-3xl font-bold">
            🔖
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="font-extrabold text-base sm:text-lg">
              {searchQuery || categoryFilter !== 'all'
                ? 'Aucun résultat trouvé dans vos sauvegardes'
                : 'Aucune publication enregistrée pour le moment'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {searchQuery || categoryFilter !== 'all'
                ? 'Essayez de modifier votre recherche ou de changer de filtre.'
                : 'Cliquez sur l\'icône de signet (🔖) sur n\'importe quelle publication dans le fil d\'actualité pour la sauvegarder ici.'}
            </p>
          </div>

          {onGoToFeed && (
            <button
              onClick={onGoToFeed}
              className="mt-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-95 text-white font-extrabold rounded-2xl text-xs shadow-md transition inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Explorer le Fil d'Actualité</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
