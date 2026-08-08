import React, { useState, useEffect } from 'react';
import { User, Post, PostType, Group } from '../types';
import { checkContentModeration } from '../utils/moderation';
import {
  X,
  Image,
  Camera,
  BarChart2,
  Smile,
  Globe,
  Users,
  Lock,
  Sparkles,
  CheckCircle2,
  Bold,
  Italic,
  List,
  Code,
  Link,
  Save,
  Trash2,
  AlertTriangle,
  Video,
  FileText,
  UploadCloud,
  Film,
} from 'lucide-react';

interface CreatePostModalProps {
  currentUser: User;
  onClose: () => void;
  onSubmitPost: (newPost: Partial<Post>) => void;
  groups?: Group[];
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  currentUser,
  onClose,
  onSubmitPost,
  groups = [],
}) => {
  const defaultGroups = groups.length > 0
    ? groups
    : [
        { id: 'g1', name: 'Développeurs & Créatifs Web France 💻' },
        { id: 'g2', name: 'Atelier Électronique & ESP32 Sainte Anne ⚡' },
        { id: 'g3', name: 'Bâtiment & Génie Civil 🏗️' },
      ];

  const [content, setContent] = useState(() => {
    return localStorage.getItem('sa_post_draft') || '';
  });
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [currentMediaInput, setCurrentMediaInput] = useState('');
  const [audience, setAudience] = useState<'Public' | 'Amis' | 'Groupe'>('Public');
  const [selectedGroup, setSelectedGroup] = useState<string>(
    defaultGroups[0]?.name || 'Développeurs & Créatifs Web France 💻'
  );
  
  // Poll state
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['Option 1', 'Option 2']);

  // Mood
  const [selectedFeeling, setSelectedFeeling] = useState<string | null>(null);

  // Homework & Technical Subject attributes
  const [subject, setSubject] = useState<string>('Électronique');
  const [postTitle, setPostTitle] = useState<string>('');
  const [isDevoir, setIsDevoir] = useState<boolean>(false);
  const [dueDate, setDueDate] = useState<string>('');

  const feelings = ['😊 Heureux', '🚀 Motivé', '☕️ En pause café', '💡 Créatif', '🏔️ En aventure'];

  // Autosave draft
  useEffect(() => {
    if (content) {
      localStorage.setItem('sa_post_draft', content);
    } else {
      localStorage.removeItem('sa_post_draft');
    }
  }, [content]);

  const insertFormatting = (prefix: string, suffix: string = '') => {
    setContent((prev) => `${prev}${prefix}${suffix}`);
  };

  const handleAddMedia = () => {
    if (currentMediaInput.trim()) {
      setMediaUrls([...mediaUrls, currentMediaInput.trim()]);
      setCurrentMediaInput('');
    }
  };

  const handleRemoveMedia = (index: number) => {
    setMediaUrls(mediaUrls.filter((_, i) => i !== index));
  };

  const handlePollOptionChange = (index: number, val: string) => {
    const updated = [...pollOptions];
    updated[index] = val;
    setPollOptions(updated);
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, `Option ${pollOptions.length + 1}`]);
    }
  };

  const handleClearDraft = () => {
    setContent('');
    localStorage.removeItem('sa_post_draft');
  };

  const [moderationError, setModerationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModerationError(null);
    if (!content.trim() && mediaUrls.length === 0 && !pollQuestion) return;

    // Content Safety Moderation check
    const modCheck = checkContentModeration(`${postTitle} ${content} ${pollQuestion}`);
    if (!modCheck.isClean) {
      setModerationError(modCheck.reason || 'Contenu signalé par le filtre de sécurité.');
      return;
    }

    let postType: PostType = 'microblog';
    if (mediaUrls.length > 0) postType = 'media';
    if (showPoll && pollQuestion) postType = 'poll';
    if (audience === 'Groupe') postType = 'group_post';

    const hashtags = content.match(/#[a-zA-Z0-9_]+/g)?.map((tag) => tag.replace('#', '')) || [];

    const newPostData: Partial<Post> = {
      type: postType,
      author: currentUser,
      createdAt: "À l'instant",
      title: postTitle.trim() || undefined,
      subject: subject || 'Général',
      isDevoir,
      dueDate: isDevoir && dueDate ? dueDate : undefined,
      content: selectedFeeling ? `${content} (${selectedFeeling})` : content,
      mediaUrl: mediaUrls.length > 0 ? mediaUrls : undefined,
      hashtags,
      groupName: audience === 'Groupe' ? selectedGroup : undefined,
      poll: showPoll && pollQuestion ? {
        id: `poll_${Date.now()}`,
        question: pollQuestion,
        options: pollOptions.filter(o => o.trim()).map((o, idx) => ({
          id: `opt_${idx}`,
          text: o,
          votes: 0,
        })),
        totalVotes: 0,
      } : undefined,
      reactions: { like: 1, love: 0, haha: 0, wow: 0, sad: 0, angry: 0 },
      userReaction: 'like',
      commentsCount: 0,
      repostsCount: 0,
      comments: [],
      viewsCount: 1,
    };

    onSubmitPost(newPostData);
    localStorage.removeItem('sa_post_draft');
    onClose();
  };

  const maxChars = 280;
  const charsRemaining = maxChars - content.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg">
              Créer une publication
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {content && (
              <button
                type="button"
                onClick={handleClearDraft}
                className="text-xs text-red-500 hover:underline flex items-center gap-1 font-semibold"
                title="Effacer le brouillon"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Brouillon</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {moderationError && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-xs text-red-600 dark:text-red-400 font-semibold animate-shake">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-500" />
              <span>{moderationError}</span>
            </div>
          )}
          {/* User & Audience */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <div>
                <div className="flex items-center gap-1 font-semibold text-slate-900 dark:text-slate-100 text-sm">
                  {currentUser.name}
                  {currentUser.verified && <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />}
                </div>

                {/* Audience dropdown */}
                <div className="flex items-center gap-1 mt-0.5">
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value as any)}
                    className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 focus:outline-none"
                  >
                    <option value="Public">🌐 Public</option>
                    <option value="Amis">👥 Amis uniquement</option>
                    <option value="Groupe">🏢 Groupe d'entraide</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Character counter circle */}
            <div className="flex items-center gap-1.5 text-xs font-mono">
              <span className={charsRemaining < 20 ? 'text-red-500 font-bold' : 'text-slate-400'}>
                {charsRemaining} car.
              </span>
            </div>
          </div>

          {/* Group selection if audience === Groupe */}
          {audience === 'Groupe' && (
            <div className="bg-indigo-50 dark:bg-indigo-950/40 p-3 rounded-xl border border-indigo-200 dark:border-indigo-800/60 text-xs">
              <label className="block text-indigo-900 dark:text-indigo-200 font-semibold mb-1">
                Choisir le groupe de destination :
              </label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 p-2 rounded-lg border border-indigo-200 dark:border-indigo-700 font-medium"
              >
                {defaultGroups.map((grp) => (
                  <option key={grp.id} value={grp.name}>
                    {grp.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Technical Subject & Title Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1 uppercase">Matière / Catégorie</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="Électronique">🔌 Électronique</option>
                <option value="Bâtiment">🧱 Bâtiment</option>
                <option value="Électricité">⚡ Électricité</option>
                <option value="Général">⚙️ Général</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1 uppercase">Titre (Optionnel)</label>
              <input
                type="text"
                placeholder="ex: Schéma Arduino / Devoir Câblage"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-2 rounded-xl border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          {/* Rich Text Toolbar */}
          <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <span className="text-[10px] font-bold uppercase text-slate-400 px-1">Mise en forme :</span>
            <button
              type="button"
              onClick={() => insertFormatting('**', '**')}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300 font-bold"
              title="Gras (**texte**)"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('*', '*')}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300 italic"
              title="Italique (*texte*)"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('\n• ')}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
              title="Liste à puces"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('```\n', '\n```')}
              className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
              title="Bloc de code"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Text Area */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="Quoi de neuf ? Partagez vos idées, schémas, actualités ou exercices... #Hashtags"
            className="w-full bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm sm:text-base p-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
          />

          {/* Selected Mood/Feeling Badge */}
          {selectedFeeling && (
            <div className="flex items-center gap-2 text-xs bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-3 py-1.5 rounded-full border border-amber-200 dark:border-amber-800">
              <span>Humeur : {selectedFeeling}</span>
              <button
                type="button"
                onClick={() => setSelectedFeeling(null)}
                className="hover:text-amber-900 font-bold ml-auto"
              >
                ×
              </button>
            </div>
          )}

          {/* Media File Upload & Camera Capture & Documents / Heavy Videos (Up to 2GB) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition">
                <Image className="w-4 h-4 text-sky-500" />
                <span>Photos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = (e.target.files ? Array.from(e.target.files) : []) as File[];
                    files.forEach((file: File) => {
                      const objectUrl = URL.createObjectURL(file);
                      setMediaUrls((prev) => [...prev, objectUrl]);
                    });
                  }}
                  className="hidden"
                />
              </label>

              <label className="flex items-center gap-1.5 px-3 py-2 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 rounded-xl text-xs font-bold cursor-pointer transition">
                <Video className="w-4 h-4 text-purple-500" />
                <span>Vidéo HD (jusqu'à 2 GB)</span>
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  onChange={(e) => {
                    const files = (e.target.files ? Array.from(e.target.files) : []) as File[];
                    files.forEach((file: File) => {
                      const objectUrl = URL.createObjectURL(file);
                      setMediaUrls((prev) => [...prev, objectUrl]);
                    });
                  }}
                  className="hidden"
                />
              </label>

              <label className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-xs font-bold cursor-pointer transition">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>Document / PDF (1 à 2 GB)</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.apk,.cad,.dwg"
                  multiple
                  onChange={(e) => {
                    const files = (e.target.files ? Array.from(e.target.files) : []) as File[];
                    files.forEach((file: File) => {
                      const objectUrl = URL.createObjectURL(file);
                      // Attach formatted filename & size into query string or objectUrl wrapper
                      const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
                      const sizeStr = file.size >= 1024 * 1024 * 1024
                        ? `${(file.size / (1024 * 1024 * 1024)).toFixed(2)} GB`
                        : `${sizeInMB} MB`;
                      const docRef = `${objectUrl}#doc=${encodeURIComponent(file.name)}&size=${encodeURIComponent(sizeStr)}`;
                      setMediaUrls((prev) => [...prev, docRef]);
                    });
                  }}
                  className="hidden"
                />
              </label>

              <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition">
                <Camera className="w-4 h-4 text-indigo-500" />
                <span>Caméra</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  capture="environment"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const objectUrl = URL.createObjectURL(file);
                      setMediaUrls((prev) => [...prev, objectUrl]);
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                placeholder="Ou coller une URL de fichier/vidéo/image (https://...)"
                value={currentMediaInput}
                onChange={(e) => setCurrentMediaInput(e.target.value)}
                className="flex-1 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddMedia}
                className="px-3 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl"
              >
                Ajouter
              </button>
            </div>

            {/* Media Thumbnails / File Cards */}
            {mediaUrls.length > 0 && (
              <div className="flex gap-2 overflow-x-auto py-2">
                {mediaUrls.map((url, i) => {
                  const isVideo = url.includes('.mp4') || url.includes('.webm') || url.includes('.mov') || url.startsWith('blob:') && !url.includes('#doc=') || url.startsWith('data:video');
                  const isDoc = url.includes('#doc=') || url.endsWith('.pdf') || url.endsWith('.zip');
                  
                  // Extract doc title & size if present
                  let docName = 'Fichier Document';
                  let docSize = '';
                  if (url.includes('#doc=')) {
                    try {
                      const hashParams = new URLSearchParams(url.split('#')[1] || '');
                      docName = hashParams.get('doc') || 'Fichier Document';
                      docSize = hashParams.get('size') || '';
                    } catch (e) {
                      docName = 'Fichier Document';
                    }
                  }

                  return (
                    <div key={i} className="relative rounded-xl overflow-hidden flex-shrink-0 group border border-slate-200 dark:border-slate-700 bg-slate-900 text-white min-w-[110px] h-24 flex items-center justify-center p-2">
                      {isDoc ? (
                        <div className="flex flex-col items-center justify-center text-center space-y-1 w-full px-1">
                          <FileText className="w-7 h-7 text-emerald-400" />
                          <span className="text-[10px] font-bold truncate max-w-[95px] block">{docName}</span>
                          {docSize && <span className="text-[9px] text-emerald-300 font-mono">{docSize}</span>}
                        </div>
                      ) : isVideo ? (
                        <div className="w-full h-full relative flex items-center justify-center bg-black">
                          <video src={url.split('#')[0]} className="w-full h-full object-cover opacity-70" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Film className="w-6 h-6 text-purple-400 drop-shadow" />
                          </div>
                        </div>
                      ) : (
                        <img src={url} alt="Aperçu media" className="w-full h-full object-cover" />
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveMedia(i)}
                        className="absolute top-1 right-1 p-1 bg-black/75 text-white rounded-full hover:bg-red-600 transition z-10"
                        title="Retirer le fichier"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Poll Section */}
          {showPoll && (
            <div className="bg-sky-50 dark:bg-sky-950/40 p-3 rounded-xl border border-sky-200 dark:border-sky-800/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-800 dark:text-sky-300 uppercase">
                  Sondage Interactif
                </span>
                <button
                  type="button"
                  onClick={() => setShowPoll(false)}
                  className="text-xs text-sky-600 hover:underline"
                >
                  Supprimer
                </button>
              </div>

              <input
                type="text"
                placeholder="Question du sondage..."
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 text-xs p-2 rounded-lg border border-sky-200 dark:border-sky-700"
              />

              {pollOptions.map((opt, i) => (
                <input
                  key={i}
                  type="text"
                  placeholder={`Option ${i + 1}`}
                  value={opt}
                  onChange={(e) => handlePollOptionChange(i, e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-700"
                />
              ))}

              {pollOptions.length < 5 && (
                <button
                  type="button"
                  onClick={handleAddPollOption}
                  className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline pt-1"
                >
                  + Ajouter une option
                </button>
              )}
            </div>
          )}

          {/* Feature Quick Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-slate-500">
              <button
                type="button"
                onClick={() => setShowPoll(!showPoll)}
                className={`p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition ${
                  showPoll ? 'text-sky-500 bg-sky-50 dark:bg-sky-950/40' : ''
                }`}
                title="Créer un sondage"
              >
                <BarChart2 className="w-5 h-5" />
              </button>

              <div className="relative group">
                <button
                  type="button"
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition"
                  title="Ajouter une humeur"
                >
                  <Smile className="w-5 h-5" />
                </button>
                <div className="hidden group-hover:flex absolute bottom-full left-0 mb-2 bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 rounded-xl p-2 gap-1 z-30">
                  {feelings.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSelectedFeeling(f)}
                      className="text-xs px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md whitespace-nowrap"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!content.trim() && mediaUrls.length === 0 && !pollQuestion}
              className="px-6 py-2 bg-gradient-to-r from-sky-500 via-indigo-600 to-pink-500 text-white font-bold text-sm rounded-full shadow-md hover:opacity-95 disabled:opacity-40 transition"
            >
              Publier
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
