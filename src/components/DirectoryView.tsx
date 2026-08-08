import React, { useState } from 'react';
import { User } from '../types';
import { UserBadges } from './UserBadges';
import { Users, Search, MessageSquare, CheckCircle, Shield, Trash2, Ban, Unlock, Award, Check, Phone, Video } from 'lucide-react';

interface DirectoryViewProps {
  users: User[];
  currentUser: User;
  onOpenChatWithUser: (user: User) => void;
  onStartCall?: (user: User, type: 'audio' | 'video') => void;
  onDeleteAccount?: (userId: string) => void;
  onToggleBlockUser?: (userId: string) => void;
  onCertifyUser?: (userId: string) => void;
  onSelectUser?: (user: User) => void;
}

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  users,
  currentUser,
  onOpenChatWithUser,
  onStartCall,
  onDeleteAccount,
  onToggleBlockUser,
  onCertifyUser,
  onSelectUser,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('Tous');

  const isOwner = currentUser.isOwner || currentUser.username === 'kev_mugisho';
  const classes = ['Tous', '1ère Électronique', '2ème Électronique', '3ème Électronique', '4ème Électronique', '1ère Bâtiment', '2ème Bâtiment', '1ère Électricité', '2ème Électricité'];

  const filteredUsers = users.filter((u) => {
    if (selectedClass !== 'Tous' && u.className !== selectedClass) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
      const matchBio = u.bio?.toLowerCase().includes(q);
      const matchClass = u.className?.toLowerCase().includes(q);
      if (!matchName && !matchBio && !matchClass) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-900 to-indigo-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-8 h-8 text-sky-400" />
            <div>
              <h2 className="text-2xl font-black tracking-tight">Annuaire des Élèves & Techniciens</h2>
              <p className="text-sky-200 text-xs mt-0.5">
                {isOwner ? "👑 Panneau Fondateur Actif : Vous pouvez gérer, certifier et débloquer des comptes." : "Réseau officiel des élèves de l'Atelier Sainte Anne."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher un élève par nom, pseudo ou bio..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full pl-10 pr-4 py-2.5 text-xs sm:text-sm outline-none focus:border-sky-500"
          />
        </div>

        {/* Classes Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
          {classes.map((cls) => (
            <button
              key={cls}
              onClick={() => setSelectedClass(cls)}
              className={`px-3 py-1.5 text-xs font-bold rounded-full transition whitespace-nowrap ${
                selectedClass === cls
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Members */}
      {filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className={`bg-white dark:bg-slate-900 border ${
                user.isBlocked ? 'border-red-500/40 bg-red-500/5' : 'border-slate-200 dark:border-slate-800'
              } rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3 hover:border-sky-300 dark:hover:border-sky-700 transition`}
            >
              <div
                onClick={() => onSelectUser && onSelectUser(user)}
                className="flex items-center gap-3 min-w-0 cursor-pointer group/user"
              >
                <div className="relative flex-shrink-0">
                  <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 group-hover/user:scale-105 transition" />
                  {user.isOnline && !user.isBlocked && (
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 absolute bottom-0 right-0" title="En ligne" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="font-bold text-sm text-slate-900 dark:text-white truncate group-hover/user:text-sky-500 transition">{user.name}</span>
                    {user.verified && <CheckCircle className="w-4 h-4 text-sky-500 flex-shrink-0" title="Compte Certifié" />}
                    {user.isOwner && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center gap-0.5">
                        <Shield className="w-3 h-3" /> Fondateur
                      </span>
                    )}
                    {user.isBlocked && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-red-500/10 text-red-600 border border-red-500/20">
                        BLOQUÉ
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">{user.className || 'Élève Atelier'}</p>
                  <UserBadges user={user} size="sm" maxDisplay={2} />
                  {user.bio && <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{user.bio}</p>}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 gap-2">
                {user.id !== currentUser.id && !user.isBlocked && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onOpenChatWithUser(user)}
                      className="px-3.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Message</span>
                    </button>
                    {onStartCall && (
                      <>
                        <button
                          onClick={() => onStartCall(user, 'audio')}
                          className="p-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white font-bold text-xs transition"
                          title="Lancer un appel audio"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onStartCall(user, 'video')}
                          className="p-1.5 rounded-full bg-purple-500/10 hover:bg-purple-500 text-purple-600 hover:text-white font-bold text-xs transition"
                          title="Lancer un appel vidéo"
                        >
                          <Video className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* OWNER PRIVILEGED CONTROLS */}
                {isOwner && user.id !== currentUser.id && (
                  <div className="flex items-center gap-1 ml-auto">
                    {/* Certify button */}
                    {!user.verified && onCertifyUser && (
                      <button
                        onClick={() => onCertifyUser(user.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white text-[10px] font-bold flex items-center gap-1 transition"
                        title="Certifier le compte"
                      >
                        <Award className="w-3 h-3" />
                        <span>Certifier</span>
                      </button>
                    )}

                    {/* Block/Unblock toggle */}
                    {onToggleBlockUser && (
                      <button
                        onClick={() => onToggleBlockUser(user.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition ${
                          user.isBlocked
                            ? 'bg-emerald-500 text-white border-emerald-600'
                            : 'bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500 hover:text-white'
                        }`}
                      >
                        {user.isBlocked ? <Unlock className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                        <span>{user.isBlocked ? 'Débloquer' : 'Bloquer'}</span>
                      </button>
                    )}

                    {/* Delete Account (Owner ONLY) */}
                    {onDeleteAccount && (
                      <button
                        onClick={() => {
                          if (confirm(`Voulez-vous définitivement supprimer le compte de ${user.name} ?`)) {
                            onDeleteAccount(user.id);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-600 hover:text-white border border-red-500/20 text-[10px] font-bold transition"
                        title="Supprimer définitivement le compte (Réservé au Fondateur)"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
          Aucun membre trouvé dans l'annuaire pour cette recherche.
        </div>
      )}
    </div>
  );
};
