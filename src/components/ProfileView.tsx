import React, { useState } from 'react';
import { User, Post, Group } from '../types';
import { PostCard } from './PostCard';
import { UserBadges } from './UserBadges';
import {
  CheckCircle2, MapPin, Link as LinkIcon, Calendar, Grid, List, Bookmark, Users, Heart,
  Award, Shield, DollarSign, Sparkles, Camera, Phone, Video, Home, Edit3, Lock, Sun, Moon, LogOut,
  Archive, AlertTriangle, EyeOff, MessageSquare, UserPlus, VolumeX, Globe, BadgeCheck, HardDrive,
  Check, Star, Ban, Pencil, X
} from 'lucide-react';

interface ProfileViewProps {
  user: User;
  userPosts: Post[];
  joinedGroups: Group[];
  bookmarkedPosts: Post[];
  currentUser: User;
  onReaction: (postId: string, reaction: any) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onUpdateBio?: (newBio: string) => void;
  onUpdateUser?: (updatedFields: Partial<User>) => void;
  onOpenCertificationModal?: () => void;
  onOpenAdminModal?: () => void;
  onOpenLightbox?: (imageUrl: string) => void;
  onOpenChatWithUser?: (user: User) => void;
  onStartCall?: (user: User, type: 'audio' | 'video') => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  onLogout?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  userPosts,
  joinedGroups,
  bookmarkedPosts,
  currentUser,
  onReaction,
  onRepost,
  onBookmark,
  onVotePoll,
  onAddComment,
  onUpdateBio,
  onUpdateUser,
  onOpenCertificationModal,
  onOpenAdminModal,
  onOpenLightbox,
  onOpenChatWithUser,
  onStartCall,
  isDarkMode = true,
  onToggleDarkMode,
  onLogout,
}) => {
  const isMe = user.id === currentUser.id;
  const [activeTab, setActiveTab] = useState<'posts' | 'grid' | 'groups' | 'saved' | 'settings'>('posts');
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  
  const [bioInput, setBioInput] = useState(user.bio || '');
  const [addressInput, setAddressInput] = useState(user.address || 'Bukavu, Sud-Kivu, RDC');
  const [phoneInput, setPhoneInput] = useState(user.phoneNumber || '0859116224');
  const [twoFAEnabled, setTwoFAEnabled] = useState(user.twoFA || false);

  // Advanced Settings States
  const [dataSaver, setDataSaver] = useState(false);
  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [commentControl, setCommentControl] = useState<'all' | 'followers' | 'friends'>('all');
  const [language, setLanguage] = useState<'fr' | 'sw' | 'ln' | 'en'>('fr');
  const [metaVerifiedApplied, setMetaVerifiedApplied] = useState(user.verified || false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportMessage, setReportMessage] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [showQuickEditModal, setShowQuickEditModal] = useState(false);
  const [quickCoverPreview, setQuickCoverPreview] = useState<string | null>(null);

  const handleOpenQuickEdit = () => {
    setBioInput(user.bio || '');
    setQuickCoverPreview(user.coverImage || null);
    setShowQuickEditModal(true);
  };

  const handleQuickCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setQuickCoverPreview(evt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveQuickEdit = () => {
    const updates: Partial<User> = {
      bio: bioInput,
    };
    if (quickCoverPreview) {
      updates.coverImage = quickCoverPreview;
    }
    if (onUpdateBio) onUpdateBio(bioInput);
    if (onUpdateUser) onUpdateUser(updates);

    setShowQuickEditModal(false);
    showToast('Photo de couverture et bio mises à jour en direct ! ✨');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleBioSave = () => {
    if (onUpdateBio) onUpdateBio(bioInput);
    if (onUpdateUser) onUpdateUser({ bio: bioInput });
    setIsEditingBio(false);
  };

  const handleContactSave = () => {
    if (onUpdateUser) {
      onUpdateUser({ address: addressInput, phoneNumber: phoneInput });
    }
    setIsEditingContact(false);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result && onUpdateUser) {
          onUpdateUser({ avatar: evt.target.result as string });
          showToast('Photo de profil mise à jour avec succès !');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result && onUpdateUser) {
          onUpdateUser({ coverImage: evt.target.result as string });
          showToast('Photo de couverture mise à jour avec succès !');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ user, posts: userPosts, groups: joinedGroups }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `atelier_user_export_${user.username}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const allMediaImages = userPosts
    .flatMap((p) => p.mediaUrl || [])
    .filter(Boolean);

  const totalLikes = user.totalLikesReceived || 12450;
  const targetLikes = 30000;
  const rewardUnlocked = totalLikes >= targetLikes;
  const likesProgress = Math.min(100, Math.round((totalLikes / targetLikes) * 100));

  return (
    <div className="w-full space-y-4">
      {/* Profile Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {/* Cover Photo */}
        <div className="relative h-44 sm:h-60 bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-600 group">
          {user.coverImage ? (
            <img
              src={user.coverImage}
              alt="Couverture"
              onClick={() => onOpenLightbox && user.coverImage && onOpenLightbox(user.coverImage)}
              className="w-full h-full object-cover cursor-pointer hover:opacity-95 transition"
              title="Agrandir la photo de couverture"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/70 font-semibold text-xs sm:text-sm">
              <span>Photo de couverture</span>
            </div>
          )}
          {isMe && (
            <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
              <button
                type="button"
                onClick={handleOpenQuickEdit}
                className="px-3 py-1.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-slate-950 font-black text-xs rounded-xl shadow-xl flex items-center gap-1.5 cursor-pointer transition border border-amber-300/50 hover:scale-105 active:scale-95"
                title="Édition rapide (Changer la couverture et la bio)"
              >
                <Pencil className="w-4 h-4 text-slate-950 animate-pulse" />
                <span>Édition Rapide</span>
              </button>

              <label
                title="Ajouter ou modifier votre photo de couverture"
                className="px-3 py-1.5 bg-slate-900/80 hover:bg-slate-900 backdrop-blur-md text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition shadow-lg border border-white/20 hover:scale-105 active:scale-95"
              >
                <Camera className="w-4 h-4 text-sky-400" />
                <span className="hidden sm:inline">{user.coverImage ? 'Couverture' : 'Ajouter'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileChange}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Profile Info Row */}
        <div className="p-5 relative">
          {!isMe && (
            <div className="mb-4 p-3 bg-sky-500/10 border border-sky-500/30 rounded-2xl flex items-center justify-between text-xs font-bold text-sky-700 dark:text-sky-300">
              <span className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-sky-500" /> Profil public de {user.name} (Mode Lecture Seule)
              </span>
              <span className="text-[11px] font-medium text-slate-500">Vous ne pouvez pas modifier ce profil</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-16 sm:-mt-20 mb-4 gap-4">
            {/* Avatar with Lightbox & Change Option */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-white dark:bg-slate-900 shadow-xl border-4 border-white dark:border-slate-900 group">
              <img
                src={user.avatar}
                alt={user.name}
                onClick={() => onOpenLightbox && onOpenLightbox(user.avatar)}
                className="w-full h-full rounded-full object-cover cursor-pointer hover:opacity-90 transition"
                title="Cliquer pour agrandir la photo de profil"
              />
              {user.verified && (
                <div className="absolute bottom-1 right-1 p-1 bg-sky-500 text-white rounded-full shadow z-10" title="Compte Certifié">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              )}
              {isMe && (
                <label
                  title="Modifier votre photo de profil"
                  className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
                >
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-[10px] font-bold">Changer</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Edit / Certification / Admin / Follow buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {isMe ? (
                <>
                  {!user.verified ? (
                    <button
                      onClick={onOpenCertificationModal}
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs rounded-xl shadow transition flex items-center gap-1.5"
                    >
                      <Award className="w-4 h-4" />
                      <span>Obtenir la Certification (20$)</span>
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 rounded-xl text-xs font-extrabold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Compte Certifié Officiel
                    </span>
                  )}

                  {(currentUser?.isOwner || currentUser?.username === 'kevin_mugisho' || user?.isOwner) && onOpenAdminModal && (
                    <button
                      onClick={onOpenAdminModal}
                      className="px-4 py-2 bg-gradient-to-r from-slate-900 to-indigo-950 dark:from-amber-500 dark:to-amber-600 text-white dark:text-slate-950 font-black text-xs rounded-xl shadow transition flex items-center gap-1.5 border border-amber-500/40 hover:scale-105"
                    >
                      <Shield className="w-4 h-4 text-amber-400 dark:text-slate-950" />
                      <span>Option Développeur (Admin)</span>
                    </button>
                  )}

                  <button
                    onClick={() => setIsEditingBio(!isEditingBio)}
                    className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditingBio ? 'Annuler l\'édition' : 'Éditer le profil'}</span>
                  </button>

                  {onLogout && (
                    <button
                      onClick={() => setShowLogoutConfirm(true)}
                      className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 font-bold text-xs rounded-xl transition flex items-center gap-1.5"
                      title="Se déconnecter de votre compte"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Déconnexion</span>
                    </button>
                  )}
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>Suivre</span>
                  </button>

                  {onOpenChatWithUser && (
                    <button
                      onClick={() => onOpenChatWithUser(user)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Message</span>
                    </button>
                  )}

                  {onStartCall && (
                    <>
                      <button
                        onClick={() => onStartCall(user, 'audio')}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
                        title="Lancer un appel audio"
                      >
                        <Phone className="w-4 h-4" />
                        <span className="hidden sm:inline">Appel Audio</span>
                      </button>

                      <button
                        onClick={() => onStartCall(user, 'video')}
                        className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
                        title="Lancer un appel vidéo"
                      >
                        <Video className="w-4 h-4" />
                        <span className="hidden sm:inline">Appel Vidéo</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* User Details */}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
                {user.name}
              </h1>
              {user.verified && <CheckCircle2 className="w-5 h-5 text-sky-500" />}
              {user.isOwner && (
                <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-black text-[10px] rounded-full uppercase flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Propriétaire Fondateur
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium">@{user.username}</p>
            
            {/* Gamification Badges */}
            <div className="mt-2">
              <UserBadges user={user} postsCount={userPosts.length} totalReactionsReceived={totalLikes} size="md" maxDisplay={6} />
            </div>

            {/* Certified 10$ Reward Progress Widget */}
            {user.verified && (
              <div className="mt-3 p-3 bg-gradient-to-r from-amber-500/10 via-sky-500/10 to-indigo-500/10 border border-amber-500/30 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-amber-500" /> Programme Gain 10$ (30k Likes)
                  </span>
                  <span className="text-slate-700 dark:text-slate-300 font-mono">
                    {(totalLikes || 0).toLocaleString()} / 30 000 J'aime ({likesProgress}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 via-sky-500 to-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${likesProgress}%` }}
                  />
                </div>
                {rewardUnlocked ? (
                  <div className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5" /> Félicitations ! Vous avez débloqué votre gain de 10$ !
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Atteignez 30 000 j'aime sur vos publications certifiées pour recevoir vos 10$.
                  </div>
                )}
              </div>
            )}

            {/* Bio Editor */}
            {isEditingBio ? (
              <div className="mt-3 space-y-2 max-w-lg bg-slate-50 dark:bg-slate-800/80 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
                <label className="block text-[11px] font-extrabold text-slate-500 uppercase">Modifier votre Bio</label>
                <textarea
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 outline-none"
                  rows={3}
                />
                <button
                  onClick={handleBioSave}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition"
                >
                  Enregistrer la Bio
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed max-w-2xl">
                {user.bio}
              </p>
            )}

            {/* Meta info & Address Section */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium">
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                  <Home className="w-3.5 h-3.5 text-sky-500" />
                  <span>Adresse : {user.address || addressInput}</span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                  <Phone className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Contact : {user.phoneNumber || phoneInput}</span>
                </div>

                {user.className && (
                  <div className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-extrabold bg-indigo-500/10 px-2 py-0.5 rounded-md">
                    <span>{user.className}</span>
                  </div>
                )}

                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Membre depuis Mars 2024</span>
                </div>
              </div>

              {/* Editable Address/Phone for current user */}
              {isMe && (
                <div className="pt-2">
                  {isEditingContact ? (
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2 max-w-md">
                      <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase">Modifier vos coordonnées</h4>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold mb-0.5">ADRESSE (VILLE, QUARTIER)</label>
                        <input
                          type="text"
                          value={addressInput}
                          onChange={(e) => setAddressInput(e.target.value)}
                          placeholder="ex: Bukavu, Quartier Ibanda, Avenue Ndendere"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2 rounded-xl text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold mb-0.5">NUMÉRO DE TÉLÉPHONE</label>
                        <input
                          type="text"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          placeholder="ex: 0859116224"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2 rounded-xl text-xs outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={handleContactSave}
                          className="px-3 py-1.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-lg transition"
                        >
                          Sauvegarder l'adresse
                        </button>
                        <button
                          onClick={() => setIsEditingContact(false)}
                          className="px-3 py-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsEditingContact(true)}
                      className="text-[11px] text-sky-500 hover:underline font-bold flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Ajouter / Modifier mon adresse & téléphone
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Stats du profil */}
            <div className="flex items-center gap-6 text-xs sm:text-sm text-slate-800 dark:text-slate-200 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div>
                <span className="font-extrabold">{(user?.followingCount ?? 0).toLocaleString()}</span>{' '}
                <span className="text-slate-500">Abonnements</span>
              </div>
              <div>
                <span className="font-extrabold">{(user?.followersCount ?? 0).toLocaleString()}</span>{' '}
                <span className="text-slate-500">Abonnés</span>
              </div>
              <div>
                <span className="font-extrabold">{(user?.friendsCount ?? 0).toLocaleString()}</span>{' '}
                <span className="text-slate-500">Contacts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Navigation Tabs */}
        <div className="flex items-center justify-around border-t border-slate-100 dark:border-slate-800 px-4">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-2 py-3 text-xs sm:text-sm font-bold border-b-2 transition ${
              activeTab === 'posts'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <List className="w-4 h-4" />
            <span>Publications</span>
          </button>

          <button
            onClick={() => setActiveTab('grid')}
            className={`flex items-center gap-2 py-3 text-xs sm:text-sm font-bold border-b-2 transition ${
              activeTab === 'grid'
                ? 'border-pink-500 text-pink-600 dark:text-pink-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>Grille Photos</span>
          </button>

          <button
            onClick={() => setActiveTab('groups')}
            className={`flex items-center gap-2 py-3 text-xs sm:text-sm font-bold border-b-2 transition ${
              activeTab === 'groups'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Groupes</span>
          </button>

          <button
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 py-3 text-xs sm:text-sm font-bold border-b-2 transition ${
              activeTab === 'saved'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Enregistrés</span>
          </button>

          {user.id === currentUser.id && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 py-3 text-xs sm:text-sm font-bold border-b-2 transition ${
                activeTab === 'settings'
                  ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <span>Sécurité & Export RGPD</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {userPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={currentUser}
              onReaction={onReaction}
              onRepost={onRepost}
              onBookmark={onBookmark}
              onVotePoll={onVotePoll}
              onAddComment={onAddComment}
            />
          ))}
        </div>
      )}

      {activeTab === 'grid' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Galerie Visuelle • Grille Médias
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {allMediaImages.map((imgUrl, i) => (
              <div
                key={i}
                onClick={() => onOpenLightbox && onOpenLightbox(imgUrl)}
                className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer bg-slate-100 dark:bg-slate-800"
              >
                <img src={imgUrl} alt="Photo" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white gap-2 font-bold text-xs">
                  <Heart className="w-4 h-4 fill-white" />
                  <span>Agrandir</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'groups' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {joinedGroups.map((g) => (
            <div key={g.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex items-center gap-3">
              <img src={g.coverImage} alt={g.name} className="w-12 h-12 rounded-xl object-cover" />
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm line-clamp-1">{g.name}</h4>
                <span className="text-xs text-slate-400">{(g?.membersCount ?? 0).toLocaleString()} membres</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="space-y-4">
          {bookmarkedPosts.length > 0 ? (
            bookmarkedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUser={currentUser}
                onReaction={onReaction}
                onRepost={onRepost}
                onBookmark={onBookmark}
                onVotePoll={onVotePoll}
                onAddComment={onAddComment}
              />
            ))
          ) : (
            <div className="p-8 text-center text-slate-400 text-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              Aucun élément enregistré pour le moment.
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Paramètres Réseau & Confidentialité</h3>
              <p className="text-xs text-slate-500">Gérez la confidentialité, la sécurité, le thème et les préférences de votre compte.</p>
            </div>
            {toastMessage && (
              <div className="px-3 py-1 bg-emerald-500 text-white font-bold text-xs rounded-xl animate-bounce shadow">
                {toastMessage}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Économiseur de données */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
                  <HardDrive className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Économiseur de données</h4>
                  <p className="text-[11px] text-slate-500">Réduit l'utilisation de la bande passante et des données mobiles.</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={dataSaver}
                  onChange={(e) => {
                    setDataSaver(e.target.checked);
                    showToast(e.target.checked ? 'Économiseur de données activé' : 'Économiseur désactivé');
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* 2. Confidentialité du compte */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Confidentialité du Compte</h4>
                  <p className="text-[11px] text-slate-500">{isPrivateAccount ? 'Compte Privé (Approbation requise)' : 'Compte Public (Visible de tous)'}</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPrivateAccount}
                  onChange={(e) => {
                    setIsPrivateAccount(e.target.checked);
                    showToast(e.target.checked ? 'Compte basculé en Privé' : 'Compte Public activé');
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            {/* 3. Archives des Stories & Posts */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
                  <Archive className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Archives & Éléments Masqués</h4>
                  <p className="text-[11px] text-slate-500">Consultez vos anciennes stories et publications archivées.</p>
                </div>
              </div>
              <button
                onClick={() => showToast('Archive consultée : 12 Stories enregistrées')}
                className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500 hover:text-slate-950 text-amber-600 font-bold text-xs rounded-xl transition"
              >
                Ouvrir l'Archive
              </button>
            </div>

            {/* 4. Certification & Badge Bleu */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-500">
                  <BadgeCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Certification & Badge Bleu Sainte Anne</h4>
                  <p className="text-[11px] text-slate-500">Obtenez la coche bleue de certification d'identité officielle.</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setMetaVerifiedApplied(true);
                  if (onOpenCertificationModal) onOpenCertificationModal();
                }}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl transition shadow"
              >
                {metaVerifiedApplied ? 'Demande Envoyée' : 'Demander Certification'}
              </button>
            </div>

            {/* 5. Amis Proches */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Star className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Amis Proches</h4>
                  <p className="text-[11px] text-slate-500">Partagez vos stories uniquement avec votre cercle restreint.</p>
                </div>
              </div>
              <button
                onClick={() => showToast('Liste Amis Proches mise à jour (4 amis autorisés)')}
                className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white text-emerald-600 font-bold text-xs rounded-xl transition"
              >
                Gérer la liste
              </button>
            </div>

            {/* 6. Masquer la Story */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500">
                  <EyeOff className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Masquer la Story</h4>
                  <p className="text-[11px] text-slate-500">Empêchez certains utilisateurs de voir vos stories ou directs.</p>
                </div>
              </div>
              <button
                onClick={() => showToast('Masquage configuré (0 membre masqué)')}
                className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-600 font-bold text-xs rounded-xl transition"
              >
                Configurer
              </button>
            </div>

            {/* 7. Contrôle des Commentaires */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Contrôle des Commentaires</h4>
                  <p className="text-[11px] text-slate-500">Qui peut commenter vos publications.</p>
                </div>
              </div>
              <select
                value={commentControl}
                onChange={(e) => {
                  setCommentControl(e.target.value as any);
                  showToast('Paramètre de commentaire enregistré');
                }}
                className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="all">Tout le monde</option>
                <option value="followers">Abonnés uniquement</option>
                <option value="friends">Amis proches</option>
              </select>
            </div>

            {/* 8. Langues */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-500">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Langue de l'application</h4>
                  <p className="text-[11px] text-slate-500">Sélectionnez la langue d'affichage.</p>
                </div>
              </div>
              <select
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value as any);
                  showToast(`Langue modifiée avec succès`);
                }}
                className="px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="fr">Français (RDC)</option>
                <option value="sw">Kiswahili</option>
                <option value="ln">Lingala</option>
                <option value="en">English</option>
              </select>
            </div>

            {/* 9. Signaler un problème */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-500/10 text-red-500">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Signaler un Problème</h4>
                  <p className="text-[11px] text-slate-500">Envoyez un rapport d'erreur technique aux fondateurs.</p>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(true)}
                className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 font-bold text-xs rounded-xl transition"
              >
                Signaler
              </button>
            </div>

            {/* 10. Suivre et inviter des amis */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-500">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Suivre & Inviter des Amis</h4>
                  <p className="text-[11px] text-slate-500">Partagez votre lien de profil ou votre QR Code.</p>
                </div>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  showToast('Lien d\'invitation copié dans le presse-papier !');
                }}
                className="px-3 py-1.5 bg-teal-500/10 hover:bg-teal-500 hover:text-white text-teal-600 font-bold text-xs rounded-xl transition"
              >
                Copier Lien
              </button>
            </div>

            {/* 11. Contenu mis en sourdine */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-slate-500/10 text-slate-500">
                  <VolumeX className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Contenus en Sourdine</h4>
                  <p className="text-[11px] text-slate-500">Gérez les comptes dont vous avez masqué les posts.</p>
                </div>
              </div>
              <button
                onClick={() => showToast('Aucun compte en sourdine')}
                className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
              >
                Consulter
              </button>
            </div>

            {/* 12. Comptes bloqués */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-slate-900/10 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                  <Ban className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">Comptes Bloqués</h4>
                  <p className="text-[11px] text-slate-500">Consultez la liste des personnes bloquées.</p>
                </div>
              </div>
              <button
                onClick={() => showToast('0 utilisateur bloqué')}
                className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
              >
                Liste Bloqués
              </button>
            </div>
          </div>

          {/* Core System Controls */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            {/* Theme Mode Toggle (Anti-Fatigue Oculaire) */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/10 dark:bg-indigo-500/10 text-amber-500 dark:text-indigo-400">
                  {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Thème Visuel App ({isDarkMode ? 'Mode Sombre' : 'Mode Clair'})
                  </h4>
                  <p className="text-xs text-slate-500">
                    Basculez manuellement entre le mode clair et le mode sombre pour réduire la fatigue oculaire.
                  </p>
                </div>
              </div>

              {onToggleDarkMode && (
                <button
                  onClick={onToggleDarkMode}
                  className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-extrabold rounded-xl transition shadow hover:opacity-90 flex items-center gap-2"
                >
                  {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
                  <span>Activer le mode {isDarkMode ? 'Clair' : 'Sombre'}</span>
                </button>
              )}
            </div>

            {/* 2FA Section */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">Double Authentification (2FA) & Sécurité</h4>
                <p className="text-xs text-slate-500">Protection renforcée par code PIN à 4 chiffres à la connexion.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={twoFAEnabled}
                  onChange={(e) => {
                    setTwoFAEnabled(e.target.checked);
                    showToast(e.target.checked ? '2FA activé' : '2FA désactivé');
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-500"></div>
              </label>
            </div>

            {/* Data Export (RGPD) */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">Exportation des Données (RGPD)</h4>
                <p className="text-xs text-slate-500">Téléchargez une copie complète de vos publications, messages et données personnelles en JSON.</p>
              </div>
              <button
                onClick={handleExportData}
                className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs rounded-xl transition shadow"
              >
                Exporter mes données
              </button>
            </div>

            {/* Déconnexion Section */}
            {onLogout && (
              <div className="p-4 bg-red-500/5 dark:bg-red-950/20 rounded-2xl border border-red-500/20 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-red-600 dark:text-red-400 flex items-center gap-1.5">
                    <LogOut className="w-4 h-4" /> Session & Déconnexion
                  </h4>
                  <p className="text-xs text-slate-500">Se déconnecter de votre compte et quitter la session active.</p>
                </div>
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition shadow flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Se déconnecter</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Report Problem Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">Signaler un Problème Technique</h3>
            </div>
            <p className="text-xs text-slate-500">
              Décrivez ce qui ne fonctionne pas sur votre appareil. Notre équipe technique examinera le rapport immédiatement.
            </p>
            <textarea
              rows={4}
              placeholder="Expliquez le problème ou l'erreur rencontrée..."
              value={reportMessage}
              onChange={(e) => setReportMessage(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl text-slate-900 dark:text-slate-100 outline-none focus:border-red-500"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowReportModal(false)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 font-bold text-xs rounded-xl text-slate-700 dark:text-slate-300"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setReportMessage('');
                  showToast('Rapport de problème envoyé avec succès aux administrateurs !');
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow"
              >
                Envoyer le Rapport
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Logout */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 mx-auto flex items-center justify-center">
              <LogOut className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">Confirmer la déconnexion</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Êtes-vous sûr de vouloir vous déconnecter de votre compte <span className="font-bold text-slate-800 dark:text-slate-200">@{user.username}</span> ?
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setShowLogoutConfirm(false);
                  if (onLogout) onLogout();
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition shadow"
              >
                Oui, déconnexion
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Quick Edit Banner & Bio Modal */}
      {showQuickEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-amber-500/10 via-sky-500/10 to-indigo-500/10 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500 text-slate-950 rounded-xl font-bold shadow-sm">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 dark:text-white">Édition Rapide du Profil</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Modifiez votre photo de couverture et votre bio en un clic</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowQuickEditModal(false);
                  setQuickCoverPreview(null);
                }}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Cover Image Preview & Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-sky-500" />
                  Photo de couverture
                </label>

                <div className="relative h-36 rounded-2xl overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center group">
                  {quickCoverPreview ? (
                    <img src={quickCoverPreview} alt="Aperçu couverture" className="w-full h-full object-cover" />
                  ) : user.coverImage ? (
                    <img src={user.coverImage} alt="Couverture actuelle" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-4">
                      <Camera className="w-8 h-8 text-slate-400 mx-auto mb-1" />
                      <span className="text-xs font-bold text-slate-500">Aucune photo de couverture</span>
                    </div>
                  )}

                  <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 backdrop-blur-xs transition flex flex-col items-center justify-center text-white cursor-pointer gap-1">
                    <Camera className="w-6 h-6 text-sky-400" />
                    <span className="text-xs font-bold">Changer la photo de couverture</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQuickCoverChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <label className="px-3.5 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/30 font-bold text-xs rounded-xl cursor-pointer transition inline-flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Choisir une image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQuickCoverChange}
                      className="hidden"
                    />
                  </label>
                  {quickCoverPreview && (
                    <button
                      type="button"
                      onClick={() => setQuickCoverPreview(user.coverImage || null)}
                      className="text-xs font-bold text-rose-500 hover:underline"
                    >
                      Réinitialiser
                    </button>
                  )}
                </div>
              </div>

              {/* Bio Textarea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Edit3 className="w-4 h-4 text-amber-500" />
                    Bio personnelle
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {bioInput.length} caractères
                  </span>
                </div>

                <textarea
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  rows={4}
                  placeholder="Écrivez une brève présentation, vos passions ou vos informations de classe..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition resize-none"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setShowQuickEditModal(false);
                  setQuickCoverPreview(null);
                }}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 font-bold text-xs rounded-xl text-slate-700 dark:text-slate-200 transition"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveQuickEdit}
                className="px-5 py-2 bg-gradient-to-r from-amber-500 via-sky-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95"
              >
                <Check className="w-4 h-4" />
                Enregistrer les modifications
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
