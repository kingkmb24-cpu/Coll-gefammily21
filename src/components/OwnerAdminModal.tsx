import React, { useState } from 'react';
import { User, VerificationRequest } from '../types';
import { Shield, CheckCircle2, Trash2, Ban, Unlock, Award, X, Search, LogIn, UserCheck, DollarSign, Terminal, Cpu, PhoneCall, Code, Check, Key } from 'lucide-react';

interface OwnerAdminModalProps {
  currentUser: User;
  users: User[];
  verificationRequests: VerificationRequest[];
  onClose: () => void;
  onApproveVerification: (requestId: string, userId: string) => void;
  onRejectVerification: (requestId: string) => void;
  onDeleteUser: (userId: string) => void;
  onToggleBlockUser: (userId: string) => void;
  onToggleSuspendUser?: (userId: string, reason?: string) => void;
  onImpersonateUser?: (user: User) => void;
  onToggleVerifyUser?: (userId: string) => void;
  onDeleteAllPosts?: () => void;
  onClearAllBookmarks?: () => void;
  onDeleteAllUsers?: () => void;
  onPurgeEverything?: () => void;
  isFullView?: boolean;
}

export const OwnerAdminModal: React.FC<OwnerAdminModalProps> = ({
  currentUser,
  users = [],
  verificationRequests = [],
  onClose,
  onApproveVerification,
  onRejectVerification,
  onDeleteUser,
  onToggleBlockUser,
  onToggleSuspendUser,
  onImpersonateUser,
  onToggleVerifyUser,
  onDeleteAllPosts,
  onClearAllBookmarks,
  onDeleteAllUsers,
  onPurgeEverything,
  isFullView = false,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'requests' | 'blocked' | 'developer' | 'purge'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(() => currentUser?.isOwner || currentUser?.username === 'kevin_mugisho');
  const [pinError, setPinError] = useState('');

  const safeUsers = Array.isArray(users) ? users : [];
  const safeRequests = Array.isArray(verificationRequests) ? verificationRequests : [];

  const blockedUsers = safeUsers.filter((u) => u && u.isBlocked);
  const pendingRequests = safeRequests.filter((r) => r && r.status === 'pending');

  const filteredUsers = safeUsers.filter(
    (u) =>
      u &&
      ((u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.className && u.className.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  const handleUnlockWithPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === '1234' || pinInput === '0848567132' || pinInput === '243848567132') {
      setIsUnlocked(true);
      setPinError('');
    } else {
      setPinError('PIN incorrect. Code par défaut : 1234 ou WhatsApp 0848567132');
    }
  };

  const containerClasses = isFullView
    ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full shadow-2xl overflow-hidden'
    : 'fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto';

  const modalInnerClasses = isFullView
    ? 'w-full'
    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-8';

  const content = (
    <div className={modalInnerClasses}>
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-indigo-950 text-white p-5 flex items-center justify-between border-b border-sky-500/30">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-500/20 text-sky-400 rounded-2xl border border-sky-500/40">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-xl tracking-tight">Option Développeur & Espace Admin</h3>
              <span className="px-2 py-0.5 bg-sky-500 text-slate-950 font-black text-[10px] rounded-full uppercase">
                CTSA Core
              </span>
            </div>
            <p className="text-sky-200/80 text-xs mt-0.5 font-mono">
              Créé par Kevin Mugisho Bakenga Suédois • Bukavu (RDC)
            </p>
          </div>
        </div>
        {!isFullView && (
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-full text-white/70 transition">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {!isUnlocked ? (
        <div className="p-8 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 bg-sky-500/10 text-sky-500 rounded-full flex items-center justify-center mx-auto text-2xl">
            🔒
          </div>
          <h4 className="font-extrabold text-lg text-slate-900 dark:text-white">
            Déverrouillage de l'Option Développeur
          </h4>
          <p className="text-xs text-slate-500">
            Cette zone est réservée au créateur et administrateur principal (Kevin Mugisho Bakenga Suédois). Entrez votre code PIN pour accéder à la console.
          </p>

          <form onSubmit={handleUnlockWithPin} className="space-y-3">
            <input
              type="password"
              placeholder="Code PIN Administrateur (ex: 1234)..."
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 p-3 rounded-2xl text-center font-mono font-bold text-sm outline-none focus:border-sky-500"
            />
            {pinError && <p className="text-xs text-red-500 font-medium">{pinError}</p>}

            <button
              type="submit"
              className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold p-3 rounded-2xl text-xs shadow transition flex items-center justify-center gap-2"
            >
              <Key className="w-4 h-4" />
              <span>Déverrouiller le Panneau</span>
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 pt-3 gap-2 text-xs font-bold overflow-x-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2.5 rounded-t-xl transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-t-2 border-indigo-500 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Shield className="w-4 h-4 text-indigo-500" />
              <span>Tous les utilisateurs ({safeUsers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('requests')}
              className={`px-4 py-2.5 rounded-t-xl transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'requests'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 border-t-2 border-sky-500 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Award className="w-4 h-4 text-amber-500" />
              <span>Certifications 20$ ({pendingRequests.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('blocked')}
              className={`px-4 py-2.5 rounded-t-xl transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'blocked'
                  ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 border-t-2 border-red-500 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Ban className="w-4 h-4 text-red-500" />
              <span>Sanctions & Bloqués ({blockedUsers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('developer')}
              className={`px-4 py-2.5 rounded-t-xl transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'developer'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 border-t-2 border-sky-500 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Code className="w-4 h-4 text-sky-500" />
              <span>Infos Développeur & Serveurs</span>
            </button>

            <button
              onClick={() => setActiveTab('purge')}
              className={`px-4 py-2.5 rounded-t-xl transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'purge'
                  ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 border-t-2 border-red-500 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Trash2 className="w-4 h-4 text-red-500" />
              <span>🧹 Purge & Suppression Massives</span>
            </button>
          </div>

          {/* Tab Contents */}
          <div className="p-5 max-h-[65vh] overflow-y-auto space-y-4">
            {/* TAB 1: ALL USERS */}
            {activeTab === 'all' && (
              <div className="space-y-3">
                <div className="relative mb-3">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Rechercher par nom, nom d'utilisateur ou classe..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs pl-9 pr-3 py-2 rounded-xl text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-xs text-indigo-700 dark:text-indigo-300 flex items-center justify-between">
                  <span>🔑 <strong>Administration Totale :</strong> Vous pouvez prendre le contrôle d'un compte ou modifier ses autorisations.</span>
                </div>

                {filteredUsers.map((user) => {
                  if (!user) return null;
                  return (
                    <div
                      key={user.id}
                      className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm hover:border-indigo-500/40 transition"
                    >
                      <div className="flex items-center gap-3">
                        <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover border" />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">{user.name}</span>
                            {user.verified && <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />}
                            {user.isOwner && (
                              <span className="text-[9px] px-1.5 py-0.5 bg-amber-500/20 text-amber-500 font-bold rounded-full">Propriétaire</span>
                            )}
                            {user.isBlocked && (
                              <span className="text-[9px] px-1.5 py-0.5 bg-red-500/20 text-red-500 font-bold rounded-full">Bloqué</span>
                            )}
                            {user.isSuspended && (
                              <span className="text-[9px] px-1.5 py-0.5 bg-purple-500/20 text-purple-500 font-bold rounded-full">Suspendu</span>
                            )}
                          </div>
                          <span className="text-xs text-slate-500 font-mono">@{user.username} • {user.className || 'Membre'} • PIN: {user.pin || '1234'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {onImpersonateUser && (
                          <button
                            onClick={() => {
                              onImpersonateUser(user);
                              onClose();
                            }}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1"
                            title="Basculer sur ce compte"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>Contrôle</span>
                          </button>
                        )}

                        {onToggleVerifyUser && (
                          <button
                            onClick={() => onToggleVerifyUser(user.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                              user.verified
                                ? 'bg-amber-500/10 text-amber-600 border border-amber-500/30'
                                : 'bg-sky-500/10 text-sky-600 border border-sky-500/30 hover:bg-sky-500 hover:text-white'
                            }`}
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>{user.verified ? 'Retirer Badge' : 'Certifier'}</span>
                          </button>
                        )}

                        {!user.isOwner && (
                          <div className="flex items-center gap-1.5">
                            {onToggleSuspendUser && (
                              <button
                                onClick={() => {
                                  if (user.isSuspended) {
                                    onToggleSuspendUser(user.id);
                                  } else {
                                    const customReason = prompt(
                                      `Suspendre le compte de ${user.name} ? Entrez la raison ou validez :`,
                                      "Inobservation des règles de CTSA Family (Contenu vulgaire, pornographique, dangereux ou violation du droit d'auteur)"
                                    );
                                    if (customReason !== null) {
                                      onToggleSuspendUser(user.id, customReason);
                                    }
                                  }
                                }}
                                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition border ${
                                  user.isSuspended
                                    ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                                    : 'bg-purple-500/10 text-purple-600 border-purple-500/30 hover:bg-purple-600 hover:text-white'
                                }`}
                                title={user.isSuspended ? "Rétablir le compte" : "Suspendre pour non-respect des règles"}
                              >
                                {user.isSuspended ? 'Réactiver' : 'Suspendre'}
                              </button>
                            )}
                            <button
                              onClick={() => onToggleBlockUser(user.id)}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition border ${
                                user.isBlocked
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500 hover:text-white'
                              }`}
                            >
                              {user.isBlocked ? 'Débloquer' : 'Bloquer'}
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Supprimer le compte de ${user.name} ?`)) {
                                  onDeleteUser(user.id);
                                }
                              }}
                              className="p-1.5 bg-red-500/10 text-red-600 hover:bg-red-600 hover:text-white rounded-xl text-xs font-bold transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: VERIFICATION REQUESTS */}
            {activeTab === 'requests' && (
              <div className="space-y-3">
                <div className="bg-sky-50 dark:bg-sky-950/40 p-3 rounded-xl border border-sky-200 dark:border-sky-800 text-xs text-sky-800 dark:text-sky-200">
                  💡 Vérifiez la réception des <strong>20$</strong> envoyés au numéro <strong>0859116224</strong> avant d'approuver la certification.
                </div>

                {pendingRequests.length > 0 ? (
                  <div className="space-y-3">
                    {pendingRequests.map((req) => {
                      if (!req || !req.user) return null;
                      return (
                        <div
                          key={req.id}
                          className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <img
                                src={req.user.avatar}
                                alt={req.user.name}
                                className="w-10 h-10 rounded-full object-cover border"
                              />
                              <div>
                                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                                  {req.nom} {req.postNom}
                                </h4>
                                <span className="text-xs text-slate-500">Compte: @{req.user.username}</span>
                              </div>
                            </div>
                            <span className="px-2.5 py-1 bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs rounded-full border border-amber-500/30 flex items-center gap-1">
                              <DollarSign className="w-3.5 h-3.5" /> 20$ Déclaré
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 font-mono">
                            <div>
                              <span className="text-slate-400 block text-[10px]">TÉLÉPHONE D'ENVOI :</span>
                              <span className="font-bold text-sky-600 dark:text-sky-400">{req.phoneNumber}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px]">DESTINATION :</span>
                              <span className="font-bold text-emerald-600">0859116224</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              onClick={() => onRejectVerification(req.id)}
                              className="px-3.5 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold hover:bg-slate-300"
                            >
                              Refuser
                            </button>
                            <button
                              onClick={() => onApproveVerification(req.id, req.user.id)}
                              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow-md flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Approuver & Certifier</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    Aucune demande de certification en attente pour le moment.
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: BLOCKED USERS */}
            {activeTab === 'blocked' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Seul le Propriétaire peut supprimer définitivement ou débloquer des comptes sanctionnés.
                </p>

                {blockedUsers.length > 0 ? (
                  <div className="space-y-2">
                    {blockedUsers.map((user) => {
                      if (!user) return null;
                      return (
                        <div
                          key={user.id}
                          className="bg-red-500/5 dark:bg-red-950/20 border border-red-500/30 p-3 rounded-xl flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover border" />
                            <div>
                              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1">
                                {user.name}
                                <span className="text-[10px] text-red-500 font-mono"> (Bloqué)</span>
                              </h4>
                              <span className="text-xs text-slate-500">{user.className || 'Élève'}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onToggleBlockUser(user.id)}
                              className="px-3 py-1.5 bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 rounded-lg text-xs font-bold hover:bg-emerald-500 hover:text-white transition flex items-center gap-1"
                            >
                              <Unlock className="w-3.5 h-3.5" />
                              <span>Débloquer</span>
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Supprimer définitivement le compte de ${user.name} ?`)) {
                                  onDeleteUser(user.id);
                                }
                              }}
                              className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition shadow"
                              title="Supprimer définitivement"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    Aucun compte bloqué actuellement.
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: DEVELOPER INFO & SERVERS */}
            {activeTab === 'developer' && (
              <div className="space-y-4 text-xs">
                {/* Creator Profile Banner */}
                <div className="p-4 bg-gradient-to-r from-sky-500/10 via-indigo-500/10 to-purple-500/10 border border-sky-500/30 rounded-2xl flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-sky-500 text-white font-black text-xl flex items-center justify-center shadow-lg flex-shrink-0">
                    KM
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-slate-900 dark:text-white">
                      Kevin Mugisho Bakenga Suédois
                    </h4>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Fondateur, Créateur & Développeur Principal de CTSA Family
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[11px]">
                      <span className="text-sky-600 dark:text-sky-400 font-bold">📍 Bukavu, RDC</span>
                      <a
                        href="https://wa.me/243848567132"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                      >
                        💬 WhatsApp: 0848567132
                      </a>
                    </div>
                  </div>
                </div>

                {/* System & WebRTC Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <PhoneCall className="w-4 h-4 text-emerald-500" /> WebRTC Call Engine
                      </span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-extrabold text-[10px] rounded-full">
                        ACTIF (Socket.IO)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Serveur de signalisation Socket.IO & STUN Google connectés sur port 3000.
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Cpu className="w-4 h-4 text-sky-500" /> Base de Données Express
                      </span>
                      <span className="px-2 py-0.5 bg-sky-500/20 text-sky-600 dark:text-sky-400 font-extrabold text-[10px] rounded-full">
                        OPÉRATIONNEL
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Persistence locale et API Express opérationnels.
                    </p>
                  </div>
                </div>

                {/* Console System Info */}
                <div className="p-4 bg-slate-950 text-slate-200 rounded-2xl font-mono text-[11px] space-y-1 border border-slate-800">
                  <p className="text-emerald-400">$ System Status: OK</p>
                  <p className="text-sky-400">$ Platform Version: CTSA Family v2.5.0-pro</p>
                  <p className="text-slate-400">$ Applet ID: d918e0f3-5b01-4554-8a09-fa15ee568d5a</p>
                  <p className="text-amber-400">$ Total Accounts Managed: {safeUsers.length}</p>
                </div>
              </div>
            )}

            {/* TAB 5: PURGE & MASS DELETE */}
            {activeTab === 'purge' && (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-700 dark:text-red-300 space-y-2">
                  <div className="flex items-center gap-2 font-black text-sm">
                    <Trash2 className="w-5 h-5 text-red-500" />
                    <span>Zone de Suppression & Nettoyage de Masses</span>
                  </div>
                  <p className="text-xs">
                    Supprimez en 1 clic les publications, videz toutes les sauvegardes/signets ou effacez les comptes secondaires créés dans l'application.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Action 1: Supprimer toutes les publications */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                    <h5 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>📝</span> Supprimer TOUTES les Publications
                    </h5>
                    <p className="text-[11px] text-slate-500">
                      Efface l'intégralité des devoirs, médias, sondages et cours publiés dans le fil d'actualité.
                    </p>
                    <button
                      onClick={() => {
                        if (confirm("⚠️ Êtes-vous sûr de vouloir SUPPRIMER TOUTES LES PUBLICATIONS du fil d'actualité ?")) {
                          onDeleteAllPosts?.();
                        }
                      }}
                      className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-xl shadow transition flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Supprimer les Publications</span>
                    </button>
                  </div>

                  {/* Action 2: Vider les sauvegardes / signets */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                    <h5 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>🔖</span> Vider TOUS les Signets Enregistrés
                    </h5>
                    <p className="text-[11px] text-slate-500">
                      Désenregistre tous les cours et devoirs sauvegardés par tous les utilisateurs.
                    </p>
                    <button
                      onClick={() => {
                        if (confirm("⚠️ Êtes-vous sûr de vouloir VIDER TOUS LES ÉLÉMENTS ENREGISTRÉS ?")) {
                          onClearAllBookmarks?.();
                        }
                      }}
                      className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-extrabold rounded-xl shadow transition flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Vider Tous les Signets</span>
                    </button>
                  </div>

                  {/* Action 3: Supprimer les comptes secondaires */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                    <h5 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>👥</span> Supprimer les Comptes Secondaires
                    </h5>
                    <p className="text-[11px] text-slate-500">
                      Supprime tous les utilisateurs enregistrés sauf le compte Administrateur / Fondateur.
                    </p>
                    <button
                      onClick={() => {
                        if (confirm("⚠️ Êtes-vous sûr de vouloir SUPPRIMER TOUS LES COMPTES SECONDAIRES ?")) {
                          onDeleteAllUsers?.();
                        }
                      }}
                      className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-xl shadow transition flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Supprimer les Comptes</span>
                    </button>
                  </div>

                  {/* Action 4: Purge / Reset Totale */}
                  <div className="p-4 bg-red-950/20 border border-red-500/40 rounded-2xl space-y-2">
                    <h5 className="font-black text-red-600 dark:text-red-400 flex items-center gap-1.5">
                      <span>⚡</span> REINITIALISATION TOTALE (PURGER TOUT)
                    </h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Vide simultanément les publications, les éléments enregistrés et les comptes secondaires.
                    </p>
                    <button
                      onClick={() => {
                        if (confirm("🛑 DANGER : Voulez-vous TOUT REINITIALISER (publications + enregistrements + comptes) ?")) {
                          onPurgeEverything?.();
                        }
                      }}
                      className="w-full py-2 bg-gradient-to-r from-red-600 to-rose-700 hover:opacity-95 text-white font-black rounded-xl shadow-lg transition flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>PURGER TOUT L'APPLICATION</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );

  return isFullView ? content : <div className={containerClasses}>{content}</div>;
};

