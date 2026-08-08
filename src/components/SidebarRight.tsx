import React, { useState } from 'react';
import { Trend, User, Post } from '../types';
import { TrendingUp, UserPlus, CheckCircle2, MessageSquareCode, Calendar, Clock, Sparkles, Gift, GraduationCap, MessageCircle } from 'lucide-react';

interface SidebarRightProps {
  trends: Trend[];
  suggestedUsers: User[];
  onlineFriends: User[];
  currentUser?: User;
  upcomingDevoirs?: Post[];
  onSelectHashtag: (hashtag: string) => void;
  onOpenChatWithUser: (user: User) => void;
}

const QUOTES = [
  "« Le génie est fait de 1% d'inspiration et de 99% de transpiration. » — Thomas Edison",
  "« Tout le monde est un génie. Mais si vous jugez un poisson à sa capacité à grimper à un arbre, il croira toute sa vie qu'il est stupide. » — Albert Einstein",
  "« La meilleure façon de prédire l'avenir est de l'inventer. » — Alan Kay",
  "« La persévérance est la clé de la réussite technique à l'Atelier. » — Direction Sainte Anne",
];

export const SidebarRight: React.FC<SidebarRightProps> = ({
  trends,
  suggestedUsers,
  onlineFriends,
  currentUser,
  upcomingDevoirs = [],
  onSelectHashtag,
  onOpenChatWithUser,
}) => {
  const [quoteIndex, setQuoteIndex] = useState(0);

  return (
    <aside className="w-80 flex-shrink-0 hidden xl:flex flex-col gap-4 sticky top-20 h-[calc(100vh-6rem)] overflow-y-auto pl-2 scrollbar-none">
      {/* Motivational Tech Quote of the Day */}
      <div className="bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-pink-500/10 border border-sky-500/20 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase text-sky-600 dark:text-sky-400 tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Citation Inspirante du Jour
          </span>
          <button
            onClick={() => setQuoteIndex((prev) => (prev + 1) % QUOTES.length)}
            className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            Suivante ↻
          </button>
        </div>
        <p className="text-xs italic text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
          {QUOTES[quoteIndex]}
        </p>
      </div>

      {/* Anniversaires des Membres Widget */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Gift className="w-4 h-4 text-pink-500" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            Anniversaires aujourd'hui
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-pink-500/20 text-pink-500 flex items-center justify-center font-bold text-xs flex-shrink-0">
            🎂
          </div>
          <div className="text-xs">
            <span className="font-bold text-slate-900 dark:text-slate-100 block">Clarisse Kabuo</span>
            <span className="text-slate-400 text-[11px]">Célèbre ses 18 ans aujourd'hui !</span>
          </div>
        </div>
      </div>

      {/* Prochaines Échéances (Devoirs) Widget */}
      {upcomingDevoirs.length > 0 && (
        <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 dark:from-amber-950/40 dark:to-slate-900 border border-amber-500/20 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-amber-500/20">
            <Calendar className="w-4 h-4 text-amber-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Prochaines Échéances (Atelier)
            </h3>
          </div>
          <div className="space-y-2">
            {upcomingDevoirs.slice(0, 3).map((d) => (
              <div key={d.id} className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs flex justify-between items-center">
                <div className="min-w-0 pr-2">
                  <span className="font-bold text-slate-900 dark:text-slate-100 block truncate">{d.title || d.content.slice(0, 30)}</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">{d.subject || 'Général'}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-1 rounded-md whitespace-nowrap">
                  <Clock className="w-3 h-3" />
                  <span>{d.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trends Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
          <TrendingUp className="w-4 h-4 text-sky-500" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            Tendances de l'Atelier
          </h3>
        </div>

        <div className="space-y-3">
          {trends.map((t) => (
            <div
              key={t.id}
              onClick={() => onSelectHashtag(t.hashtag)}
              className="group cursor-pointer p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
            >
              <span className="text-[10px] text-slate-400 block font-medium">{t.category}</span>
              <span className="font-bold text-slate-900 dark:text-slate-100 text-sm group-hover:text-sky-500 transition">
                {t.hashtag}
              </span>
              <span className="text-[11px] text-slate-500 block">{t.postsCount}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Classmates Widget */}
      {currentUser && (
        <div className="bg-gradient-to-br from-emerald-500/10 via-sky-500/5 to-slate-900/10 border border-emerald-500/20 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-emerald-500/20">
            <GraduationCap className="w-4 h-4 text-emerald-500" />
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs sm:text-sm truncate">
                Mes Camarades de Classe
              </h3>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                {currentUser.className || 'Classe non définie'}
              </p>
            </div>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {suggestedUsers
              .filter(
                (u) =>
                  u.id !== currentUser.id &&
                  u.className &&
                  currentUser.className &&
                  u.className.toLowerCase().trim() === currentUser.className.toLowerCase().trim()
              )
              .concat(
                suggestedUsers.filter(
                  (u) =>
                    u.id !== currentUser.id &&
                    (!u.className ||
                      !currentUser.className ||
                      u.className.toLowerCase().trim() !== currentUser.className.toLowerCase().trim())
                )
              )
              .slice(0, 4)
              .map((u) => {
                const isClassmate =
                  u.className &&
                  currentUser.className &&
                  u.className.toLowerCase().trim() === currentUser.className.toLowerCase().trim();
                return (
                  <div
                    key={u.id}
                    onClick={() => onOpenChatWithUser(u)}
                    className="flex items-center justify-between p-2 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/60 hover:border-emerald-500/50 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900 dark:text-slate-100 text-xs block truncate">
                          {u.name}
                        </span>
                        <span className="text-[9px] text-slate-400 block truncate">
                          {isClassmate ? `🎓 ${u.className}` : u.className || 'Élève'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="p-1.5 text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition"
                      title="Envoyer un message"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Suggested Users to Follow */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
          <UserPlus className="w-4 h-4 text-pink-500" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            Membres Suggérés
          </h3>
        </div>

        <div className="space-y-3">
          {suggestedUsers.map((u) => (
            <div key={u.id} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={u.avatar}
                  alt={u.name}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 font-bold text-slate-900 dark:text-slate-100 text-xs truncate">
                    {u.name}
                    {u.verified && <CheckCircle2 className="w-3 h-3 text-sky-500" />}
                  </div>
                  <span className="text-[10px] text-slate-400 block truncate">@{u.username}</span>
                </div>
              </div>

              <button className="px-3 py-1 bg-sky-500 hover:bg-sky-400 text-white text-[11px] font-bold rounded-full transition flex-shrink-0">
                Suivre
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Online Friends Chat */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <MessageSquareCode className="w-4 h-4 text-emerald-500" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            Élèves & Profs en Ligne ({onlineFriends.length})
          </h3>
        </div>

        <div className="space-y-2">
          {onlineFriends.map((friend) => (
            <div
              key={friend.id}
              onClick={() => onOpenChatWithUser(friend)}
              className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <img
                    src={friend.avatar}
                    alt={friend.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {friend.name}
                  </span>
                  <span className="text-[9px] text-slate-400">{friend.className || 'Actif'}</span>
                </div>
              </div>
              <span className="text-[10px] text-sky-500 font-bold px-2 py-0.5 bg-sky-50 dark:bg-sky-950/40 rounded-full">Discuter</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer copyright */}
      <div className="text-[11px] text-slate-400 px-2 space-y-1 pb-6">
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          <span className="hover:underline cursor-pointer">Conditions</span>
          <span className="hover:underline cursor-pointer">Confidentialité</span>
          <span className="hover:underline cursor-pointer">Règlement Intérieur</span>
          <span className="hover:underline cursor-pointer">Assistance</span>
        </div>
        <p>© 2026 Atelier Sainte Anne • Plateforme Académique de Bukavu (RDC)</p>
      </div>
    </aside>
  );
};
