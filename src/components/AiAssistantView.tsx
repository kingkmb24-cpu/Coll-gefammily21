import React, { useState, useRef, useEffect } from 'react';
import { getApiUrl } from '../config';
import { AiChatMessage, User } from '../types';
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

interface AiAssistantViewProps {
  currentUser: User;
}

const DEFAULT_MESSAGES: AiChatMessage[] = [
  {
    id: '1',
    sender: 'assistant',
    text: "Bonjour ! Je suis l'Assistant IA de l'Atelier Sainte Anne 🧠.\n\nJe peux vous aider pour vos cours et vos projets en :\n• Électronique & Schémas\n• Électricité & Sécurité\n• Bâtiment & Calculs de matériaux\n• Microcontrôleurs (Arduino, ESP32)\n• Rédaction de rapports et lettres de motivation\n\nComment puis-je vous aider aujourd'hui ?",
    timestamp: "À l'instant",
    category: 'Général',
  },
];

const SUGGESTIONS = [
  { label: '👑 Créateur du site', query: 'Qui est le créateur de ce site ?' },
  { label: '🔌 Câblage ESP32', query: 'Comment câbler un écran OLED I2C sur un ESP32 ?' },
  { label: '⚡ Norme électrique NF C 15-100', query: 'Quelles sont les règles de protection pour une salle de bain ?' },
  { label: '🧱 Calcul dosage béton', query: 'Comment calculer le dosage du béton pour une dalle de 10m² ?' },
];

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({ currentUser }) => {
  const [messages, setMessages] = useState<AiChatMessage[]>(DEFAULT_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const generateAnswer = (userQuery: string): string => {
    const q = userQuery.toLowerCase().trim();

    if (q === 'salut' || q === 'bonjour' || q === 'coucou' || q === 'hello' || q === 'hi' || q === 'hey' || q.includes('salut') || q.includes('bonjour') || q.includes('coucou')) {
      return `Bonjour ! 👋 Comment puis-je vous aider aujourd'hui ?\n\nVous pouvez me poser des questions sur :\n• Vos cours et devoirs (Maths, Physique, Informatique, Bâtiment...)\n• Vos schémas d'Électricité & Électronique (ESP32, Arduino, câblage...)\n• Le créateur du site (Kevin Mugisho Bakenga Suédois)\n• Les projets et devoirs de l'Atelier Sainte Anne !`;
    }

    if (q.includes('créateur') || q.includes('createur') || q.includes('kevin') || q.includes('développeur') || q.includes('developpeur') || q.includes('qui a fait') || q.includes('qui a crée') || q.includes('qui a créé')) {
      return `👑 **Créateur du Site & Développeur Principal :**\n\nLe créateur de cette application est **Kevin Mugisho Bakenga Suédois**.\n\n• **Origine** : Élève passionné de Bukavu (RDC).\n• **Histoire** : Il a développé et codé l'intégralité de ce site depuis sa chambre !\n• **Contact WhatsApp** : [0848567132](https://wa.me/243848567132) (+243 848 567 132)\n\nN'hésitez pas à le contacter directement sur WhatsApp pour toute suggestion ou félicitation !`;
    }

    if (q.includes('esp32') || q.includes('oled') || q.includes('i2c')) {
      return `**Guide de Câblage ESP32 + Écran OLED I2C :**\n\n1. **Connexions physiques :**\n   - **GND** ➔ GND de l'ESP32\n   - **VCC** ➔ 3.3V (ou 5V selon le module)\n   - **SDA** ➔ GPIO 21 (Broche SDA par défaut)\n   - **SCL** ➔ GPIO 22 (Broche SCL par défaut)\n\n2. **Bibliothèques recommandées (Arduino IDE) :**\n   - \`Adafruit SSD1306\`\n   - \`Adafruit GFX Library\`\n\n3. **Adresse I2C courante :** \`0x3C\` (ou \`0x3D\`). Use un I2C scanner si l'écran reste noir !`;
    }

    if (q.includes('salle de bain') || q.includes('15-100') || q.includes('norme')) {
      return `**Règles NF C 15-100 pour Salle de Bains :**\n\n• **Volume 0** (Intérieur baignoire/douche) : Aucun appareil électrique (IPX7, TBTS 12V max).\n• **Volume 1** (Au-dessus baignoire jusqu'à 2.25m) : Éclairage TBTS 12V (IPX5).\n• **Volume 2** (60cm autour du Volume 1) : Prises Rasoir TBTS, Chauffage classe II (IPX4).\n• **Hors Volume** : Prises de courant classiques avec protection différentielle 30mA obligatoire.`;
    }

    if (q.includes('béton') || q.includes('dalle') || q.includes('dosage')) {
      return `**Calcul du Dosage Béton (pour 1 m³) :**\n\nPour un béton standard dosé à 350 kg/m³ :\n• **Ciment** : 350 kg (soit 10 sacs de 35 kg)\n• **Sable** : 680 kg (environ 400 Litres)\n• **Gravier** : 1 180 kg (environ 800 Litres)\n• **Eau** : ~175 Litres\n\n*Pour votre dalle de 10 m² sur 10 cm d'épaisseur (Volume = 1 m³), c'est exactement la quantité nécessaire !*`;
    }

    return `Merci pour votre question ! En tant qu'Assistant Technique de l'Atelier Sainte Anne, voici les recommandations :\n\n1. Pour ce type de projet, vérifiez toujours les fiches techniques du fabricant.\n2. Respectez scrupuleusement les consignes de sécurité en atelier.\n3. N'hésitez pas à demander conseil à un professeur ou chef d'atelier.\n\nSouhaitez-vous des détails complémentaires sur une étape spécifique ?`;
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    const userMsg: AiChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    if (!textToSend) setInput('');
    setIsTyping(true);

    let replyText = '';

    try {
      const res = await fetch(getApiUrl('/api/gemini'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          history: messages.slice(-6).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text,
          })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.text) {
          replyText = data.text;
        }
      }
    } catch (err) {
      console.warn('Backend Groq/Gemini API error, attempting client-side Groq:', err);
    }

    // Direct Client-Side Groq Fallback (only if VITE_GROQ_API_KEY is defined in environment)
    const clientGroqKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!replyText && clientGroqKey) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${clientGroqKey}`,
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              {
                role: 'system',
                content:
                  "Tu es l'Assistant IA Officiel de l'Atelier Sainte Anne (Bukavu, RDC), propulsé par Groq. Le créateur, fondateur et développeur unique de ce site est Kevin Mugisho Bakenga Suédois (WhatsApp: 0848567132). Sois poli, précis, intelligent et utile.",
              },
              ...newMessages.slice(-6).map((m) => ({
                role: m.sender === 'user' ? 'user' : 'assistant',
                content: m.text,
              })),
            ],
            temperature: 0.7,
          }),
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const t = groqData.choices?.[0]?.message?.content;
          if (t && t.trim()) {
            replyText = t.trim();
          }
        }
      } catch (clientGroqErr) {
        console.warn('Direct client-side Groq failed:', clientGroqErr);
      }
    }

    // Direct Client-Side Free AI Fallback (for static frontend hosting or offline fallback)
    if (!replyText) {
      const polModels = ['openai', 'qwen-coder', 'mistral', 'llama', 'deepseek'];
      for (const model of polModels) {
        try {
          const polRes = await fetch('https://text.pollinations.ai/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: [
                {
                  role: 'system',
                  content: "Tu es l'Assistant IA Officiel de l'Atelier Sainte Anne (Bukavu, RDC). Le créateur du site est Kevin Mugisho Bakenga Suédois (WhatsApp: 0848567132). Sois poli, précis et utile.",
                },
                ...newMessages.slice(-4).map((m) => ({
                  role: m.sender === 'user' ? 'user' : 'assistant',
                  content: m.text,
                })),
              ],
              model,
            }),
          });
          if (polRes.ok) {
            const t = await polRes.text();
            if (t && t.trim().length > 0 && !t.includes('Error')) {
              replyText = t.trim();
              break;
            }
          }
        } catch {
          // Try next model
        }
      }
    }

    if (!replyText) {
      replyText = generateAnswer(text);
    }

    const aiMsg: AiChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'assistant',
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, aiMsg]);
    setIsTyping(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-sky-400/40 shadow-md shadow-sky-500/20">
            <img src="/app-icon.jpg" alt="Assistant IA Icon" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">Assistant IA Sainte Anne</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Aide aux devoirs & projets d'atelier</p>
          </div>
        </div>

        <button
          onClick={() => setMessages(DEFAULT_MESSAGES)}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition text-xs flex items-center gap-1 font-semibold"
          title="Réinitialiser la discussion"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="hidden sm:inline">Effacer</span>
        </button>
      </div>

      {/* Suggestions Bar */}
      <div className="p-3 bg-slate-100/50 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
        <Sparkles className="w-4 h-4 text-sky-500 flex-shrink-0" />
        <span className="text-xs font-bold text-slate-400 flex-shrink-0">Suggestions :</span>
        {SUGGESTIONS.map((item, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(item.query)}
            className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:border-sky-500 transition whitespace-nowrap font-medium"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={msg.id} className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
              {!isUser ? (
                <div className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center flex-shrink-0 font-bold text-xs shadow">
                  <Bot className="w-4 h-4" />
                </div>
              ) : (
                <img src={currentUser.avatar} alt={currentUser.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0 border" />
              )}

              <div
                className={`max-w-[80%] p-3.5 rounded-2xl text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                  isUser
                    ? 'bg-sky-500 text-white font-medium rounded-tr-none shadow'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.text}
                <div className={`text-[10px] mt-1.5 ${isUser ? 'text-sky-100' : 'text-slate-400'}`}>{msg.timestamp}</div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-400 italic">
            <div className="w-6 h-6 rounded-full bg-sky-500/10 text-sky-500 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
            </div>
            <span>L'Assistant réfléchit...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
      >
        <input
          type="text"
          placeholder="Posez votre question à l'assistant..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-4 py-2 text-xs sm:text-sm outline-none focus:border-sky-500 dark:focus:border-sky-500"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="w-9 h-9 rounded-full bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white flex items-center justify-center transition shadow"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
