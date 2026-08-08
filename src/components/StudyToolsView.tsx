import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../config';
import { User } from '../types';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  GraduationCap,
  Award,
  Sparkles,
  Download,
  FileText,
  CheckCircle2,
  Calculator,
  Plus,
  Trash2,
  Brain,
  Loader2,
  CheckCircle,
  XCircle,
  Zap,
  RefreshCw,
  Target,
  Layers,
  Bot,
} from 'lucide-react';

interface StudyToolsViewProps {
  currentUser: User;
}

interface Flashcard {
  id: string;
  question: string;
  answer: string;
  subject: string;
  flipped?: boolean;
}

interface Resource {
  id: string;
  title: string;
  subject: string;
  format: string;
  size: string;
  downloads: number;
}

interface AiExerciseQuestion {
  title: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subject: string;
  difficulty: string;
}

const AVAILABLE_CLASSES = [
  '1ère Électronique',
  '2ème Électronique',
  '3ème Électronique',
  '4ème Électronique',
  '1ère Électricité',
  '2ème Électricité',
  '3ème Électricité',
  '4ème Électricité',
  '1ère Bâtiment',
  '2ème Bâtiment',
  '3ème Bâtiment',
  '4ème Bâtiment',
  '1ère Informatique',
  '2ème Informatique',
  '3ème Informatique',
  '4ème Math-Physique',
  '2ème Mécanique',
];

export const StudyToolsView: React.FC<StudyToolsViewProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'pomodoro' | 'exercices' | 'flashcards' | 'grades' | 'resources'>('pomodoro');

  // --- Active Class State (Inherited from Registration or Selectable) ---
  const [selectedClass, setSelectedClass] = useState<string>(() => {
    return currentUser.className || '1ère Électronique';
  });

  // --- Pomodoro State ---
  const [pomodoroMinutes, setPomodoroMinutes] = useState(25);
  const [pomodoroSeconds, setPomodoroSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [completedSessions, setCompletedSessions] = useState(3);

  // --- Pomodoro AI Coach Tip State ---
  const [pomodoroCoachTip, setPomodoroCoachTip] = useState<string | null>(null);
  const [isGeneratingCoachTip, setIsGeneratingCoachTip] = useState(false);

  // --- Pomodoro AI Flash Quiz State ---
  const [pomodoroAiQuestion, setPomodoroAiQuestion] = useState<AiExerciseQuestion | null>(null);
  const [isGeneratingPomodoroQuestion, setIsGeneratingPomodoroQuestion] = useState(false);
  const [pomodoroSelectedOption, setPomodoroSelectedOption] = useState<number | null>(null);
  const [pomodoroAnswerChecked, setPomodoroAnswerChecked] = useState(false);
  const [pomodoroXpScore, setPomodoroXpScore] = useState(450);

  // --- Exercices IA State ---
  const [exerciseSubject, setExerciseSubject] = useState<string>('Général');
  const [exerciseDifficulty, setExerciseDifficulty] = useState<string>('Moyen (Niveau Classe)');
  const [currentExercise, setCurrentExercise] = useState<AiExerciseQuestion | null>(null);
  const [isGeneratingExercise, setIsGeneratingExercise] = useState(false);
  const [selectedExerciseOption, setSelectedExerciseOption] = useState<number | null>(null);
  const [exerciseAnswerChecked, setExerciseAnswerChecked] = useState(false);
  const [exerciseStats, setExerciseStats] = useState({ total: 5, correct: 4, xp: 220 });

  // Handle Pomodoro timer ticks
  useEffect(() => {
    let interval: any = null;
    if (isRunning) {
      interval = setInterval(() => {
        if (pomodoroSeconds > 0) {
          setPomodoroSeconds((prev) => prev - 1);
        } else if (pomodoroMinutes > 0) {
          setPomodoroMinutes((prev) => prev - 1);
          setPomodoroSeconds(59);
        } else {
          // Timer finished
          setIsRunning(false);
          if (mode === 'work') {
            setCompletedSessions((prev) => prev + 1);
            setMode('break');
            setPomodoroMinutes(5);
            setPomodoroSeconds(0);
            alert('🎉 Session Pomodoro terminée ! L\'IA génère votre question de pause...');
            handleGeneratePomodoroQuestion();
          } else {
            setMode('work');
            setPomodoroMinutes(25);
            setPomodoroSeconds(0);
            alert('⏰ Pause terminée ! Prêt pour une nouvelle session de révision ?');
          }
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning, pomodoroMinutes, pomodoroSeconds, mode]);

  const handleResetTimer = () => {
    setIsRunning(false);
    if (mode === 'work') {
      setPomodoroMinutes(25);
    } else {
      setPomodoroMinutes(5);
    }
    setPomodoroSeconds(0);
  };

  // Helper function to call Gemini AI or fallback to class-specific questions
  const fetchGeminiQuestion = async (
    targetClass: string,
    subject: string,
    difficulty: string,
    isPomodoroFlash: boolean
  ): Promise<AiExerciseQuestion> => {
    const prompt = `Tu es l'enseignant expert et IA de l'Atelier Sainte Anne à Bukavu. Génère UN SEUL exercice QCM avec 4 propositions (A, B, C, D) spécialement structuré pour le niveau et la section : "${targetClass}".
Matière : ${subject}.
Niveau de difficulté : ${difficulty}.
${isPomodoroFlash ? 'Format : Question de révision flash Pomodoro directe.' : 'Format : Exercice pratique approfondi.'}

RENVOIE UNIQUEMENT UN OBJET JSON STRICT AU FORMAT :
{
  "title": "Titre explicatif de l'exercice",
  "question": "Énoncé complet de la question ou problème...",
  "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "correctIndex": 0,
  "explanation": "Explication complète et démarche logique étape par étape."
}`;

    try {
      const res = await fetch(getApiUrl('/api/gemini'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.text) {
          const cleanText = data.text.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanText);
          if (
            parsed.question &&
            Array.isArray(parsed.options) &&
            parsed.options.length >= 2 &&
            typeof parsed.correctIndex === 'number'
          ) {
            return {
              title: parsed.title || `Exercice ${subject}`,
              question: parsed.question,
              options: parsed.options,
              correctIndex: parsed.correctIndex,
              explanation: parsed.explanation || 'Solution validée !',
              subject,
              difficulty,
            };
          }
        }
      }
    } catch (err) {
      console.warn('Erreur API Gemini, basculement sur la banque locale :', err);
    }

    return getFallbackQuestionForClass(targetClass, subject, difficulty);
  };

  // Local fallback questions generator for various classes
  const getFallbackQuestionForClass = (targetClass: string, subject: string, difficulty: string): AiExerciseQuestion => {
    const cls = targetClass.toLowerCase();

    if (cls.includes('électronique') || subject === 'Électronique') {
      return {
        title: `Câblage & Composants (${targetClass})`,
        question: 'Pour protéger une DEL (LED) rouge sous une tension de 5V avec un courant nominal de 20mA (Vf = 2V), quelle valeur minimale de résistance de protection R faut-il choisir ?',
        options: ['A) 100 Ω', 'B) 150 Ω', 'C) 220 Ω', 'D) 1000 Ω'],
        correctIndex: 1,
        explanation: 'Selon la loi d\'Ohm : R = (Vcc - Vf) / I = (5V - 2V) / 0.02A = 150 Ohms. La valeur normalisée minimale à utiliser est 150 Ω (ou 220 Ω pour plus de sécurité).',
        subject: 'Électronique',
        difficulty,
      };
    }

    if (cls.includes('électricité') || subject === 'Électricité') {
      return {
        title: `Distribution & Moteurs (${targetClass})`,
        question: 'Dans un réseau triphasé 400V entre phases, quelle est la tension efficace entre une phase et le neutre (tension simple V) ?',
        options: ['A) 110 V', 'B) 230 V', 'C) 380 V', 'D) 400 V'],
        correctIndex: 1,
        explanation: 'En triphasé équilibré : U (tension composée) = V × √3. Donc V = 400 / 1.732 ≈ 230 Volts.',
        subject: 'Électricité',
        difficulty,
      };
    }

    if (cls.includes('bâtiment') || subject === 'Bâtiment') {
      return {
        title: `Béton Armé & Métré (${targetClass})`,
        question: 'Quel est le dosage de ciment standard préconisé pour fabriquer 1 m³ de béton armé destiné aux dalles et poutres de structure ?',
        options: ['A) 150 kg/m³', 'B) 250 kg/m³', 'C) 350 kg/m³', 'D) 500 kg/m³'],
        correctIndex: 2,
        explanation: 'Le dosage standard du béton armé pour éléments de structure est de 350 kg de ciment CPA par m³ de béton frais (dosage 1 volume de ciment, 2 de sable, 3 de gravier).',
        subject: 'Bâtiment',
        difficulty,
      };
    }

    if (cls.includes('informatique') || subject === 'Informatique') {
      return {
        title: `Réseaux & Programmation (${targetClass})`,
        question: 'Quelle est l\'adresse IP de bouclage local (localhost) utilisée pour tester un serveur web local en IPv4 ?',
        options: ['A) 192.168.1.1', 'B) 10.0.0.1', 'C) 127.0.0.1', 'D) 255.255.255.0'],
        correctIndex: 2,
        explanation: 'L\'adresse IP 127.0.0.1 est réservée pour l\'interface de loopback (localhost) sur tous les systèmes réseaux.',
        subject: 'Informatique',
        difficulty,
      };
    }

    if (cls.includes('math') || subject === 'Mathématiques & Physiques') {
      return {
        title: `Analyse & Calcul (${targetClass})`,
        question: 'Quelle est la dérivée première f\'(x) de la fonction f(x) = 3x² + 5x - 7 ?',
        options: ['A) f\'(x) = 6x + 5', 'B) f\'(x) = 3x + 5', 'C) f\'(x) = 6x²', 'D) f\'(x) = x³ + 5'],
        correctIndex: 0,
        explanation: 'La dérivée de x^n est n·x^(n-1). Donc (3x²)\' = 6x et (5x)\' = 5. La dérivée est 6x + 5.',
        subject: 'Mathématiques',
        difficulty,
      };
    }

    return {
      title: `Révision Générale (${targetClass})`,
      question: 'En physique appliquée, quelle est l\'unité SI de la puissance électrique active ?',
      options: ['A) Volt (V)', 'B) Ampère (A)', 'C) Watt (W)', 'D) Joule (J)'],
      correctIndex: 2,
      explanation: 'La puissance électrique s\'exprime en Watts (W). Le Volt mesure la tension, l\'Ampère l\'intensité et le Joule l\'énergie.',
      subject: 'Général',
      difficulty,
    };
  };

  // Generate Pomodoro AI Question
  const handleGeneratePomodoroQuestion = async () => {
    setIsGeneratingPomodoroQuestion(true);
    setPomodoroSelectedOption(null);
    setPomodoroAnswerChecked(false);

    const q = await fetchGeminiQuestion(selectedClass, 'Révision Pomodoro', 'Pratique', true);
    setPomodoroAiQuestion(q);
    setIsGeneratingPomodoroQuestion(false);
  };

  // Verify Pomodoro AI Answer
  const handleVerifyPomodoroAnswer = () => {
    if (pomodoroSelectedOption === null || !pomodoroAiQuestion) return;
    setPomodoroAnswerChecked(true);
    if (pomodoroSelectedOption === pomodoroAiQuestion.correctIndex) {
      setPomodoroXpScore((prev) => prev + 25);
    }
  };

  // Generate Pomodoro Coach Tip
  const handleGenerateCoachTip = async () => {
    setIsGeneratingCoachTip(true);
    const prompt = `Tu es le Coach IA de concentration Pomodoro pour les élèves de l'Atelier Sainte Anne (Bukavu). Donne UN CONSEIL PRATIQUE et MOTIVANT (2-3 phrases max) pour optimiser une session de révision intensive de 25 minutes en ${selectedClass}. Sois percutant avec des émojis !`;

    try {
      const res = await fetch(getApiUrl('/api/gemini'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.text) setPomodoroCoachTip(data.text.trim());
      }
    } catch (err) {
      setPomodoroCoachTip("⚡ Astuce Pomodoro : Éteignez vos notifications pendant 25 min, isolez-vous dans un endroit calme et prenez des notes manuscrites pour mieux mémoriser !");
    } finally {
      setIsGeneratingCoachTip(false);
    }
  };

  // Generate Exercise
  const handleGenerateExercise = async () => {
    setIsGeneratingExercise(true);
    setSelectedExerciseOption(null);
    setExerciseAnswerChecked(false);

    const ex = await fetchGeminiQuestion(selectedClass, exerciseSubject, exerciseDifficulty, false);
    setCurrentExercise(ex);
    setIsGeneratingExercise(false);
  };

  // Verify Exercise Answer
  const handleVerifyExerciseAnswer = () => {
    if (selectedExerciseOption === null || !currentExercise) return;
    setExerciseAnswerChecked(true);
    const isCorrect = selectedExerciseOption === currentExercise.correctIndex;
    setExerciseStats((prev) => ({
      total: prev.total + 1,
      correct: isCorrect ? prev.correct + 1 : prev.correct,
      xp: isCorrect ? prev.xp + 30 : prev.xp,
    }));
  };

  // Auto-generate first exercise on mount if empty
  useEffect(() => {
    if (!currentExercise && activeTab === 'exercices') {
      handleGenerateExercise();
    }
    if (!pomodoroAiQuestion && activeTab === 'pomodoro') {
      handleGeneratePomodoroQuestion();
    }
  }, [activeTab]);

  // --- Flashcards State ---
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [isGeneratingAiFlashcard, setIsGeneratingAiFlashcard] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([
    {
      id: 'fc_elec1',
      subject: 'Électricité',
      question: 'Quelle est la formule de la puissance active en courant alternatif monophasé ?',
      answer: 'P = U × I × cos(φ) (en Watts, avec U en Volts, I en Ampères et cos(φ) le facteur de puissance)',
    },
    {
      id: 'fc_elec2',
      subject: 'Électricité',
      question: 'Quelles sont les caractéristiques principales du régime de neutre TT ?',
      answer: 'Neutre du transformateur relié à la terre, masses des appareils reliées à une terre locale. Nécessite un interrupteur différentiel (DDR).',
    },
    {
      id: 'fc_elec3',
      subject: 'Électricité',
      question: 'Quelle est la section minimale de fil cuivre requise pour un circuit de prises 16A selon la norme NF C 15-100 ?',
      answer: '2.5 mm² protégé par un disjoncteur de 16A ou 20A.',
    },
    {
      id: 'fc1',
      subject: 'Électronique',
      question: "Quelle est la formule de la loi d'Ohm ?",
      answer: 'U = R × I (Tension = Résistance × Intensité)',
    },
    {
      id: 'fc2',
      subject: 'Électronique',
      question: "À quoi sert un condensateur de découplage en microélectronique ?",
      answer: "Il filtre les parasites de tension et fournit un réservoir local d'énergie au composant.",
    },
    {
      id: 'fc3',
      subject: 'Bâtiment',
      question: 'Quel est le dosage standard du béton armé pour dalle en kg/m³ ?',
      answer: '350 kg de ciment par m³ de béton frais (dosage 1:2:3).',
    },
    {
      id: 'fc4',
      subject: 'Mathématiques',
      question: 'Quelle est la dérivée de f(x) = ln(x) ?',
      answer: "f'(x) = 1 / x pour tout x > 0.",
    },
  ]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleGenerateAiFlashcard = async () => {
    setIsGeneratingAiFlashcard(true);
    const subj = selectedSubjectFilter === 'all' ? 'Électronique' : selectedSubjectFilter;
    const prompt = `Tu es l'IA éducative de l'Atelier Sainte Anne à Bukavu. Génère UNE NOUVELLE FICHE FLASHCARD de révision pertinente et synthétique pour la classe : "${selectedClass}" dans la matière : "${subj}".
RENVOIE UNIQUEMENT UN OBJET JSON STRICT :
{
  "question": "Intitulé concis et clair de la question...",
  "answer": "Explication complète et précise..."
}`;

    try {
      const res = await fetch(getApiUrl('/api/gemini'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.text) {
          const cleanText = data.text.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanText);
          if (parsed.question && parsed.answer) {
            const newFc: Flashcard = {
              id: `fc_ai_${Date.now()}`,
              subject: subj,
              question: parsed.question,
              answer: parsed.answer,
            };
            setFlashcards((prev) => [newFc, ...prev]);
            setCurrentCardIndex(0);
            setIsFlipped(false);
          }
        }
      }
    } catch (err) {
      console.warn('Erreur génération Flashcard IA :', err);
    } finally {
      setIsGeneratingAiFlashcard(false);
    }
  };

  const filteredFlashcards =
    selectedSubjectFilter === 'all'
      ? flashcards
      : flashcards.filter((f) => f.subject.toLowerCase() === selectedSubjectFilter.toLowerCase());

  // --- Grades Calculator State ---
  const [grades, setGrades] = useState([
    { id: 'g1', subject: 'Électronique Appliquée', note: 16, coef: 4 },
    { id: 'g2', subject: 'Calcul de Structures Bâtiment', note: 14, coef: 3 },
    { id: 'g3', subject: 'Mathématiques & Analyse', note: 15, coef: 3 },
    { id: 'g4', subject: 'Informatique & Câblage', note: 18, coef: 2 },
  ]);
  const [newSubj, setNewSubj] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newCoef, setNewCoef] = useState('2');

  const addGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubj || !newNote) return;
    setGrades([
      ...grades,
      {
        id: `g_${Date.now()}`,
        subject: newSubj,
        note: parseFloat(newNote),
        coef: parseFloat(newCoef) || 1,
      },
    ]);
    setNewSubj('');
    setNewNote('');
  };

  const removeGrade = (id: string) => {
    setGrades(grades.filter((g) => g.id !== id));
  };

  const totalPoints = grades.reduce((acc, g) => acc + g.note * g.coef, 0);
  const totalCoefs = grades.reduce((acc, g) => acc + g.coef, 0);
  const average = totalCoefs > 0 ? (totalPoints / totalCoefs).toFixed(2) : '0.00';

  // --- Resources Library State ---
  const resources: Resource[] = [
    { id: 'r1', title: 'Guide Complet Électronique & ESP32 (Schémas PDF)', subject: 'Électronique', format: 'PDF', size: '4.2 MB', downloads: 342 },
    { id: 'r2', title: 'Recueil EXETAT Bâtiment & Métré (Sessions 2020-2025)', subject: 'Bâtiment', format: 'PDF', size: '8.7 MB', downloads: 890 },
    { id: 'r3', title: 'Formulaire de Mathématiques et Physiques Appliquées', subject: 'Sciences', format: 'PDF', size: '2.1 MB', downloads: 512 },
    { id: 'r4', title: 'Sujets Corrigés de Travaux Pratiques Électricité', subject: 'Électricité', format: 'ZIP', size: '12.4 MB', downloads: 275 },
  ];

  return (
    <div className="w-full space-y-4">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <GraduationCap className="w-8 h-8 text-emerald-200" />
              <h1 className="text-2xl font-black">Espace Révision & Productivité IA</h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-bold backdrop-blur-md">
                Atelier Sainte Anne
              </span>
            </div>
            <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
              Connecté à l'IA Gemini pour poser des questions et exercices sur-mesure selon votre classe.
            </p>

            {/* Class & Section Selector Badge */}
            <div className="mt-3 flex items-center gap-2 bg-black/20 backdrop-blur-md p-2 rounded-xl border border-white/20 max-w-md">
              <Target className="w-4 h-4 text-emerald-300 flex-shrink-0" />
              <span className="text-xs font-bold text-emerald-200">Classe active :</span>
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setTimeout(() => {
                    handleGeneratePomodoroQuestion();
                    if (activeTab === 'exercices') handleGenerateExercise();
                  }, 100);
                }}
                className="bg-white/20 hover:bg-white/30 text-white text-xs font-black rounded-lg px-2.5 py-1 outline-none border-0 cursor-pointer backdrop-blur-sm"
              >
                {AVAILABLE_CLASSES.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white font-bold">
                    🎓 {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 flex items-center gap-3">
            <Award className="w-8 h-8 text-amber-300" />
            <div>
              <span className="text-[10px] font-bold text-emerald-200 uppercase block">Score Révision IA</span>
              <span className="text-sm font-black">{pomodoroXpScore + exerciseStats.xp} XP</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-white/20 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('pomodoro')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'pomodoro'
                ? 'bg-white text-emerald-700 shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>Minuteur Pomodoro & Quiz IA</span>
          </button>

          <button
            onClick={() => setActiveTab('exercices')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'exercices'
                ? 'bg-white text-emerald-700 shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Brain className="w-4 h-4 text-emerald-500" />
            <span>Exercices IA ({selectedClass})</span>
          </button>

          <button
            onClick={() => setActiveTab('flashcards')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'flashcards'
                ? 'bg-white text-emerald-700 shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Fiches Flashcards</span>
          </button>

          <button
            onClick={() => setActiveTab('grades')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'grades'
                ? 'bg-white text-emerald-700 shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Calculateur de Moyenne</span>
          </button>

          <button
            onClick={() => setActiveTab('resources')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'resources'
                ? 'bg-white text-emerald-700 shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Bibliothèque Cours (PDF)</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Pomodoro + Quiz IA */}
      {activeTab === 'pomodoro' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Pomodoro Timer */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center space-y-6 shadow-sm flex flex-col justify-between">
            <div className="space-y-2">
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider inline-block ${
                  mode === 'work'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20'
                }`}
              >
                {mode === 'work' ? '🎯 Mode Concentration Intensive' : '☕️ Pause Révision IA'}
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {mode === 'work' ? 'Chrono de Travail 25 Min' : 'Pause de Régénération'}
              </h2>
            </div>

            {/* Clock Display */}
            <div className="w-48 h-48 mx-auto rounded-full bg-slate-50 dark:bg-slate-800/80 border-8 border-emerald-500/30 flex flex-col items-center justify-center shadow-inner relative">
              <span className="text-4xl font-black font-mono tracking-tight text-slate-900 dark:text-white">
                {String(pomodoroMinutes).padStart(2, '0')}:{String(pomodoroSeconds).padStart(2, '0')}
              </span>
              <span className="text-xs text-slate-400 font-bold mt-1">
                {isRunning ? 'Chrono actif' : 'En pause'}
              </span>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`px-6 py-3 rounded-2xl font-black text-sm text-white shadow-lg transition flex items-center gap-2 ${
                  isRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
                <span>{isRunning ? 'Mettre en pause' : 'Démarrer'}</span>
              </button>

              <button
                onClick={handleResetTimer}
                className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl transition border border-slate-200 dark:border-slate-700"
                title="Réinitialiser"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>

            {/* AI Coach Tip Box */}
            <div className="p-3.5 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 rounded-2xl border border-emerald-500/20 text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  Coach IA Concentration
                </span>
                <button
                  onClick={handleGenerateCoachTip}
                  disabled={isGeneratingCoachTip}
                  className="text-[10px] font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 underline"
                >
                  {isGeneratingCoachTip ? 'Analyse...' : 'Conseil IA'}
                </button>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                {pomodoroCoachTip || '💡 Astuce : Éteignez vos notifications pendant les 25 minutes pour maximiser la rétention et gagner du temps !'}
              </p>
            </div>

            {/* Session Stats */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-center">
              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Sessions Réussies</span>
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{completedSessions}</span>
              </div>
              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Temps Accumulé</span>
                <span className="text-lg font-black text-sky-600 dark:text-sky-400">{completedSessions * 25} min</span>
              </div>
            </div>
          </div>

          {/* Right Column: IA Flash Question for Pomodoro */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/10 text-emerald-600 rounded-xl">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-base">Question Flash IA Pomodoro</h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Questions générées par Gemini pour <span className="text-emerald-600 font-bold">{selectedClass}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={handleGeneratePomodoroQuestion}
                disabled={isGeneratingPomodoroQuestion}
                className="px-3.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                {isGeneratingPomodoroQuestion ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                <span>Nouvelle Question IA</span>
              </button>
            </div>

            {/* Question Content */}
            {isGeneratingPomodoroQuestion ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                <p className="text-xs font-bold text-slate-500">
                  L'IA Gemini prépare une question de révision pour la classe {selectedClass}...
                </p>
              </div>
            ) : pomodoroAiQuestion ? (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    {pomodoroAiQuestion.title}
                  </span>
                  <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
                    {pomodoroAiQuestion.question}
                  </h4>
                </div>

                {/* Options List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {pomodoroAiQuestion.options.map((opt, idx) => {
                    const isSelected = pomodoroSelectedOption === idx;
                    const isCorrect = idx === pomodoroAiQuestion.correctIndex;

                    let btnStyle = 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-800 dark:text-slate-200';

                    if (pomodoroAnswerChecked) {
                      if (isCorrect) {
                        btnStyle = 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold';
                      } else if (isSelected) {
                        btnStyle = 'bg-red-500/10 border-red-500 text-red-600 dark:text-red-400';
                      }
                    } else if (isSelected) {
                      btnStyle = 'bg-emerald-600 text-white font-bold shadow';
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          if (!pomodoroAnswerChecked) setPomodoroSelectedOption(idx);
                        }}
                        disabled={pomodoroAnswerChecked}
                        className={`p-3 rounded-xl border text-xs text-left transition flex items-center justify-between ${btnStyle}`}
                      >
                        <span>{opt}</span>
                        {pomodoroAnswerChecked && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                        {pomodoroAnswerChecked && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Verification & Explanation */}
                <div className="pt-2">
                  {!pomodoroAnswerChecked ? (
                    <button
                      onClick={handleVerifyPomodoroAnswer}
                      disabled={pomodoroSelectedOption === null}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-2"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Valider ma réponse (+25 XP)</span>
                    </button>
                  ) : (
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1.5">
                      <div className="flex items-center gap-2">
                        {pomodoroSelectedOption === pomodoroAiQuestion.correctIndex ? (
                          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" /> Bravo, excellente réponse ! (+25 XP)
                          </span>
                        ) : (
                          <span className="text-xs font-black text-red-600 dark:text-red-400 flex items-center gap-1">
                            <XCircle className="w-4 h-4" /> Réponse incorrecte. Voyons la correction :
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        {pomodoroAiQuestion.explanation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Tab 2: Exercices IA */}
      {activeTab === 'exercices' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          {/* Header Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Brain className="w-6 h-6 text-emerald-600" />
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Générateur d'Exercices IA sur-mesure</h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Génération automatique de problèmes et questions de révision pour la classe : <span className="font-black text-emerald-600">{selectedClass}</span>
              </p>
            </div>

            {/* Exercise Config Selectors */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={exerciseSubject}
                onChange={(e) => setExerciseSubject(e.target.value)}
                className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-xl px-3 py-2 outline-none cursor-pointer text-slate-800 dark:text-slate-200"
              >
                <option value="Général">Toutes Matières</option>
                <option value="Électronique">Électronique</option>
                <option value="Électricité">Électricité</option>
                <option value="Bâtiment">Bâtiment</option>
                <option value="Mathématiques & Physiques">Mathématiques & Physiques</option>
                <option value="Informatique">Informatique</option>
                <option value="Mécanique">Mécanique</option>
              </select>

              <select
                value={exerciseDifficulty}
                onChange={(e) => setExerciseDifficulty(e.target.value)}
                className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-xl px-3 py-2 outline-none cursor-pointer text-slate-800 dark:text-slate-200"
              >
                <option value="Facile (Notions fondamentales)">Facile (Bases)</option>
                <option value="Moyen (Niveau Classe)">Moyen (Niveau Classe)</option>
                <option value="Avancé (Atelier / EXETAT)">Avancé (EXETAT / TP)</option>
              </select>

              <button
                onClick={handleGenerateExercise}
                disabled={isGeneratingExercise}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2"
              >
                {isGeneratingExercise ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Générer Exercice IA</span>
              </button>
            </div>
          </div>

          {/* Exercise Card */}
          {isGeneratingExercise ? (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto" />
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                L'IA Gemini élabore un exercice unique adapté à votre classe ({selectedClass})...
              </p>
            </div>
          ) : currentExercise ? (
            <div className="space-y-6">
              <div className="p-6 bg-slate-50 dark:bg-slate-800/60 rounded-3xl border border-slate-200 dark:border-slate-700 space-y-4 shadow-inner">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full">
                      {currentExercise.subject}
                    </span>
                    <span className="text-xs font-bold px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 rounded-full">
                      {currentExercise.difficulty}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    Classe : {selectedClass}
                  </span>
                </div>

                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  {currentExercise.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                  {currentExercise.question}
                </p>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentExercise.options.map((optionText, idx) => {
                  const isSelected = selectedExerciseOption === idx;
                  const isCorrect = idx === currentExercise.correctIndex;

                  let cardStyle =
                    'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-900 dark:text-slate-100';

                  if (exerciseAnswerChecked) {
                    if (isCorrect) {
                      cardStyle =
                        'bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
                    } else if (isSelected) {
                      cardStyle = 'bg-red-500/10 border-red-500 text-red-600 dark:text-red-400';
                    }
                  } else if (isSelected) {
                    cardStyle = 'bg-emerald-600 text-white font-bold shadow-md';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        if (!exerciseAnswerChecked) setSelectedExerciseOption(idx);
                      }}
                      disabled={exerciseAnswerChecked}
                      className={`p-4 rounded-2xl border text-sm text-left transition flex items-center justify-between ${cardStyle}`}
                    >
                      <span>{optionText}</span>
                      {exerciseAnswerChecked && isCorrect && <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />}
                      {exerciseAnswerChecked && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Actions & Explanations */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                {!exerciseAnswerChecked ? (
                  <button
                    onClick={handleVerifyExerciseAnswer}
                    disabled={selectedExerciseOption === null}
                    className="w-full sm:w-auto px-8 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-sm rounded-2xl shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Soumettre ma réponse (+30 XP)</span>
                  </button>
                ) : (
                  <div className="w-full space-y-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center gap-2">
                        {selectedExerciseOption === currentExercise.correctIndex ? (
                          <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle className="w-5 h-5" /> Réponse exacte ! Vous gagnez +30 XP 🌟
                          </span>
                        ) : (
                          <span className="text-sm font-black text-red-600 dark:text-red-400 flex items-center gap-1.5">
                            <XCircle className="w-5 h-5" /> Pas tout à fait. Voici la solution détaillée :
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                        {currentExercise.explanation}
                      </p>
                    </div>

                    <button
                      onClick={handleGenerateExercise}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Exercice suivant →</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* Exercise Statistics Footer */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Exercices Résolus</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">{exerciseStats.total}</span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Taux de Réussite</span>
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                {exerciseStats.total > 0 ? Math.round((exerciseStats.correct / exerciseStats.total) * 100) : 100}%
              </span>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">XP Accumulés</span>
              <span className="text-lg font-black text-amber-500">{exerciseStats.xp} XP</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Flashcards */}
      {activeTab === 'flashcards' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Fiches de Révision Interactives</h3>
              <p className="text-xs text-slate-500">Sélectionnez votre option (Électricité, Électronique, Bâtiment, etc.) pour des fiches ciblées.</p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-400">
              Carte {Math.min(currentCardIndex + 1, filteredFlashcards.length)} sur {filteredFlashcards.length}
            </span>
          </div>

          {/* Subject Filter Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 overflow-x-auto">
              {[
                { id: 'all', label: 'Toutes les matières' },
                { id: 'Électricité', label: '⚡️ Électricité' },
                { id: 'Électronique', label: '🔌 Électronique' },
                { id: 'Bâtiment', label: '🧱 Bâtiment' },
                { id: 'Mathématiques', label: '📐 Mathématiques' },
              ].map((sub) => {
                const isActive = selectedSubjectFilter.toLowerCase() === sub.id.toLowerCase();
                return (
                  <button
                    key={sub.id}
                    onClick={() => {
                      setSelectedSubjectFilter(sub.id);
                      setCurrentCardIndex(0);
                      setIsFlipped(false);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleGenerateAiFlashcard}
              disabled={isGeneratingAiFlashcard}
              className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5 whitespace-nowrap flex-shrink-0"
            >
              {isGeneratingAiFlashcard ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />}
              <span>Générer Fiche Révision IA</span>
            </button>
          </div>

          {/* Card Component */}
          {filteredFlashcards.length > 0 ? (
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className="w-full min-h-[260px] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/60 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition transform hover:scale-[1.01] shadow-sm relative group"
            >
              <span className="absolute top-4 left-4 text-xs font-bold px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full">
                {filteredFlashcards[currentCardIndex]?.subject || 'Matière'}
              </span>

              <span className="absolute top-4 right-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest group-hover:text-sky-500">
                {isFlipped ? 'Réponse' : 'Question (Cliquer pour pivoter)'}
              </span>

              <div className="my-auto max-w-lg space-y-3">
                {!isFlipped ? (
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {filteredFlashcards[currentCardIndex]?.question}
                  </h2>
                ) : (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">Solution :</span>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-relaxed">
                      {filteredFlashcards[currentCardIndex]?.answer}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 font-bold text-sm">
              Aucune fiche disponible pour cette matière pour le moment.
            </div>
          )}

          {/* Navigation Controls */}
          {filteredFlashcards.length > 0 && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  setIsFlipped(false);
                  setCurrentCardIndex((prev) => Math.max(0, prev - 1));
                }}
                disabled={currentCardIndex === 0}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-xs font-bold rounded-xl transition"
              >
                ← Carte précédente
              </button>

              <button
                onClick={() => setIsFlipped(!isFlipped)}
                className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow transition"
              >
                {isFlipped ? 'Voir la question' : 'Révéler la réponse'}
              </button>

              <button
                onClick={() => {
                  setIsFlipped(false);
                  setCurrentCardIndex((prev) => Math.min(filteredFlashcards.length - 1, prev + 1));
                }}
                disabled={currentCardIndex >= filteredFlashcards.length - 1}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-xs font-bold rounded-xl transition"
              >
                Carte suivante →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Grades Calculator */}
      {activeTab === 'grades' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Calculateur de Moyenne Pondérée</h3>
              <p className="text-xs text-slate-500">Ajoutez vos notes et coefficients pour estimer votre réussite à la période.</p>
            </div>

            <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 p-4 rounded-2xl flex items-center gap-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Moyenne Générale</span>
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{average} / 20</span>
              </div>
              <div className="text-xs font-extrabold px-3 py-1 bg-emerald-500 text-white rounded-xl">
                {parseFloat(average) >= 14 ? 'Mention Bien 🌟' : parseFloat(average) >= 10 ? 'Admis 👍' : 'Ajourné ⚠️'}
              </div>
            </div>
          </div>

          {/* Add Grade Form */}
          <form onSubmit={addGrade} className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
            <input
              type="text"
              placeholder="Intitulé matière (ex: Électronique)"
              value={newSubj}
              onChange={(e) => setNewSubj(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2 rounded-xl text-xs outline-none"
            />
            <input
              type="number"
              step="0.5"
              min="0"
              max="20"
              placeholder="Note sur 20"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2 rounded-xl text-xs outline-none"
            />
            <input
              type="number"
              min="1"
              max="10"
              placeholder="Coefficient (ex: 3)"
              value={newCoef}
              onChange={(e) => setNewCoef(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-2 rounded-xl text-xs outline-none"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs p-2 rounded-xl transition flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter Note</span>
            </button>
          </form>

          {/* Grades Table */}
          <div className="space-y-2">
            {grades.map((g) => (
              <div key={g.id} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">{g.subject}</span>
                  <span className="text-[10px] text-slate-400">Coefficient : {g.coef}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono font-black text-sm text-slate-900 dark:text-white">{g.note} / 20</span>
                  <button onClick={() => removeGrade(g.id)} className="text-red-400 hover:text-red-600 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Resources */}
      {activeTab === 'resources' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Centre de Téléchargement des Cours & Épreuves</h3>
              <p className="text-xs text-slate-500">Téléchargez gratuitement les fiches de cours, annales et sujets d'examen en PDF.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {resources.map((res) => (
              <div key={res.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 flex-shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">{res.title}</h4>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {res.subject} • {res.format} ({res.size}) • {res.downloads} téléchargements
                    </span>
                  </div>
                </div>

                <a
                  href={`#download_${res.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    alert(`📥 Téléchargement démarré : ${res.title}`);
                  }}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 flex-shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>PDF</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
