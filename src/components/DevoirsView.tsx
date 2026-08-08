import React, { useState } from 'react';
import { Post, User } from '../types';
import { Calendar, Clock, AlertCircle, CheckCircle, BookOpen, User as UserIcon, MessageSquare } from 'lucide-react';

interface DevoirsViewProps {
  posts: Post[];
  currentUser: User;
  onAddComment: (postId: string, text: string) => void;
}

export const DevoirsView: React.FC<DevoirsViewProps> = ({ posts, currentUser, onAddComment }) => {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'late'>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('Tous');
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});

  const devoirs = posts.filter((p) => p.isDevoir);
  const now = new Date();

  const filteredDevoirs = devoirs.filter((p) => {
    if (subjectFilter !== 'Tous' && p.subject !== subjectFilter) return false;

    if (!p.dueDate) return filter === 'all';
    const due = new Date(p.dueDate + 'T23:59:59');

    if (filter === 'upcoming') return due >= now;
    if (filter === 'late') return due < now;

    return true;
  });

  filteredDevoirs.sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const getDueStatus = (dueDateStr?: string) => {
    if (!dueDateStr) return { label: 'Sans date', color: 'bg-slate-500/10 text-slate-500 border-slate-500/20', icon: Clock };
    const due = new Date(dueDateStr + 'T23:59:59');
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: `En retard (${dueDateStr})`, color: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20', icon: AlertCircle };
    }
    if (diffDays <= 2) {
      return { label: `Bientôt : ${dueDateStr}`, color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20', icon: Clock };
    }
    return { label: `Échéance : ${dueDateStr}`, color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', icon: CheckCircle };
  };

  const handleCommentSubmit = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = commentInput[postId]?.trim();
    if (text) {
      onAddComment(postId, text);
      setCommentInput((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-sky-600 to-blue-700 rounded-2xl p-6 text-white shadow-md">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="w-8 h-8 text-sky-200" />
          <h2 className="text-2xl font-black tracking-tight">Devoirs & Échéances</h2>
        </div>
        <p className="text-sky-100 text-sm max-w-xl">
          Consultez tous les devoirs, travaux d'atelier et projets assignés par section. Suivez vos dates limites et soumettez vos réponses en commentaire.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Status filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {[
            { id: 'all', label: 'Tous les devoirs' },
            { id: 'upcoming', label: 'À venir' },
            { id: 'late', label: 'En retard' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id as any)}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition whitespace-nowrap ${
                filter === item.id
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Subject Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">Matière :</span>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-xl px-3 py-1.5 outline-none cursor-pointer text-slate-800 dark:text-slate-200"
          >
            <option value="Tous">Toutes les matières</option>
            <option value="Électronique">Électronique</option>
            <option value="Bâtiment">Bâtiment</option>
            <option value="Électricité">Électricité</option>
            <option value="Général">Général</option>
          </select>
        </div>
      </div>

      {/* Devoirs List */}
      {filteredDevoirs.length > 0 ? (
        <div className="space-y-4">
          {filteredDevoirs.map((devoir) => {
            const status = getDueStatus(devoir.dueDate);
            const StatusIcon = status.icon;

            return (
              <div
                key={devoir.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 hover:border-sky-300 dark:hover:border-sky-800 transition"
              >
                {/* Top Info */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={devoir.author.avatar}
                      alt={devoir.author.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{devoir.author.name}</span>
                        {devoir.author.className && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                            {devoir.author.className}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">{devoir.createdAt}</span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className={`px-3 py-1 rounded-full border text-xs font-bold flex items-center gap-1.5 ${status.color}`}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    <span>{status.label}</span>
                  </div>
                </div>

                {/* Title & Subject */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold font-mono border border-sky-500/20">
                      {devoir.subject || 'Général'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{devoir.title || devoir.content.slice(0, 50)}</h3>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed mt-2">{devoir.content}</p>
                </div>

                {/* Media if present */}
                {devoir.mediaUrl && devoir.mediaUrl.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 rounded-xl overflow-hidden">
                    {devoir.mediaUrl.map((url, idx) => (
                      <img key={idx} src={url} alt="Support de devoir" className="w-full h-48 object-cover rounded-xl" />
                    ))}
                  </div>
                )}

                {/* Comments section for answers */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-sky-500" />
                      Réponses et rendus ({devoir.comments.length})
                    </span>
                  </div>

                  {devoir.comments.map((comment) => (
                    <div key={comment.id} className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl flex gap-3 text-xs">
                      <img src={comment.author.avatar} alt={comment.author.name} className="w-7 h-7 rounded-full object-cover mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{comment.author.name}</span>
                          <span className="text-[10px] text-slate-400">{comment.createdAt}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{comment.content}</p>
                      </div>
                    </div>
                  ))}

                  {/* Add Response Form */}
                  <form onSubmit={(e) => handleCommentSubmit(devoir.id, e)} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ajouter votre réponse ou poser une question sur ce devoir..."
                      value={commentInput[devoir.id] || ''}
                      onChange={(e) => setCommentInput({ ...commentInput, [devoir.id]: e.target.value })}
                      className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-4 py-2 text-xs outline-none focus:border-sky-500 dark:focus:border-sky-500"
                    />
                    <button
                      type="submit"
                      disabled={!commentInput[devoir.id]?.trim()}
                      className="bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-full text-xs transition"
                    >
                      Répondre
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
          <h3 className="font-bold text-base text-slate-700 dark:text-slate-300">Aucun devoir trouvé</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Il n'y a aucun devoir correspondant aux filtres sélectionnés ({filter}). Modifiez vos critères pour voir d'autres devoirs.
          </p>
        </div>
      )}
    </div>
  );
};
