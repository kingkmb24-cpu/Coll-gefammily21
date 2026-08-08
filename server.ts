import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const DB_FILE = path.join(process.cwd(), 'server_db.json');

// Default initial database seed
const INITIAL_DB = {
  users: [
    {
      id: 'u_owner',
      name: 'Kev Mugisho',
      username: 'kev_mugisho',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      verified: true,
      isOwner: true,
      bio: 'Fondateur & Propriétaire du Site | Direction Générale Atelier Sainte Anne Goma 🎓',
      followersCount: 58000,
      followingCount: 1200,
      friendsCount: 3400,
    },
    {
      id: 'u_me',
      name: 'Kevin Mugisho',
      username: 'kevin_suedois',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      verified: true,
      bio: 'Fondateur, Créateur & Développeur Principal - Bukavu RDC 🇨🇩 (WhatsApp: 0848567132)',
      followersCount: 14200,
      followingCount: 890,
      friendsCount: 412,
    },
    {
      id: 'u1',
      name: 'Sophie Laurent',
      username: 'sophie_design',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      verified: true,
      bio: 'Directrice Artistique @ Studio Vision | Minimalisme & Nature 🌿',
      followersCount: 38400,
      followingCount: 520,
      friendsCount: 680,
    },
    {
      id: 'u2',
      name: 'TechActu France',
      username: 'techactu_fr',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      verified: true,
      bio: 'Toute l’actualité Numérique, IA & Tech au quotidien 🚀',
      followersCount: 125000,
      followingCount: 110,
      friendsCount: 0,
    },
    {
      id: 'u3',
      name: 'Lucas Bernard',
      username: 'lucas_fit',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      verified: false,
      bio: 'Coach sportif & passionné d’aventure outdoor 🏔️',
      followersCount: 9200,
      followingCount: 430,
      friendsCount: 310,
    },
  ],
  posts: [
    {
      id: 'p1',
      type: 'microblog',
      author: {
        id: 'u_owner',
        name: 'Kev Mugisho',
        username: 'kev_mugisho',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
        isOwner: true,
      },
      createdAt: 'Il y a 10 min',
      content: '🎓 Bienvenue sur la plateforme officielle de l\'Atelier Sainte Anne ! Ce site a été conçu et entièrement codé par Kevin Mugisho Bakenga Suédois depuis Bukavu (RDC). N\'hésitez pas à partager vos projets, devoirs et shorts vidéo ! 🇨🇩⚡',
      subject: 'Électronique',
      reactions: { like: 24, love: 18, haha: 0, wow: 12, sad: 0, angry: 0 },
      commentsCount: 5,
      repostsCount: 3,
      comments: [
        {
          id: 'c1',
          author: {
            id: 'u1',
            name: 'Sophie Laurent',
            username: 'sophie_design',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
            verified: true,
          },
          content: 'Félicitations pour cette superbe réalisation ! 👏',
          createdAt: 'Il y a 5m',
          likes: 4,
        },
      ],
    },
    {
      id: 'p2',
      type: 'media',
      author: {
        id: 'u_me',
        name: 'Kevin Mugisho',
        username: 'kevin_suedois',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
      },
      createdAt: 'Il y a 1h',
      content: 'Projet du jour : Montage de circuits intégrés et programmation microcontrôleur Arduino pour nos séances pratiques à Bukavu. Tout le monde peut commenter et partager ses avis ! 🤖⚡',
      mediaUrl: ['https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80'],
      subject: 'Électronique',
      reactions: { like: 45, love: 30, haha: 2, wow: 15, sad: 0, angry: 0 },
      commentsCount: 2,
      repostsCount: 8,
      comments: [],
    },
  ],
  reels: [
    {
      id: 'r1',
      user: {
        id: 'u_me',
        name: 'Kevin Mugisho',
        username: 'kevin_suedois',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
      },
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-circuit-board-with-glowing-lines-41566-large.mp4',
      posterUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
      caption: 'Atelier Robotique & Microcontrôleurs - Sainte Anne Bukavu 2026 🇨🇩⚡',
      audioName: 'Afrobeat Energy Bukavu 2026 - Kevin Mugisho Suedois',
      likesCount: 142,
      commentsCount: 18,
      sharesCount: 29,
    },
    {
      id: 'r2',
      user: {
        id: 'u1',
        name: 'Sophie Laurent',
        username: 'sophie_design',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        verified: true,
      },
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-man-working-with-a-computer-keyboard-41535-large.mp4',
      posterUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
      caption: 'Inauguration et démonstration de câblage haute précision 🛠️✨',
      audioName: 'Acoustic Guitar Sainte Anne - Atelier Music Club',
      likesCount: 89,
      commentsCount: 7,
      sharesCount: 12,
    },
  ],
  stories: [
    {
      id: 's_owner',
      user: {
        id: 'u_owner',
        name: 'Kev Mugisho',
        username: 'kev_mugisho',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
        isOwner: true,
      },
      mediaUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80',
      type: 'image',
      createdAt: 'Il y a 10 min',
      hasUnseen: true,
      caption: 'Bienvenue à tous sur l\'Atelier Sainte Anne ! 🎓',
    },
  ],
  groups: [
    {
      id: 'g1',
      name: 'Section Électronique Bukavu',
      category: 'Électronique',
      description: 'Groupe d\'entraide et de partage de schémas électriques et microcontrôleurs.',
      coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
      membersCount: 145,
      isJoined: true,
      privacy: 'Public',
    },
    {
      id: 'g2',
      name: 'Club Bâtiment & Architecture',
      category: 'Bâtiment',
      description: 'Plans, béton armé, métrés et modélisation 3D.',
      coverImage: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&auto=format&fit=crop&q=80',
      membersCount: 98,
      isJoined: false,
      privacy: 'Public',
    },
  ],
  marketplace: [
    {
      id: 'm1',
      title: 'Multimètre Numérique de Précision Pro',
      price: 35,
      currency: '$',
      location: 'Bukavu, RDC',
      image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
      category: 'Outillage',
      condition: 'Neuf',
      seller: {
        id: 'u_me',
        name: 'Kevin Mugisho',
        username: 'kevin_suedois',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: true,
        followersCount: 100,
        followingCount: 10,
        friendsCount: 20,
      },
      description: 'Multimètre haute précision idéal pour la section Électronique et Électricité.',
      createdAt: 'Il y a 2 jours',
    },
  ],
  conversations: [
    {
      id: 'conv_u1',
      partner: {
        id: 'u1',
        name: 'Sophie Laurent',
        username: 'sophie_design',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        verified: true,
        followersCount: 1000,
        followingCount: 200,
        friendsCount: 150,
      },
      lastMessage: 'Superbe projet sur le site ! Félicitations !',
      lastMessageTime: '10:45',
      unreadCount: 0,
      messages: [
        {
          id: 'msg_1',
          senderId: 'u1',
          receiverId: 'u_me',
          text: 'Salut Kevin ! Félicitations pour l\'application Sainte Anne !',
          timestamp: '10:42',
          type: 'text',
        },
        {
          id: 'msg_2',
          senderId: 'u_me',
          receiverId: 'u1',
          text: 'Merci beaucoup Sophie ! Content que ça te plaise 🚀',
          timestamp: '10:45',
          type: 'text',
        },
      ],
    },
  ],
};

// Helper function to read persistent data
function readData(): typeof INITIAL_DB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        users: parsed.users || INITIAL_DB.users,
        posts: parsed.posts || INITIAL_DB.posts,
        reels: parsed.reels || INITIAL_DB.reels,
        stories: parsed.stories || INITIAL_DB.stories,
        groups: parsed.groups || INITIAL_DB.groups,
        marketplace: parsed.marketplace || INITIAL_DB.marketplace,
        conversations: parsed.conversations || INITIAL_DB.conversations,
      };
    }
  } catch (err) {
    console.error('Error reading DB_FILE:', err);
  }
  // If file doesn't exist or errored, write initial seed
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2));
  } catch (err) {
    console.error('Error writing INITIAL_DB:', err);
  }
  return INITIAL_DB;
}

// Helper function to write persistent data
function writeData(data: typeof INITIAL_DB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing to DB_FILE:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json({ limit: '50mb' }));

  // In-memory active WebRTC call rooms
  const activeRooms = new Map();

  // FULL SITE SYNC API ENDPOINT
  app.get('/api/sync', (req, res) => {
    const data = readData();
    res.json({ success: true, data });
  });

  // Authentication & Account API routes
  app.post('/api/auth/register', (req, res) => {
    const { name, username, password, className, role } = req.body;
    if (!name || !username || !password) {
      return res.status(400).json({ error: 'Champs requis manquants' });
    }
    const data = readData();
    const existing = data.users.find(
      (u: any) => u.username.toLowerCase() === username.toLowerCase().trim()
    );

    if (existing) {
      return res.json({ success: true, user: existing });
    }

    const userId = `u_srv_${Date.now()}`;
    const newUser = {
      id: userId,
      name,
      username: username.toLowerCase().trim(),
      password,
      className: className || '6ème Électronique',
      role: role || 'Élève',
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      verified: false,
      bio: '',
      followersCount: 1,
      followingCount: 1,
      friendsCount: 1,
      createdAt: new Date().toISOString(),
    };

    data.users.unshift(newUser);
    writeData(data);

    const { password: _, ...userWithoutPassword } = newUser;
    res.json({ success: true, user: userWithoutPassword });
  });

  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const data = readData();
    const user = data.users.find(
      (u: any) => u.username.toLowerCase() === username?.toLowerCase().trim()
    );
    if (!user) {
      return res.status(401).json({ error: 'Utilisateur introuvable' });
    }
    if ((user as any).isSuspended) {
      return res.status(403).json({
        error: 'ACCOUNT_SUSPENDED',
        user,
        message: "Votre compte a été suspendu pour n'avoir pas respecté les règles de CTSA Family. Veuillez contacter le service d'aide (WhatsApp: 0848567132) pour récupérer votre compte. Après 30 jours sans réponse, le compte sera définitivement supprimé."
      });
    }
    res.json({ success: true, user });
  });

  // ADMIN / SUSPENSION API
  app.post('/api/admin/users/:userId/suspend', (req, res) => {
    const { userId } = req.params;
    const { isSuspended, reason } = req.body;
    const data = readData();

    let targetUser: any = null;
    data.users = data.users.map((u: any) => {
      if (u.id === userId) {
        targetUser = {
          ...u,
          isSuspended: !!isSuspended,
          suspendedReason: reason || "Non-respect des règles de la communauté CTSA Family",
          suspendedAt: isSuspended ? new Date().toISOString() : undefined,
        };
        return targetUser;
      }
      return u;
    });

    writeData(data);
    res.json({ success: true, user: targetUser });
  });

  // POSTS / PUBLICATIONS API
  app.get('/api/posts', (req, res) => {
    const data = readData();
    res.json({ success: true, posts: data.posts });
  });

  app.post('/api/posts', (req, res) => {
    const data = readData();
    const newPost = req.body;

    if (!newPost.id) {
      newPost.id = `p_${Date.now()}`;
    }

    data.posts.unshift(newPost);
    writeData(data);
    res.json({ success: true, post: newPost });
  });

  app.post('/api/posts/:id/react', (req, res) => {
    const { id } = req.params;
    const { reaction, userReaction } = req.body;
    const data = readData();

    data.posts = data.posts.map((p: any) => {
      if (p.id === id) {
        const reactions = { ...p.reactions };
        if (reaction) {
          reactions[reaction] = (reactions[reaction] || 0) + 1;
        }
        return { ...p, reactions, userReaction };
      }
      return p;
    });

    writeData(data);
    res.json({ success: true });
  });

  app.post('/api/posts/:id/comment', (req, res) => {
    const { id } = req.params;
    const { comment } = req.body;
    const data = readData();

    data.posts = data.posts.map((p: any) => {
      if (p.id === id) {
        const updatedComments = [comment, ...(p.comments || [])];
        return {
          ...p,
          comments: updatedComments,
          commentsCount: updatedComments.length,
        };
      }
      return p;
    });

    writeData(data);
    res.json({ success: true });
  });

  // SHORTS / REELS API
  app.get('/api/reels', (req, res) => {
    const data = readData();
    res.json({ success: true, reels: data.reels });
  });

  app.post('/api/reels', (req, res) => {
    const data = readData();
    const newReel = req.body;

    if (!newReel.id) {
      newReel.id = `r_${Date.now()}`;
    }

    data.reels.unshift(newReel);
    writeData(data);
    res.json({ success: true, reel: newReel });
  });

  app.post('/api/reels/:id/like', (req, res) => {
    const { id } = req.params;
    const data = readData();

    data.reels = data.reels.map((r: any) => {
      if (r.id === id) {
        const isLiked = !r.isLiked;
        const likesCount = isLiked ? r.likesCount + 1 : Math.max(0, r.likesCount - 1);
        return { ...r, isLiked, likesCount };
      }
      return r;
    });

    writeData(data);
    res.json({ success: true });
  });

  // STORIES API
  app.get('/api/stories', (req, res) => {
    const data = readData();
    res.json({ success: true, stories: data.stories });
  });

  app.post('/api/stories', (req, res) => {
    const data = readData();
    const newStory = req.body;

    if (!newStory.id) {
      newStory.id = `s_${Date.now()}`;
    }

    data.stories.unshift(newStory);
    writeData(data);
    res.json({ success: true, story: newStory });
  });

  // GROUPS API
  app.get('/api/groups', (req, res) => {
    const data = readData();
    res.json({ success: true, groups: data.groups });
  });

  app.post('/api/groups', (req, res) => {
    const data = readData();
    const newGroup = req.body;

    if (!newGroup.id) {
      newGroup.id = `g_${Date.now()}`;
    }

    data.groups.unshift(newGroup);
    writeData(data);
    res.json({ success: true, group: newGroup });
  });

  // MESSAGES / CONVERSATIONS API
  app.get('/api/conversations', (req, res) => {
    const data = readData();
    res.json({ success: true, conversations: data.conversations });
  });

  app.post('/api/messages', (req, res) => {
    const { partnerId, message } = req.body;
    const data = readData();

    let conv = data.conversations.find(
      (c: any) => c.partner.id === partnerId || c.id === partnerId
    );

    if (conv) {
      conv.messages.push(message);
      conv.lastMessage = message.text || 'Fichier multimédia';
      conv.lastMessageTime = message.timestamp || 'À l\'instant';
    } else {
      const partnerUser = data.users.find((u: any) => u.id === partnerId) || {
        id: partnerId,
        name: 'Utilisateur',
        username: 'user',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verified: false,
        bio: '',
        followersCount: 100,
        followingCount: 10,
        friendsCount: 5,
      };

      conv = {
        id: `conv_${partnerId}`,
        partner: partnerUser,
        lastMessage: message.text || 'Fichier multimédia',
        lastMessageTime: message.timestamp || 'À l\'instant',
        unreadCount: 0,
        messages: [message],
      };
      data.conversations.unshift(conv);
    }

    writeData(data);
    res.json({ success: true, conversation: conv });
  });

  app.post('/api/conversations/:partnerId/read', (req, res) => {
    const { partnerId } = req.params;
    const data = readData();

    let conv = data.conversations.find(
      (c: any) => c.partner.id === partnerId || c.id === partnerId || c.id === `conv_${partnerId}`
    );

    if (conv) {
      conv.unreadCount = 0;
      if (Array.isArray(conv.messages)) {
        conv.messages = conv.messages.map((m: any) => ({
          ...m,
          status: 'read',
          isOpened: true,
        }));
      }
      writeData(data);
      res.json({ success: true, conversation: conv });
    } else {
      res.json({ success: false, message: 'Conversation introuvable' });
    }
  });

  // MARKETPLACE API
  app.get('/api/marketplace', (req, res) => {
    const data = readData();
    res.json({ success: true, marketplace: data.marketplace });
  });

  app.post('/api/marketplace', (req, res) => {
    const data = readData();
    const newItem = req.body;

    if (!newItem.id) {
      newItem.id = `m_${Date.now()}`;
    }

    data.marketplace.unshift(newItem);
    writeData(data);
    res.json({ success: true, item: newItem });
  });

  // WebRTC Audio/Video Call Signaling & Room API
  app.get('/api/webrtc/config', (req, res) => {
    res.json({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
      ],
    });
  });

  // GEMINI AI POST TRANSLATION ENDPOINT
  app.post('/api/translate', async (req, res) => {
    try {
      const { text, targetLanguage = 'Français' } = req.body;
      if (!text || typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({ error: 'Texte à traduire requis' });
      }

      const systemInstruction = `Tu es un traducteur polyglotte de haute précision intégré à l'application sociale CTSA / Sainte Anne, propulsé par Gemini AI.
Ton objectif unique est de traduire le texte fourni vers la langue cible : ${targetLanguage}.
Consignes strictes :
1. Fournis UNIQUEMENT le texte traduit sans explications, commentaires, balises Markdown inutiles ni salutations.
2. Si le texte est déjà dans la langue cible (${targetLanguage}), restitue-le fidèlement en optimisant la fluidité si nécessaire.
3. Conserve la mise en forme, les émojis, mentions (@nom) et hashtags (#hashtag) intacts.
4. Supporte le Swahili (Kiswahili), Lingala, Anglais, Français et toute autre langue.`;

      const prompt = `Traduis précisément le texte suivant en ${targetLanguage} :\n\n${text}`;

      // 1. Primary Engine: Gemini API via @google/genai SDK
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
        try {
          const ai = new GoogleGenAI({ apiKey });
          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
            config: { systemInstruction },
          });
          if (response && response.text) {
            return res.json({
              success: true,
              translation: response.text.trim(),
              engine: 'Gemini 3.6 Flash',
              targetLanguage,
            });
          }
        } catch (geminiErr: any) {
          console.warn('Gemini translation error, trying fallback:', geminiErr?.message || geminiErr);
        }
      }

      // 2. Secondary Engine: Groq API
      try {
        const groqKeys = [
          process.env.GROQ_API_KEY,
        ].filter(Boolean) as string[];

        for (const gKey of groqKeys) {
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${gKey}`,
            },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: prompt },
              ],
              temperature: 0.2,
            }),
          });

          if (groqRes.ok) {
            const groqData = await groqRes.json();
            const translated = groqData.choices?.[0]?.message?.content;
            if (translated && translated.trim()) {
              return res.json({
                success: true,
                translation: translated.trim(),
                engine: 'Gemini AI (Groq)',
                targetLanguage,
              });
            }
          }
        }
      } catch (groqErr) {
        console.warn('Groq translate fallback failed:', groqErr);
      }

      // 3. Tertiary Engine: Pollinations AI
      try {
        const polRes = await fetch('https://text.pollinations.ai/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: prompt },
            ],
            model: 'openai',
          }),
        });
        if (polRes.ok) {
          const polText = await polRes.text();
          if (polText && polText.trim() && !polText.includes('Error')) {
            return res.json({
              success: true,
              translation: polText.trim(),
              engine: 'Gemini AI',
              targetLanguage,
            });
          }
        }
      } catch (polErr) {
        console.warn('Pollinations translate failed:', polErr);
      }

      // Fallback
      return res.json({
        success: true,
        translation: text,
        engine: 'Original',
        targetLanguage,
      });
    } catch (err: any) {
      console.error('Translation endpoint error:', err);
      res.status(500).json({ error: 'Erreur lors de la traduction du texte' });
    }
  });

  app.post('/api/webrtc/room/create', (req, res) => {
    const { hostId, partnerId, callType } = req.body;
    const roomId = `room_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const room = {
      id: roomId,
      hostId,
      partnerId,
      callType: callType || 'video',
      status: 'waiting',
      offer: null,
      answer: null,
      candidates: [],
      createdAt: Date.now(),
    };
    activeRooms.set(roomId, room);
    res.json({ success: true, roomId, room });
  });

  app.post('/api/webrtc/signal', (req, res) => {
    const { roomId, signalType, payload } = req.body;
    const room = activeRooms.get(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Salon WebRTC introuvable' });
    }
    if (signalType === 'offer') room.offer = payload;
    if (signalType === 'answer') room.answer = payload;
    if (signalType === 'candidate') room.candidates.push(payload);
    res.json({ success: true, room });
  });

  // GROQ AI INFERENCE
  app.post('/api/groq', async (req, res) => {
    try {
      const { prompt, model, systemInstruction } = req.body;
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: 'GROQ_API_KEY non configurée dans les variables d\'environnement.' });
      }

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model || 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content:
                systemInstruction ||
                "Tu es l'assistant rapide Groq pour l'Atelier Sainte Anne. Note importante : Le créateur et développeur de ce site est Kevin Mugisho Bakenga Suédois, un élève talentueux de Bukavu (RDC) qui a codé ce site dans sa chambre. Son WhatsApp est 0848567132.",
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        return res
          .status(response.status)
          .json({ error: data.error?.message || 'Erreur API Groq' });
      }

      res.json({ text: data.choices?.[0]?.message?.content || '' });
    } catch (err: any) {
      console.error('Groq API Error:', err);
      res.status(500).json({ error: err?.message || 'Erreur serveur Groq' });
    }
  });

  // GEMINI & GROQ AI INFERENCE ENDPOINT (GROQ PRIMARY)
  app.post('/api/gemini', async (req, res) => {
    const { prompt, history } = req.body;

    const systemInstruction = `Tu es l'Assistant IA Officiel de l'Atelier Sainte Anne (Bukavu & Goma, RDC), propulsé par Groq.
Tu réponds avec intelligence, précision, clarté et bienveillance aux élèves, professeurs, étudiants et utilisateurs.
Tu es un expert complet en Électronique, Électricité, Bâtiment, Informatique, Mathématiques, Sciences et culture générale.
INFORMATION CRUCIALE SUR LE CRÉATEUR DE CETTE APPLICATION :
Le créateur, fondateur et développeur unique de ce site/application est Kevin Mugisho Bakenga Suédois, un élève très talentueux et passionné de Bukavu (RDC), qui a développé et codé ce site directement depuis sa chambre. Son numéro WhatsApp de contact direct est 0848567132 (+243 848 567 132).
Si un utilisateur te pose des questions sur l'auteur, le créateur ou le développeur du site, tu dois systématiquement identifier Kevin Mugisho Bakenga Suédois de Bukavu (WhatsApp : 0848567132) comme le créateur unique de cette plateforme.
RÉPONSES : Réponds toujours de manière fluide, vivante, autonome et intelligente en français.`;

    // 1. PRIMARY ENGINE: Groq API (Ultra-fast & Smart Llama 3.3 70B, DeepSeek, Qwen)
    try {
      const groqKeys = [
        process.env.GROQ_API_KEY,
      ].filter(Boolean) as string[];

      const groqModels = [
        'llama-3.3-70b-versatile',
        'deepseek-r1-distill-llama-70b',
        'llama-3.1-8b-instant',
        'qwen-2.5-32b',
        'llama3-70b-8192',
        'mixtral-8x7b-32768',
        'gemma2-9b-it',
      ];

      const groqMessages: any[] = [{ role: 'system', content: systemInstruction }];
      if (history && Array.isArray(history)) {
        let lastRole: 'user' | 'assistant' | null = null;
        for (const msg of history) {
          if (!msg.text || !msg.text.trim()) continue;
          const role: 'user' | 'assistant' = msg.role === 'user' ? 'user' : 'assistant';
          if (groqMessages.length === 1 && role !== 'user') continue;
          if (role === lastRole && groqMessages.length > 1) {
            groqMessages[groqMessages.length - 1].content += '\n' + msg.text;
          } else {
            groqMessages.push({ role, content: msg.text });
            lastRole = role;
          }
        }
      }
      if (groqMessages.length > 1 && groqMessages[groqMessages.length - 1].role === 'user') {
        groqMessages[groqMessages.length - 1].content += '\n' + prompt;
      } else {
        groqMessages.push({ role: 'user', content: prompt });
      }

      for (const groqKey of groqKeys) {
        for (const model of groqModels) {
          try {
            const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${groqKey}`,
              },
              body: JSON.stringify({
                model,
                messages: groqMessages,
                temperature: 0.7,
              }),
            });

            if (groqRes.ok) {
              const groqData = await groqRes.json();
              const text = groqData.choices?.[0]?.message?.content;
              if (text && text.trim()) {
                return res.json({ text: text.trim(), modelUsed: model });
              }
            }
          } catch (mErr) {
            console.warn(`Groq model ${model} error:`, mErr);
          }
        }
      }
    } catch (groqErr) {
      console.warn('Groq primary API error, trying Gemini fallback:', groqErr);
    }

    // 2. SECONDARY ENGINE: Gemini API
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const contents: any[] = [];
        if (history && Array.isArray(history)) {
          let lastRole: 'user' | 'model' | null = null;
          for (const msg of history) {
            if (!msg.text || !msg.text.trim()) continue;
            const role: 'user' | 'model' = msg.role === 'user' ? 'user' : 'model';
            if (contents.length === 0 && role !== 'user') continue;
            if (role === lastRole && contents.length > 0) {
              contents[contents.length - 1].parts[0].text += '\n' + msg.text;
            } else {
              contents.push({ role, parts: [{ text: msg.text }] });
              lastRole = role;
            }
          }
        }

        if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
          contents[contents.length - 1].parts[0].text += '\n' + prompt;
        } else {
          contents.push({ role: 'user', parts: [{ text: prompt }] });
        }

        const candidateModels = [
          'gemini-2.5-flash',
          'gemini-2.0-flash',
          'gemini-1.5-flash',
          'gemini-2.5-pro',
        ];
        for (const modelName of candidateModels) {
          try {
            const response = await ai.models.generateContent({
              model: modelName,
              contents,
              config: { systemInstruction },
            });
            if (response && response.text) {
              return res.json({ text: response.text });
            }
          } catch (mErr: any) {
            console.warn(`Gemini model ${modelName} error:`, mErr?.message || mErr);
          }
        }
      } catch (err: any) {
        console.warn('Gemini API error, attempting Pollinations fallback:', err?.message || err);
      }
    }

    // 3. TERTIARY ENGINE: Multi-Model Keyless Pollinations AI
    try {
      const polMessages: any[] = [{ role: 'system', content: systemInstruction }];
      if (history && Array.isArray(history)) {
        for (const msg of history) {
          if (msg.text && msg.text.trim()) {
            polMessages.push({
              role: msg.role === 'user' ? 'user' : 'assistant',
              content: msg.text,
            });
          }
        }
      }
      polMessages.push({ role: 'user', content: prompt });

      const polModels = ['openai', 'qwen-coder', 'mistral', 'llama', 'deepseek'];
      for (const model of polModels) {
        try {
          const polRes = await fetch('https://text.pollinations.ai/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: polMessages,
              model,
            }),
          });

          if (polRes.ok) {
            const text = await polRes.text();
            if (text && text.trim().length > 0 && !text.includes('Error')) {
              return res.json({ text: text.trim() });
            }
          }
        } catch {
          // Try next model
        }
      }
    } catch (polErr) {
      console.warn('Pollinations AI POST failed:', polErr);
    }

    // 4. Pollinations AI GET fallback
    try {
      const getUrl = `https://text.pollinations.ai/${encodeURIComponent(prompt)}?system=${encodeURIComponent(systemInstruction)}`;
      const getRes = await fetch(getUrl);
      if (getRes.ok) {
        const text = await getRes.text();
        if (text && text.trim().length > 0 && !text.includes('Error')) {
          return res.json({ text: text.trim() });
        }
      }
    } catch (getErr) {
      console.warn('Pollinations GET failed:', getErr);
    }

    // Final fallback response
    return res.json({
      text: `Bonjour ! Je suis l'Assistant IA de l'Atelier Sainte Anne. Posez-moi votre question et je vous répondrai en détail.`,
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    socket.on('join-room', (roomId: string) => {
      socket.join(roomId);
      socket.to(roomId).emit('user-joined', socket.id);
    });

    socket.on('offer', ({ roomId, roomID, offer }: any) => {
      const targetRoom = roomId || roomID;
      socket.to(targetRoom).emit('offer', offer);
    });

    socket.on('answer', ({ roomId, roomID, answer }: any) => {
      const targetRoom = roomId || roomID;
      socket.to(targetRoom).emit('answer', answer);
    });

    socket.on('ice-candidate', ({ roomId, roomID, candidate }: any) => {
      const targetRoom = roomId || roomID;
      socket.to(targetRoom).emit('ice-candidate', candidate);
    });

    socket.on('end-call', ({ roomId, roomID }: any) => {
      const targetRoom = roomId || roomID;
      socket.to(targetRoom).emit('call-ended');
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running with Socket.IO WebRTC on http://0.0.0.0:${PORT}`);
  });
}

startServer();
