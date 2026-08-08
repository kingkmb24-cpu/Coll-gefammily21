import React, { useState } from 'react';
import { User } from '../types';
import { Megaphone, Plus, Bell, Calendar, ShieldCheck, Download, Share2, Pin, BookOpen, AlertCircle, FileText, CheckCircle2, Lock, Calculator, Clock, Award, Check } from 'lucide-react';

export interface SchoolAnnouncement {
  id: string;
  title: string;
  category: 'examen' | 'frais' | 'communique' | 'evenement';
  content: string;
  date: string;
  author: string;
  isImportant?: boolean;
  attachmentUrl?: string;
}

interface SchoolInfoViewProps {
  currentUser: User;
}

const initialAnnouncements: SchoolAnnouncement[] = [
  {
    id: 'sch_1',
    title: 'Communique Officiel : Calendrier des Examens du 2eme Semestre',
    category: 'examen',
    content: "Chers élèves et parents, les examens de fin de trimestre débuteront ce lundi à 07h30 précises. Veuillez vous assurer que vos fiches d'accès sont en règle.",
    date: 'Aujourd\'hui à 08:30',
    author: 'Direction Complète - Kev Mugisho (Fondateur)',
    isImportant: true,
  },
  {
    id: 'sch_2',
    title: 'Modalités de Paiement des Frais Scolaires & Informatique',
    category: 'frais',
    content: 'Un rappel est adressé à tous les élèves des sections Techniques et Scientifiques de régulariser la deuxième tranche des frais auprès de la comptabilité.',
    date: 'Hier à 14:15',
    author: 'Comptabilité school anne13',
    isImportant: false,
  },
  {
    id: 'sch_3',
    title: 'Journée Culturelle et Présentation des Projets Web & Mobile',
    category: 'evenement',
    content: 'Tous les clubs (Atelier Tech, Théâtre, Musique) présenteront leurs travaux dans la grande salle ce samedi à partir de 10h00.',
    date: '28 Juillet 2026',
    author: 'Direction des Activités',
    isImportant: true,
  },
];

export const SchoolInfoView: React.FC<SchoolInfoViewProps> = ({ currentUser }) => {
  const [announcements, setAnnouncements] = useState<SchoolAnnouncement[]>(initialAnnouncements);
  const [filter, setFilter] = useState<'all' | 'examen' | 'frais' | 'communique' | 'evenement' | 'calculator' | 'schedule'>('all');
  const [showPublishModal, setShowPublishModal] = useState(false);

  // Grade Calculator State
  const [notes, setNotes] = useState<{ [key: string]: number }>({
    electronique: 42,
    maths: 34,
    francais: 24,
    physique: 32,
    informatique: 38,
  });

  const maxNotes: { [key: string]: number } = {
    electronique: 50,
    maths: 40,
    francais: 30,
    physique: 40,
    informatique: 40,
  };

  const totalObtenu = (Object.values(notes) as number[]).reduce((a: number, b: number) => a + (Number(b) || 0), 0);
  const totalMax = (Object.values(maxNotes) as number[]).reduce((a: number, b: number) => a + b, 0);
  const pourcentage = Math.round((totalObtenu / totalMax) * 100);

  // New announcement form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'examen' | 'frais' | 'communique' | 'evenement'>('communique');
  const [content, setContent] = useState('');
  const [isImportant, setIsImportant] = useState(false);

  const filteredAnnouncements = announcements.filter(
    (a) => filter === 'all' || a.category === filter
  );

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newAnno: SchoolAnnouncement = {
      id: `sch_${Date.now()}`,
      title: title.trim(),
      category,
      content: content.trim(),
      date: 'À l\'instant',
      author: `${currentUser.name} (${currentUser.isOwner ? 'Propriétaire Direct' : 'Administration'})`,
      isImportant,
    };

    setAnnouncements([newAnno, ...announcements]);
    setTitle('');
    setContent('');
    setShowPublishModal(false);
  };

  return (
    <div className="w-full space-y-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-sky-600 to-purple-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-white/20 backdrop-blur-md text-white text-[11px] font-black uppercase tracking-wider rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                Communiqués Officiels
              </span>
              <span className="text-xs text-sky-200">school anne13</span>
            </div>
            <h2 className="text-2xl font-black">Informations & Notes Directives</h2>
            <p className="text-xs text-sky-100 max-w-xl mt-1">
              Retrouvez ici tous les communiqués scolaires, plannings d'examens, avis de frais et activités officielles.
            </p>
          </div>

          {/* Only Owner Can Publish */}
          {currentUser.isOwner ? (
            <button
              onClick={() => setShowPublishModal(true)}
              className="px-4 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg transition flex items-center justify-center gap-2 shrink-0"
            >
              <Plus className="w-5 h-5" />
              <span>Publier une Information</span>
            </button>
          ) : (
            <div className="px-3.5 py-2 bg-white/10 backdrop-blur-md rounded-2xl text-xs text-sky-100 border border-white/20 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-300" />
              <span>Publication réservée au Propriétaire Admin</span>
            </div>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          { id: 'all', label: 'Toutes les Infos', icon: BookOpen },
          { id: 'communique', label: 'Communiqués', icon: Megaphone },
          { id: 'examen', label: 'Examens', icon: Calendar },
          { id: 'frais', label: 'Frais Scolaires', icon: FileText },
          { id: 'evenement', label: 'Événements', icon: Bell },
          { id: 'calculator', label: 'Calculateur de Moyenne', icon: Calculator },
          { id: 'schedule', label: 'Horaire des Cours', icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition whitespace-nowrap border ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {filter === 'calculator' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs rounded-full uppercase">
                Outil Académique
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                Calculateur de Moyenne & Pourcentage Trimester
              </h3>
              <p className="text-xs text-slate-500">
                Saisissez vos cotes obtenues sur les maxis généraux pour calculer automatiquement votre mention.
              </p>
            </div>
            <div className="text-right bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-3 rounded-2xl">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 block">Total Général</span>
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {totalObtenu} / {totalMax}
              </span>
              <span className={`text-xs font-black block mt-0.5 ${pourcentage >= 70 ? 'text-emerald-500' : pourcentage >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                {pourcentage}% — {pourcentage >= 80 ? 'Grande Distinction 🎉' : pourcentage >= 70 ? 'Distinction ✨' : pourcentage >= 50 ? 'Satisfaction 👍' : 'Ajourné ⚠️'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { id: 'electronique', name: 'Électronique & Schémas', max: 50 },
              { id: 'maths', name: 'Mathématiques & Analyse', max: 40 },
              { id: 'francais', name: 'Français & Dissertations', max: 30 },
              { id: 'physique', name: 'Physique & Électricité', max: 40 },
              { id: 'informatique', name: 'Informatique & Algorithmique', max: 40 },
            ].map((subject) => (
              <div key={subject.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{subject.name}</span>
                  <span className="text-[11px] font-mono text-slate-400">Max : {subject.max}</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={subject.max}
                    value={notes[subject.id] || 0}
                    onChange={(e) =>
                      setNotes({ ...notes, [subject.id]: Math.min(subject.max, Math.max(0, Number(e.target.value))) })
                    }
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                  <span className="text-xs text-slate-400 font-bold">/ {subject.max}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : filter === 'schedule' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Horaire Hebdomadaire Officiel</h3>
              <p className="text-xs text-slate-500">Section Technique & Scientifique Atelier Sainte Anne</p>
            </div>
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-xs rounded-full">
              Semestre en cours
            </span>
          </div>

          <div className="space-y-3">
            {[
              { day: 'Lundi', hours: '07h30 - 12h30', title: 'Électronique Industrielle & TP Laboratoire', teacher: 'Prof. Kakule' },
              { day: 'Mardi', hours: '07h30 - 13h00', title: 'Mathématiques Supérieures & Programmation Web', teacher: 'Prof. Kavira' },
              { day: 'Mercredi', hours: '07h30 - 12h00', title: 'Physique Appliquée & Électricité Bâtiment', teacher: 'Prof. Kambale' },
              { day: 'Jeudi', hours: '07h30 - 12h30', title: 'Dessin Technique & Télécommunications', teacher: 'Prof. Masika' },
              { day: 'Vendredi', hours: '07h30 - 13h00', title: 'Atelier Pratique & Réseaux Informatiques', teacher: 'Kev Mugisho (Fondateur)' },
            ].map((slot, i) => (
              <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow">
                    {slot.day.substring(0, 3)}
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-slate-900 dark:text-white">{slot.title}</h4>
                    <span className="text-xs text-slate-500">{slot.teacher}</span>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-indigo-600 dark:text-indigo-400 shrink-0">
                  {slot.hours}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* List of Announcements */
        <div className="space-y-4">
          {filteredAnnouncements.map((item) => (
          <div
            key={item.id}
            className={`bg-white dark:bg-slate-900 border rounded-3xl p-5 shadow-sm space-y-3 transition hover:shadow-md ${
              item.isImportant
                ? 'border-amber-500/50 dark:border-amber-500/40 bg-amber-500/5'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {item.isImportant && (
                  <span className="px-2.5 py-0.5 bg-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-full flex items-center gap-1 shadow">
                    <Pin className="w-3 h-3" /> Épinglé Officiel
                  </span>
                )}
                <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-xs rounded-full uppercase">
                  {item.category}
                </span>
                <span className="text-xs text-slate-400">{item.date}</span>
              </div>
              <div className="flex items-center gap-1 text-slate-400">
                <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition" title="Partager">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug">
              {item.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {item.content}
            </p>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Signé : {item.author}
              </span>
              <span className="text-[11px] text-slate-400">Atelier Sainte Anne • Bukavu, Sud-Kivu (RDC)</span>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Modal for Owner to Publish Announcement */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-indigo-500" />
                <h3 className="font-black text-base text-slate-900 dark:text-white">
                  Nouvelle Information Officielle
                </h3>
              </div>
              <button
                onClick={() => setShowPublishModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePublish} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Titre du communiqué
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Horaire de rattrapage des cours informatiques..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Catégorie
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 font-bold"
                >
                  <option value="communique">Communiqué Général</option>
                  <option value="examen">Examens & Horaires</option>
                  <option value="frais">Avis de Frais</option>
                  <option value="evenement">Événement & Activité</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contenu détaillé
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Rédigez ici le texte officiel..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="imp"
                  checked={isImportant}
                  onChange={(e) => setIsImportant(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="imp" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Épingler en haut (Annonce Prioritaire)
                </label>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPublishModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-slate-700 dark:text-slate-300 rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow"
                >
                  Publier Officiellement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
