import React, { useState } from 'react';
import { Group, User } from '../types';
import {
  Users,
  Plus,
  ShieldCheck,
  Check,
  MessageSquare,
  Send,
  Image as ImageIcon,
  ArrowLeft,
  Share2,
  Bell,
  Sparkles,
  FileText,
  UserPlus,
  Globe,
  Radio,
} from 'lucide-react';
import { soundFx } from '../utils/sound';

interface GroupPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  image?: string;
  time: string;
  likes: number;
  commentsCount: number;
  liked?: boolean;
}

interface GroupChatMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  time: string;
  isMe?: boolean;
}

interface GroupsViewProps {
  groups: Group[];
  currentUser?: User;
  onToggleJoin: (groupId: string) => void;
  onCreateGroup?: (name: string, category: string, description: string, coverImage?: string) => void;
  onOpenChatWithUser?: (user: User) => void;
}

const SAMPLE_GROUP_POSTS: Record<string, GroupPost[]> = {
  g1: [
    {
      id: 'gp1',
      authorName: 'Kevin Mugisho',
      authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      content: 'Bienvenue dans le Club des Développeurs & Robotique de Bukavu ! Postez vos projets, questions et réalisations ici. 🚀',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
      time: 'Il y a 10 min',
      likes: 12,
      commentsCount: 3,
    },
    {
      id: 'gp2',
      authorName: 'Ir. Gloire',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      content: 'Schéma de câblage régulateur de tension 12V -> 5V dispo pour les travaux pratiques d\'électricité.',
      time: 'Il y a 1h',
      likes: 8,
      commentsCount: 1,
    },
  ],
};

const SAMPLE_GROUP_CHATS: Record<string, GroupChatMessage[]> = {
  g1: [
    {
      id: 'gc1',
      senderName: 'Kevin Mugisho',
      senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      text: 'Salut à tous les membres du groupe ! Qui est disponible pour la session de TP cet après-midi ?',
      time: '14:20',
    },
    {
      id: 'gc2',
      senderName: 'Espoir Bukavu',
      senderAvatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
      text: 'Présent ! Je ramène les cartes Arduino et les breadboards 👍',
      time: '14:22',
    },
  ],
};

const SAMPLE_GROUP_MEMBERS = [
  { id: 'u1', name: 'Kevin Mugisho', role: 'Fondateur du Groupe', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
  { id: 'u2', name: 'Ir. Gloire', role: 'Modérateur', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' },
  { id: 'u3', name: 'Espoir Bukavu', role: 'Membre Actif', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80' },
  { id: 'u4', name: 'Aline Musole', role: 'Membre', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80' },
];

export const GroupsView: React.FC<GroupsViewProps> = ({
  groups,
  currentUser,
  onToggleJoin,
  onCreateGroup,
  onOpenChatWithUser,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('Tous');
  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [groupTab, setGroupTab] = useState<'feed' | 'chat' | 'members'>('feed');

  // Group Workspace state
  const [groupPosts, setGroupPosts] = useState<Record<string, GroupPost[]>>(SAMPLE_GROUP_POSTS);
  const [groupChats, setGroupChats] = useState<Record<string, GroupChatMessage[]>>(SAMPLE_GROUP_CHATS);
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');

  // Create Group Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupCategory, setGroupCategory] = useState('Technologie & Code');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupCover, setGroupCover] = useState<string>('');

  const categories = ['Tous', 'Technologie & Code', 'Art & Photographie', 'Sports & Nature', 'Business'];

  const filteredGroups = activeCategory === 'Tous'
    ? groups
    : groups.filter((g) => g.category === activeCategory);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || !groupDesc.trim()) return;
    if (onCreateGroup) {
      onCreateGroup(groupName, groupCategory, groupDesc, groupCover);
    }
    setGroupName('');
    setGroupDesc('');
    setGroupCover('');
    setShowCreateModal(false);
    soundFx.playSend();
  };

  const handleCreateGroupPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() && !newPostImage || !activeGroup) return;

    const post: GroupPost = {
      id: `gp_${Date.now()}`,
      authorName: currentUser ? currentUser.name : 'Kevin Mugisho',
      authorAvatar: currentUser ? currentUser.avatar : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      content: newPostText.trim(),
      image: newPostImage || undefined,
      time: 'À l\'instant',
      likes: 0,
      commentsCount: 0,
    };

    setGroupPosts((prev) => ({
      ...prev,
      [activeGroup.id]: [post, ...(prev[activeGroup.id] || [])],
    }));

    setNewPostText('');
    setNewPostImage(null);
    soundFx.playSend();
  };

  const handleSendGroupChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeGroup) return;

    const msg: GroupChatMessage = {
      id: `gc_${Date.now()}`,
      senderName: currentUser ? currentUser.name : 'Kevin Mugisho',
      senderAvatar: currentUser ? currentUser.avatar : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
    };

    setGroupChats((prev) => ({
      ...prev,
      [activeGroup.id]: [...(prev[activeGroup.id] || []), msg],
    }));

    setChatInput('');
    soundFx.playSend();
  };

  const handleLikeGroupPost = (postId: string) => {
    if (!activeGroup) return;
    setGroupPosts((prev) => ({
      ...prev,
      [activeGroup.id]: (prev[activeGroup.id] || []).map((p) =>
        p.id === postId
          ? { ...p, likes: p.liked ? p.likes - 1 : p.likes + 1, liked: !p.liked }
          : p
      ),
    }));
    soundFx.playLike();
  };

  // IF AN ACTIVE GROUP WORKSPACE IS OPEN:
  if (activeGroup) {
    const currentPosts = groupPosts[activeGroup.id] || [];
    const currentChats = groupChats[activeGroup.id] || [];

    return (
      <div className="w-full space-y-4 animate-in fade-in">
        {/* Group Header Banner */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm relative">
          <div className="relative h-44 sm:h-52 overflow-hidden">
            <img src={activeGroup.coverImage} alt={activeGroup.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-between p-4 sm:p-6">
              <button
                type="button"
                onClick={() => setActiveGroup(null)}
                className="self-start px-3 py-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full text-xs font-bold backdrop-blur-md flex items-center gap-1.5 transition border border-white/20"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Tous les groupes</span>
              </button>

              <div className="text-white">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-600 text-white shadow-sm inline-block mb-1">
                  {activeGroup.category}
                </span>
                <h1 className="text-xl sm:text-2xl font-black drop-shadow">{activeGroup.name}</h1>
                <p className="text-xs text-slate-200 line-clamp-2 max-w-xl mt-1">{activeGroup.description}</p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4 text-indigo-500" />
                {(activeGroup?.membersCount ?? 0).toLocaleString()} membres
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                {activeGroup.privacy}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleJoin(activeGroup.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  activeGroup.isJoined
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
                }`}
              >
                {activeGroup.isJoined ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Vous êtes membre</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Rejoindre le Groupe</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Group Tabs */}
          <div className="flex border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4">
            <button
              type="button"
              onClick={() => setGroupTab('feed')}
              className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
                groupTab === 'feed'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Publications ({currentPosts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setGroupTab('chat')}
              className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
                groupTab === 'chat'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
              <span>Chat du Groupe</span>
            </button>

            <button
              type="button"
              onClick={() => setGroupTab('members')}
              className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
                groupTab === 'members'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Membres ({SAMPLE_GROUP_MEMBERS.length})</span>
            </button>
          </div>
        </div>

        {/* TAB 1: GROUP FEED */}
        {groupTab === 'feed' && (
          <div className="space-y-4">
            {/* Create Post in Group */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Publier dans {activeGroup.name}
              </h3>
              <form onSubmit={handleCreateGroupPost} className="space-y-3">
                <textarea
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  placeholder={`Partagez une idée ou une question avec les membres de ${activeGroup.name}...`}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  rows={3}
                />

                {newPostImage && (
                  <div className="relative h-36 rounded-xl overflow-hidden border border-indigo-500">
                    <img src={newPostImage} alt="Attachement" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setNewPostImage(null)}
                      className="absolute top-2 right-2 p-1 bg-black/70 text-white rounded-full"
                    >
                      ✕
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline">
                    <ImageIcon className="w-4 h-4" />
                    <span>Ajouter une photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            if (evt.target?.result) setNewPostImage(evt.target.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publier</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Posts List */}
            {currentPosts.map((post) => (
              <div key={post.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex items-center gap-3">
                  <img src={post.authorAvatar} alt={post.authorName} className="w-9 h-9 rounded-full object-cover" />
                  <div>
                    <span className="font-bold text-sm text-slate-900 dark:text-slate-100 block">{post.authorName}</span>
                    <span className="text-[11px] text-slate-400">{post.time}</span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{post.content}</p>

                {post.image && (
                  <img src={post.image} alt="post media" className="w-full max-h-80 object-cover rounded-xl border border-slate-200 dark:border-slate-800" />
                )}

                <div className="flex items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-500">
                  <button
                    type="button"
                    onClick={() => handleLikeGroupPost(post.id)}
                    className={`flex items-center gap-1 transition ${post.liked ? 'text-indigo-600' : 'hover:text-indigo-500'}`}
                  >
                    👍 {post.likes} J'aime
                  </button>
                  <button type="button" className="flex items-center gap-1 hover:text-indigo-500">
                    💬 {post.commentsCount} Commentaires
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: GROUP LIVE CHAT */}
        {groupTab === 'chat' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col h-[500px]">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
                Discussion en direct - {activeGroup.name}
              </span>
              <span className="text-[11px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">En ligne</span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-3 my-2">
              {currentChats.map((msg) => (
                <div key={msg.id} className={`flex items-start gap-2 ${msg.isMe ? 'flex-row-reverse' : ''}`}>
                  <img src={msg.senderAvatar} alt={msg.senderName} className="w-7 h-7 rounded-full object-cover" />
                  <div className={`max-w-[80%] rounded-2xl p-3 text-xs ${msg.isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none'}`}>
                    <span className="font-bold block text-[10px] opacity-80 mb-0.5">{msg.senderName} • {msg.time}</span>
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendGroupChatMessage} className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Écrire un message au groupe..."
                className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
              <button type="submit" className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow transition">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: GROUP MEMBERS */}
        {groupTab === 'members' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Membres du groupe</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SAMPLE_GROUP_MEMBERS.map((m) => (
                <div key={m.id} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img src={m.avatar} alt={m.name} className="w-9 h-9 rounded-full object-cover" />
                    <div>
                      <span className="font-bold text-xs text-slate-900 dark:text-slate-100 block">{m.name}</span>
                      <span className="text-[10px] text-indigo-500 font-semibold">{m.role}</span>
                    </div>
                  </div>
                  {onOpenChatWithUser && (
                    <button
                      type="button"
                      onClick={() => onOpenChatWithUser({ id: m.id, name: m.name, username: m.name.toLowerCase().replace(' ', '_'), avatar: m.avatar, verified: true })}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow transition"
                    >
                      Écrire
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // DEFAULT GROUPS LIST VIEW
  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Groupes & Clubs
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold">
                Sainte Anne
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Cliquez sur un groupe pour voir les publications, écrire des messages et discuter avec les membres.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow transition"
          >
            <Plus className="w-4 h-4" />
            <span>Créer un groupe</span>
          </button>
        </div>

        {/* Categories pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Group Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredGroups.map((group) => (
          <div
            key={group.id}
            onClick={() => setActiveGroup(group)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between hover:border-indigo-400 dark:hover:border-indigo-600 transition cursor-pointer group/card"
          >
            {/* Cover Image */}
            <div className="relative h-32 overflow-hidden">
              <img
                src={group.coverImage}
                alt={group.name}
                className="w-full h-full object-cover group-hover/card:scale-105 transition duration-300"
              />
              <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>{group.privacy}</span>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  {group.category}
                </span>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base line-clamp-1 mt-0.5 group-hover/card:text-indigo-500 transition">
                  {group.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-1">
                  {group.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-500">
                  👥 {(group?.membersCount ?? 0).toLocaleString()} membres
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleJoin(group.id);
                  }}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                    group.isJoined
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow'
                  }`}
                >
                  {group.isJoined ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Entrer dans le Groupe</span>
                    </>
                  ) : (
                    <span>Rejoindre</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Create Group */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
              Créer un nouveau Groupe d'Étude
            </h3>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Nom du groupe
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Club des Créateurs AI Bukavu..."
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Catégorie
                </label>
                <select
                  value={groupCategory}
                  onChange={(e) => setGroupCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                >
                  {categories.filter((c) => c !== 'Tous').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Quel est l'objectif de ce groupe ?"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  Image de couverture (Galerie)
                </label>
                <label className="flex items-center justify-center gap-2 px-3 py-2 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs font-bold cursor-pointer transition">
                  <span>📁 Choisir une photo depuis la Galerie</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                          if (evt.target?.result) {
                            setGroupCover(evt.target.result as string);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />
                </label>
                {groupCover && (
                  <div className="mt-2 relative h-28 rounded-xl overflow-hidden border border-indigo-500">
                    <img src={groupCover} alt="Couverture" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-md"
                >
                  Créer le groupe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
