import React, { useState, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { BACKEND_URL, getApiUrl } from '../config';
import { ChatConversation, User, Message } from '../types';
import { checkContentModeration } from '../utils/moderation';
import {
  Send,
  Image as ImageIcon,
  Smile,
  CheckCircle2,
  X,
  Phone,
  Video,
  Mic,
  Play,
  Pause,
  PhoneOff,
  MicOff,
  VideoOff,
  Search,
  Maximize2,
  Minimize2,
  Flame,
  Users,
  Eye,
  EyeOff,
  Volume2,
  Check,
  CheckCheck,
  Pencil,
  Trash2,
  Share2,
  Copy,
  MoreVertical,
  CornerUpRight,
  ArrowLeft,
  Heart,
  ThumbsUp,
  Laugh,
  Pin,
  Star,
  VolumeX,
  Download,
  Filter,
  Sparkles,
  RotateCcw,
  ChevronDown,
  Reply,
  Paperclip,
  FileText,
} from 'lucide-react';

interface DirectMessagesProps {
  conversations: ChatConversation[];
  currentUser: User;
  activePartner: User | null;
  onSendMessage: (
    partnerId: string,
    text: string,
    extra?: {
      mediaUrl?: string;
      audioUrl?: string;
      audioDuration?: number;
      type?: 'text' | 'image' | 'audio' | 'call_log';
      isViewOnce?: boolean;
    }
  ) => void;
  onClose?: () => void;
  initialCallType?: 'audio' | 'video' | null;
}

export const DirectMessages: React.FC<DirectMessagesProps> = ({
  conversations,
  currentUser,
  activePartner,
  onSendMessage,
  onClose,
  initialCallType,
}) => {
  // Local reactive conversations state
  const [localConvs, setLocalConvs] = useState<ChatConversation[]>(conversations);

  useEffect(() => {
    setLocalConvs(conversations);
  }, [conversations]);

  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    activePartner ? activePartner.id : conversations[0]?.partner.id || ''
  );

  // Responsive mobile view state (when true on mobile/click friend, conversation opens full screen)
  const [isMobileChatOpen, setIsMobileChatOpen] = useState<boolean>(!!activePartner);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(true); // Default to full screen window view on select

  const [textInput, setTextInput] = useState('');
  const [contactSearch, setContactSearch] = useState('');
  const [isVanishMode, setIsVanishMode] = useState(false);
  const [isViewOnceNext, setIsViewOnceNext] = useState(false);
  const [isGroupCall, setIsGroupCall] = useState(false);

  // Online & Typing status states
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Message modification & management states
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>('');
  const [actionMenuMsgId, setActionMenuMsgId] = useState<string | null>(null);
  const [forwardModalMsg, setForwardModalMsg] = useState<Message | null>(null);
  const [toastNotif, setToastNotif] = useState<string | null>(null);

  // View once viewer state
  const [viewOnceModal, setViewOnceModal] = useState<{
    msg: Message;
    partnerName: string;
  } | null>(null);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingIntervalRef = useRef<any>(null);

  // New Chat Enhancement States
  const [convFilter, setConvFilter] = useState<'all' | 'classmates' | 'unread' | 'favorites'>('all');
  const [audioSpeed, setAudioSpeed] = useState<number>(1);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [isSearchingInChat, setIsSearchingInChat] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [showQuickReplies, setShowQuickReplies] = useState(false);

  // Audio/Video Call modal state
  const [activeCall, setActiveCall] = useState<{ type: 'audio' | 'video'; partner: User } | null>(null);
  const [isCallMinimized, setIsCallMinimized] = useState(false);
  const [isGroupCallMinimized, setIsGroupCallMinimized] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [callMuted, setCallMuted] = useState(false);
  const [callVideoOff, setCallVideoOff] = useState(false);
  const [callStatusState, setCallStatusState] = useState<'connecting' | 'connected'>('connecting');
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const currentRoomIdRef = useRef<string | null>(null);
  const callIntervalRef = useRef<any>(null);

  // Audio playing state inside messages
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Auto-scroll ref, drag-scroll feed & Image preview state
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const scrollFeedRef = useRef<HTMLDivElement | null>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [replyingToMsg, setReplyingToMsg] = useState<Message | null>(null);

  // Drag to scroll feed & pull-down-to-dismiss state
  const [isMouseDownFeed, setIsMouseDownFeed] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);
  const [scrollTopStart, setScrollTopStart] = useState(0);
  const [pullDownDistance, setPullDownDistance] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Filter conversations by search term and filter tab
  const filteredConversations = localConvs.filter((c) => {
    const matchesSearch =
      c.partner.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
      c.partner.username.toLowerCase().includes(contactSearch.toLowerCase()) ||
      (c.partner.className && c.partner.className.toLowerCase().includes(contactSearch.toLowerCase()));

    if (!matchesSearch) return false;
    if (convFilter === 'classmates') {
      return (
        c.partner.className &&
        currentUser.className &&
        c.partner.className.trim().toLowerCase() === currentUser.className.trim().toLowerCase()
      );
    }
    if (convFilter === 'unread') return c.unreadCount > 0;
    if (convFilter === 'favorites') return !!c.isFavorite;
    return true;
  });

  const currentConv = localConvs.find((c) => c.partner.id === selectedPartnerId) || localConvs[0];

  // Pin & Star Message Handlers
  const handleTogglePinMsg = (msgId: string) => {
    if (!currentConv) return;
    setLocalConvs((prev) =>
      prev.map((c) => {
        if (c.partner.id !== currentConv.partner.id) return c;
        const targetMsg = c.messages.find((m) => m.id === msgId);
        const willPin = !targetMsg?.isPinned;
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === msgId ? { ...m, isPinned: willPin } : m
          ),
        };
      })
    );
    setActionMenuMsgId(null);
    showToast('📌 Message épinglé en haut de la conversation !');
  };

  const handleToggleStarMsg = (msgId: string) => {
    if (!currentConv) return;
    setLocalConvs((prev) =>
      prev.map((c) => {
        if (c.partner.id !== currentConv.partner.id) return c;
        const targetMsg = c.messages.find((m) => m.id === msgId);
        const willStar = !targetMsg?.isStarred;
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === msgId ? { ...m, isStarred: willStar } : m
          ),
        };
      })
    );
    setActionMenuMsgId(null);
    showToast('⭐ Message ajouté aux favoris !');
  };

  const handleToggleFavConv = (partnerId: string) => {
    setLocalConvs((prev) =>
      prev.map((c) => (c.partner.id === partnerId ? { ...c, isFavorite: !c.isFavorite } : c))
    );
    showToast('🌟 Liste des favoris mise à jour !');
  };

  const handleToggleMuteConv = (partnerId: string) => {
    setLocalConvs((prev) =>
      prev.map((c) => (c.partner.id === partnerId ? { ...c, isMuted: !c.isMuted } : c))
    );
    showToast('🔔 Statut des notifications modifié !');
  };

  const handleClearChatHistory = () => {
    if (!currentConv) return;
    if (confirm(`Effacer tout l'historique des messages avec ${currentConv.partner.name} ?`)) {
      setLocalConvs((prev) =>
        prev.map((c) =>
          c.partner.id === currentConv.partner.id ? { ...c, messages: [], lastMessage: 'Aucun message' } : c
        )
      );
      showToast('🧹 Historique des messages effacé.');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollToBottom(false);
  };

  const handleScrollFeed = () => {
    if (!scrollFeedRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollFeedRef.current;
    // Show button if scrolled up more than 100px from bottom
    const isFarFromBottom = scrollHeight - scrollTop - clientHeight > 100;
    setShowScrollToBottom(isFarFromBottom);
  };

  const handleMouseDownFeed = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, textarea, a, label, img')) return;
    setIsMouseDownFeed(true);
    setDragStartY(e.clientY);
    if (scrollFeedRef.current) {
      setScrollTopStart(scrollFeedRef.current.scrollTop);
    }
  };

  const handleMouseMoveFeed = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isMouseDownFeed || !scrollFeedRef.current) return;
    const deltaY = e.clientY - dragStartY;
    if (scrollTopStart === 0 && deltaY > 0) {
      setPullDownDistance(Math.min(deltaY, 140));
    } else {
      setPullDownDistance(0);
      scrollFeedRef.current.scrollTop = scrollTopStart - deltaY;
    }
  };

  const handleMouseUpFeed = () => {
    if (pullDownDistance > 90) {
      setIsMobileChatOpen(false);
      if (onClose) onClose();
    }
    setPullDownDistance(0);
    setIsMouseDownFeed(false);
  };

  // Touch drag-to-scroll & swipe down to dismiss for Android & iOS mobile devices
  const handleTouchStartFeed = (e: React.TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, textarea, a, label, img')) return;
    if (e.touches.length === 1) {
      setIsMouseDownFeed(true);
      setDragStartY(e.touches[0].clientY);
      if (scrollFeedRef.current) {
        setScrollTopStart(scrollFeedRef.current.scrollTop);
      }
    }
  };

  const handleTouchMoveFeed = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isMouseDownFeed || !scrollFeedRef.current || e.touches.length !== 1) return;
    const deltaY = e.touches[0].clientY - dragStartY;
    if (scrollTopStart === 0 && deltaY > 0) {
      setPullDownDistance(Math.min(deltaY, 140));
    } else {
      setPullDownDistance(0);
      scrollFeedRef.current.scrollTop = scrollTopStart - deltaY;
    }
  };

  const handleTouchEndFeed = () => {
    if (pullDownDistance > 90) {
      setIsMobileChatOpen(false);
      if (onClose) onClose();
    }
    setPullDownDistance(0);
    setIsMouseDownFeed(false);
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedPartnerId, currentConv?.messages?.length, isPartnerTyping]);

  const showToast = (msg: string) => {
    setToastNotif(msg);
    setTimeout(() => setToastNotif(null), 2500);
  };

  // Mark current conversation as read/seen when opened or selected
  const markCurrentConvAsRead = (partnerId: string) => {
    if (!partnerId) return;

    setLocalConvs((prev) =>
      prev.map((c) => {
        if (c.partner.id !== partnerId && c.id !== partnerId) return c;
        const needsUpdate =
          c.unreadCount > 0 ||
          c.messages.some((m) => m.senderId !== currentUser.id && m.status !== 'read');
        if (!needsUpdate) return c;

        return {
          ...c,
          unreadCount: 0,
          messages: c.messages.map((m) =>
            m.senderId !== currentUser.id
              ? { ...m, status: 'read', isOpened: true }
              : m
          ),
        };
      })
    );

    fetch(getApiUrl(`/api/conversations/${partnerId}/read`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => {});
  };

  useEffect(() => {
    if (selectedPartnerId) {
      markCurrentConvAsRead(selectedPartnerId);
    }
  }, [selectedPartnerId, isMobileChatOpen]);

  useEffect(() => {
    if (initialCallType) {
      handleStartCall(initialCallType);
    }
  }, [initialCallType]);

  const handleSelectFriend = (partnerId: string) => {
    setSelectedPartnerId(partnerId);
    setIsMobileChatOpen(true);
    setActionMenuMsgId(null);
    setEditingMsgId(null);
    markCurrentConvAsRead(partnerId);
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
    recordingIntervalRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1);
    }, 1000);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    const duration = recordingTime > 0 ? recordingTime : 4;
    
    const simulatedAudioUrl = 'https://actions.google.com/sounds/v1/ambiences/outdoor_synth.ogg';

    if (currentConv) {
      const audioText = isViewOnceNext ? '🎙️ Message vocal (Vue unique)' : '🎙️ Message vocal';
      onSendMessage(currentConv.partner.id, audioText, {
        audioUrl: simulatedAudioUrl,
        audioDuration: duration,
        type: 'audio',
        isViewOnce: isViewOnceNext || isVanishMode,
      });

      const newMsg: Message = {
        id: `m_${Date.now()}`,
        senderId: currentUser.id,
        receiverId: currentConv.partner.id,
        text: audioText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        audioUrl: simulatedAudioUrl,
        audioDuration: duration,
        type: 'audio',
        isViewOnce: isViewOnceNext || isVanishMode,
        isOpened: false,
      };

      setLocalConvs((prev) =>
        prev.map((c) =>
          c.partner.id === currentConv.partner.id
            ? {
                ...c,
                lastMessage: audioText,
                lastMessageTime: newMsg.timestamp,
                messages: [...c.messages, newMsg],
              }
            : c
        )
      );
    }
    setRecordingTime(0);
    setIsViewOnceNext(false);
  };

  const iceServersConfig: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
    ],
  };

  const createPeerConnection = (roomID: string) => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
    const pc = new RTCPeerConnection(iceServersConfig);
    peerConnectionRef.current = pc;

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current && socketRef.current.connected) {
        socketRef.current.emit('ice-candidate', { roomID, candidate: event.candidate });
      }
    };

    return pc;
  };

  const handleStartCall = async (type: 'audio' | 'video') => {
    if (!currentConv) return;
    setActiveCall({ type, partner: currentConv.partner });
    setIsCallMinimized(false);
    setCallDuration(0);
    setCallMuted(false);
    setCallVideoOff(false);
    setCallStatusState('connecting');

    const roomId = `room_${[currentUser.id, currentConv.partner.id].sort().join('_')}`;
    currentRoomIdRef.current = roomId;

    if (!socketRef.current) {
      socketRef.current = io(BACKEND_URL || undefined, {
        autoConnect: false,
        reconnection: true,
        reconnectionAttempts: 2,
        reconnectionDelay: 3000,
        timeout: 3000,
        transports: ['websocket', 'polling'],
      });
      socketRef.current.on('connect_error', () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
        }
      });
    }
    const socket = socketRef.current;
    if (!socket.connected) {
      try {
        socket.connect();
      } catch (e) {
        // Silently catch connection error
      }
    }

    try {
      const constraints: MediaStreamConstraints = {
        audio: true,
        video: type === 'video' ? { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } : false,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      localStreamRef.current = stream;

      if (localVideoRef.current && type === 'video') {
        localVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn('Accès caméra/micro WebRTC notice:', err);
    }

    socket.emit('join-room', roomId);

    socket.off('user-joined');
    socket.off('offer');
    socket.off('answer');
    socket.off('ice-candidate');
    socket.off('call-ended');

    socket.on('user-joined', async () => {
      const pc = createPeerConnection(roomId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('offer', { roomID: roomId, offer });
      setCallStatusState('connected');
    });

    socket.on('offer', async (offer: RTCSessionDescriptionInit) => {
      const pc = createPeerConnection(roomId);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('answer', { roomID: roomId, answer });
      setCallStatusState('connected');
    });

    socket.on('answer', async (answer: RTCSessionDescriptionInit) => {
      if (peerConnectionRef.current) {
        await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
        setCallStatusState('connected');
      }
    });

    socket.on('ice-candidate', async (candidate: RTCIceCandidateInit) => {
      if (candidate && peerConnectionRef.current) {
        try {
          await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.error('Error adding ICE candidate:', e);
        }
      }
    });

    socket.on('call-ended', () => {
      handleEndCall();
    });

    setCallStatusState('connected');

    if (callIntervalRef.current) clearInterval(callIntervalRef.current);
    callIntervalRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  const handleToggleMuteCall = () => {
    const nextMuted = !callMuted;
    setCallMuted(nextMuted);
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !nextMuted;
      });
    }
  };

  const handleToggleVideoCall = () => {
    const nextVideoOff = !callVideoOff;
    setCallVideoOff(nextVideoOff);
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = !nextVideoOff;
      });
    }
  };

  const handleEndCall = () => {
    if (socketRef.current && socketRef.current.connected && currentRoomIdRef.current) {
      socketRef.current.emit('end-call', { roomID: currentRoomIdRef.current });
    }

    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    if (activeCall && currentConv) {
      onSendMessage(
        currentConv.partner.id,
        `📞 Appel ${activeCall.type === 'video' ? 'Vidéo HD' : 'Audio'} terminé (${callDuration}s)`,
        { type: 'call_log' }
      );
    }
    setActiveCall(null);
    setIsCallMinimized(false);
    if (callIntervalRef.current) clearInterval(callIntervalRef.current);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!textInput.trim() && !selectedImage) || !currentConv) return;
    
    // Content safety moderation check
    const modCheck = checkContentModeration(textInput);
    if (!modCheck.isClean) {
      showToast(`⚠️ ${modCheck.reason || 'Message bloqué par le filtre de sécurité.'}`);
      return;
    }

    let baseText = textInput.trim() || (selectedImage ? (isViewOnceNext || isVanishMode ? '🔥 Photo en vue unique' : '📷 Photo') : '');
    if (replyingToMsg) {
      const replyAuthor = replyingToMsg.senderId === currentUser.id ? 'Vous' : currentConv.partner.name;
      const snippet = replyingToMsg.text ? (replyingToMsg.text.length > 40 ? replyingToMsg.text.slice(0, 40) + '...' : replyingToMsg.text) : 'Média';
      baseText = `↩️ Réponse à ${replyAuthor} : "${snippet}"\n${baseText}`;
    }
    const sentText = baseText;
    const media = selectedImage;
    const isViewOnce = isViewOnceNext || isVanishMode;
    const msgType: 'text' | 'image' = media ? 'image' : 'text';

    onSendMessage(currentConv.partner.id, sentText, {
      mediaUrl: media || undefined,
      type: msgType,
      isViewOnce,
    });

    const newMsg: Message = {
      id: `m_${Date.now()}`,
      senderId: currentUser.id,
      receiverId: currentConv.partner.id,
      text: sentText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mediaUrl: media || undefined,
      type: msgType,
      isViewOnce,
      isOpened: false,
      status: 'sent',
    };

    setLocalConvs((prev) =>
      prev.map((c) =>
        c.partner.id === currentConv.partner.id
          ? {
              ...c,
              lastMessage: isViewOnce ? '👁️ Photo à vue unique' : media ? '📷 Photo' : sentText,
              lastMessageTime: newMsg.timestamp,
              messages: [...c.messages, newMsg],
            }
          : c
      )
    );

    setSelectedImage(null);
    setTextInput('');
    setReplyingToMsg(null);
    setIsViewOnceNext(false);
    setShowEmojiPicker(false);

    // Simulate real-time partner reading & typing animation indicator
    setTimeout(() => {
      setIsPartnerTyping(true);
      setLocalConvs((prev) =>
        prev.map((c) => {
          if (c.partner.id !== currentConv.partner.id) return c;
          return {
            ...c,
            messages: c.messages.map((m) =>
              m.senderId === currentUser.id ? { ...m, status: 'read', isOpened: true } : m
            ),
          };
        })
      );

      fetch(getApiUrl(`/api/conversations/${currentConv.partner.id}/read`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }).catch(() => {});

      setTimeout(() => {
        setIsPartnerTyping(false);
      }, 2500);
    }, 1000);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setSelectedImage(evt.target.result as string);
          showToast('📸 Photo chargée ! Prête à être envoyée.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // --- EDIT MESSAGE FUNCTION ---
  const handleSaveEdit = (msgId: string) => {
    if (!editingText.trim() || !currentConv) return;
    setLocalConvs((prev) =>
      prev.map((c) => {
        if (c.partner.id !== currentConv.partner.id) return c;
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === msgId ? { ...m, text: editingText, isEdited: true } : m
          ),
        };
      })
    );
    setEditingMsgId(null);
    setEditingText('');
    setActionMenuMsgId(null);
    showToast('✏️ Message modifié !');
  };

  // --- DELETE MESSAGE FUNCTION ---
  const handleDeleteMsg = (msgId: string) => {
    if (!currentConv) return;
    setLocalConvs((prev) =>
      prev.map((c) => {
        if (c.partner.id !== currentConv.partner.id) return c;
        const updatedMsgs = c.messages.filter((m) => m.id !== msgId);
        const lastMsg = updatedMsgs[updatedMsgs.length - 1]?.text || 'Message effacé';
        return {
          ...c,
          lastMessage: lastMsg,
          messages: updatedMsgs,
        };
      })
    );
    setActionMenuMsgId(null);
    showToast('🗑️ Message effacé !');
  };

  // --- REACTION FUNCTION ---
  const handleAddReaction = (msgId: string, emoji: string) => {
    if (!currentConv) return;
    setLocalConvs((prev) =>
      prev.map((c) => {
        if (c.partner.id !== currentConv.partner.id) return c;
        return {
          ...c,
          messages: c.messages.map((m) => {
            if (m.id !== msgId) return m;
            const existingReactions = m.reactions || [];
            const foundIdx = existingReactions.findIndex((r) => r.emoji === emoji);
            let newReactions = [...existingReactions];
            if (foundIdx > -1) {
              newReactions[foundIdx] = {
                ...newReactions[foundIdx],
                count: newReactions[foundIdx].count + 1,
              };
            } else {
              newReactions.push({ emoji, count: 1, users: [currentUser.name] });
            }
            return { ...m, reactions: newReactions };
          }),
        };
      })
    );
    setActionMenuMsgId(null);
  };

  // --- FORWARD MESSAGE FUNCTION ---
  const handleForwardToPartner = (targetPartnerId: string) => {
    if (!forwardModalMsg) return;
    onSendMessage(targetPartnerId, `[Transféré] ${forwardModalMsg.text}`, {
      mediaUrl: forwardModalMsg.mediaUrl,
      type: forwardModalMsg.type,
    });
    setForwardModalMsg(null);
    showToast('↪️ Message transféré avec succès !');
  };

  const handleCopyMsgText = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('📋 Texte copié dans le presse-papier !');
    setActionMenuMsgId(null);
  };

  const handlePlayAudio = (msgId: string, url?: string) => {
    if (playingAudioId === msgId) {
      audioRef.current?.pause();
      setPlayingAudioId(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (url) {
      const audio = new Audio(url);
      audio.playbackRate = audioSpeed;
      audioRef.current = audio;
      audio.play().catch(() => {});
      setPlayingAudioId(msgId);
      audio.onended = () => setPlayingAudioId(null);
    }
  };

  const openViewOnceMessage = (msg: Message) => {
    if (!msg.isOpenedViewOnce) {
      msg.isOpenedViewOnce = true;
    }
    setViewOnceModal({
      msg,
      partnerName: currentConv?.partner.name || 'Membre Sainte Anne',
    });
  };

  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row transition-all duration-300 relative ${
        isFullScreen
          ? 'fixed inset-0 z-50 h-[100dvh] w-full max-w-none rounded-none border-0'
          : 'h-[100dvh] md:h-[640px] w-full max-w-5xl mx-auto'
      }`}
    >
      {/* Toast Notification Alert */}
      {toastNotif && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-slate-900/90 text-white border border-sky-500/40 rounded-full text-xs font-bold shadow-2xl backdrop-blur-md animate-in slide-in-from-top-4 duration-200 flex items-center gap-2">
          <span>{toastNotif}</span>
        </div>
      )}

      {/* Forward / Share Modal */}
      {forwardModalMsg && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <CornerUpRight className="w-4 h-4 text-sky-500" />
                Transférer / Partager le message
              </h3>
              <button
                onClick={() => setForwardModalMsg(null)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-700 dark:text-slate-300 italic">
              "{forwardModalMsg.text}"
            </div>

            <button
              onClick={() => handleCopyMsgText(forwardModalMsg.text)}
              className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Copy className="w-4 h-4 text-sky-500" />
              Copier le texte du message
            </button>

            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Sélectionner un ami à qui transférer :
              </span>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {localConvs.map((conv) => (
                  <button
                    key={conv.partner.id}
                    onClick={() => handleForwardToPartner(conv.partner.id)}
                    className="w-full p-2.5 rounded-xl hover:bg-sky-50 dark:hover:bg-sky-950/40 flex items-center gap-3 transition border border-transparent hover:border-sky-500/20 text-left"
                  >
                    <img
                      src={conv.partner.avatar}
                      alt={conv.partner.name}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                        {conv.partner.name}
                      </h4>
                      <span className="text-[10px] text-slate-400">@{conv.partner.username}</span>
                    </div>
                    <CornerUpRight className="w-4 h-4 text-sky-500" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Once Interactive Modal Overlay */}
      {viewOnceModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white animate-in fade-in duration-200">
          <div className="absolute top-4 right-4">
            <button
              onClick={() => setViewOnceModal(null)}
              className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-4 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-center gap-2 text-xs font-black text-pink-400 uppercase tracking-widest bg-pink-500/10 py-1.5 px-4 rounded-full border border-pink-500/20 max-w-fit mx-auto">
              <Eye className="w-4 h-4" /> Message en Vue Unique
            </div>

            <p className="text-xs text-slate-400">
              Envoyé par <strong className="text-white">{viewOnceModal.partnerName}</strong>. Ce contenu s'effacera à la fermeture.
            </p>

            {viewOnceModal.msg.mediaUrl ? (
              <div className="rounded-2xl overflow-hidden border border-slate-700 bg-black max-h-[350px]">
                <img
                  src={viewOnceModal.msg.mediaUrl}
                  alt="Vue unique"
                  className="w-full h-full object-contain"
                />
              </div>
            ) : viewOnceModal.msg.audioUrl || viewOnceModal.msg.type === 'audio' ? (
              <div className="p-6 bg-slate-800 rounded-2xl border border-slate-700 flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-pink-500/20 text-pink-400 flex items-center justify-center border border-pink-500/30 animate-pulse">
                  <Volume2 className="w-8 h-8" />
                </div>
                <audio controls autoPlay src={viewOnceModal.msg.audioUrl} className="w-full" />
              </div>
            ) : (
              <div className="p-6 bg-slate-800 rounded-2xl border border-slate-700 text-sm font-semibold text-slate-100">
                "{viewOnceModal.msg.text}"
              </div>
            )}

            <button
              onClick={() => setViewOnceModal(null)}
              className="w-full py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Fermer (Marquer comme vu)
            </button>
          </div>
        </div>
      )}

      {/* Active Call Overlay Modal (Full Screen Mode) */}
      {activeCall && !isCallMinimized && (
        <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-between p-4 sm:p-6 text-white animate-in fade-in duration-200">
          <div className="w-full flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
              <div>
                <h4 className="font-black text-sm text-white flex items-center gap-2">
                  {activeCall.type === 'video' ? 'Appel Vidéo HD' : 'Appel Audio HD'}
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {callStatusState === 'connecting' ? 'Connexion...' : 'En direct'}
                  </span>
                </h4>
                <span className="text-[11px] text-slate-400">Communication directe avec {activeCall.partner.name}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="font-mono text-sm font-bold bg-white/10 px-3 py-1 rounded-full">
                {Math.floor(callDuration / 60)}:{(callDuration % 60).toString().padStart(2, '0')}
              </div>
              <button
                type="button"
                onClick={() => setIsCallMinimized(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 rounded-full text-xs font-bold transition border border-sky-500/30 shadow"
                title="Réduire l'appel et accéder aux messages"
              >
                <Minimize2 className="w-4 h-4" />
                <span className="hidden sm:inline">Réduire / Messages</span>
              </button>
            </div>
          </div>

          <div className="relative w-full max-w-xl my-auto flex flex-col items-center justify-center">
            {activeCall.type === 'video' ? (
              <div className="relative w-full h-[320px] sm:h-[420px] bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center">
                {/* Main Remote Video Stream */}
                <video
                  ref={(node) => {
                    remoteVideoRef.current = node;
                  }}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />

                {/* Placeholder Overlay if Remote Video hasn't started yet */}
                {(!remoteVideoRef.current || !remoteVideoRef.current.srcObject) && (
                  <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center gap-3 p-4">
                    <img
                      src={activeCall.partner.avatar}
                      alt={activeCall.partner.name}
                      className="w-24 h-24 rounded-full object-cover border-4 border-sky-500 shadow-xl animate-pulse"
                    />
                    <div className="text-center">
                      <span className="text-sm font-bold text-white block">{activeCall.partner.name}</span>
                      <span className="text-xs text-sky-400 font-medium">Flux vidéo WebRTC en direct...</span>
                    </div>
                  </div>
                )}

                {/* Picture-in-Picture Local Camera Video Element */}
                <div className="absolute bottom-4 right-4 w-28 h-40 sm:w-36 sm:h-48 bg-slate-950/90 border-2 border-sky-500/80 rounded-2xl overflow-hidden shadow-2xl">
                  <video
                    ref={(node) => {
                      localVideoRef.current = node;
                      if (node && localStreamRef.current) {
                        node.srcObject = localStreamRef.current;
                      }
                    }}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${callVideoOff ? 'hidden' : 'block'}`}
                  />
                  {callVideoOff && (
                    <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-slate-900">
                      <span className="text-[10px] font-bold text-slate-400">Caméra désactivée</span>
                    </div>
                  )}
                  <span className="absolute bottom-1 left-1 bg-black/70 px-1.5 py-0.5 rounded text-[9px] text-white font-bold">Vous</span>
                </div>

                {/* Overlaid Partner Info Banner */}
                <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md border border-white/20 rounded-2xl p-2 px-3 flex items-center gap-2 shadow-2xl">
                  <img
                    src={activeCall.partner.avatar}
                    alt={activeCall.partner.name}
                    className="w-8 h-8 rounded-full object-cover border-2 border-emerald-400"
                  />
                  <div>
                    <span className="text-xs font-bold block text-white">{activeCall.partner.name}</span>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> WebRTC En direct
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="relative">
                  <img
                    src={activeCall.partner.avatar}
                    alt={activeCall.partner.name}
                    className="w-32 h-32 rounded-full object-cover border-4 border-sky-500 shadow-2xl animate-pulse"
                  />
                  <div className="absolute -bottom-2 -right-2 bg-emerald-500 p-2.5 rounded-full text-white shadow-lg">
                    <Phone className="w-5 h-5 animate-bounce" />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white">{activeCall.partner.name}</h3>
                  <span className="text-xs text-slate-400 block mt-1">@{activeCall.partner.username} • {activeCall.partner.className || 'Élève'}</span>
                </div>

                {/* Audio Wave Visualizer */}
                <div className="flex items-center gap-1 h-8 pt-2">
                  {[30, 70, 40, 90, 60, 100, 50, 80, 40, 90, 60].map((h, i) => (
                    <div
                      key={i}
                      className={`w-1.5 rounded-full transition-all duration-300 ${
                        callMuted ? 'bg-slate-700' : 'bg-emerald-400 animate-pulse'
                      }`}
                      style={{ height: `${callMuted ? 15 : h}%` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-6 mb-4">
            <button
              onClick={handleToggleMuteCall}
              className={`p-4 rounded-full transition shadow-lg ${
                callMuted ? 'bg-red-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
              title={callMuted ? 'Activer le micro' : 'Couper le micro'}
            >
              {callMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>

            {activeCall.type === 'video' && (
              <button
                onClick={handleToggleVideoCall}
                className={`p-4 rounded-full transition shadow-lg ${
                  callVideoOff ? 'bg-red-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
                title={callVideoOff ? 'Activer la caméra' : 'Désactiver la caméra'}
              >
                {callVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
              </button>
            )}

            <button
              onClick={handleEndCall}
              className="p-5 bg-red-600 hover:bg-red-700 text-white rounded-full transition shadow-2xl scale-110 active:scale-95"
              title="Raccrocher"
            >
              <PhoneOff className="w-7 h-7" />
            </button>
          </div>
        </div>
      )}

      {/* Active Call Floating Widget (Minimized Mode) */}
      {activeCall && isCallMinimized && (
        <div className="fixed bottom-20 right-4 sm:right-8 z-50 bg-slate-950/95 backdrop-blur-xl border border-sky-500/40 rounded-2xl p-3 shadow-2xl flex items-center gap-3 text-white animate-in slide-in-from-bottom-5 duration-300">
          <div className="relative flex-shrink-0">
            <img
              src={activeCall.partner.avatar}
              alt={activeCall.partner.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400"
            />
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
          </div>

          <div className="flex flex-col min-w-0 pr-1">
            <span className="text-xs font-bold truncate max-w-[120px] text-white">{activeCall.partner.name}</span>
            <span className="text-[11px] text-emerald-400 font-mono font-bold flex items-center gap-1">
              <Phone className="w-3 h-3 animate-pulse" />
              {Math.floor(callDuration / 60)}:{(callDuration % 60).toString().padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-1.5 pl-2 border-l border-white/10">
            <button
              type="button"
              onClick={handleToggleMuteCall}
              className={`p-2 rounded-full text-xs transition ${
                callMuted ? 'bg-red-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
              title={callMuted ? 'Activer le micro' : 'Couper le micro'}
            >
              {callMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {activeCall.type === 'video' && (
              <button
                type="button"
                onClick={handleToggleVideoCall}
                className={`p-2 rounded-full text-xs transition ${
                  callVideoOff ? 'bg-red-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
                title={callVideoOff ? 'Activer la caméra' : 'Désactiver la caméra'}
              >
                {callVideoOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCallMinimized(false)}
              className="p-2 bg-sky-600 hover:bg-sky-500 text-white rounded-full transition shadow"
              title="Agrandir l'appel en plein écran"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleEndCall}
              className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-full transition shadow"
              title="Raccrocher"
            >
              <PhoneOff className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sidebar Contacts List (hidden on small screen when mobile chat is active) */}
      <div
        className={`w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex-col bg-slate-50/70 dark:bg-slate-900/70 ${
          isMobileChatOpen ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
              Messagerie Sainte Anne
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsFullScreen(!isFullScreen)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                title={isFullScreen ? 'Réduire la fenêtre' : 'Fenêtre Plein Écran'}
              >
                {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              {onClose && (
                <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Search Contacts input bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Rechercher un ami ou camarade..."
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs pl-9 pr-3 py-2 rounded-xl text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            />
          </div>

          {/* Conversation Filter Tabs */}
          <div className="flex items-center gap-1.5 pt-1 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'all', label: 'Tous' },
              { id: 'classmates', label: '🎓 Ma Classe' },
              { id: 'unread', label: 'Non lus' },
              { id: 'favorites', label: 'Favoris ⭐' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setConvFilter(tab.id as any)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition whitespace-nowrap ${
                  convFilter === tab.id
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filteredConversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => handleSelectFriend(conv.partner.id)}
              className={`p-3.5 flex items-center gap-3 cursor-pointer transition group ${
                selectedPartnerId === conv.partner.id
                  ? 'bg-sky-50 dark:bg-sky-950/40 border-l-4 border-sky-500'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="relative">
                <img
                  src={conv.partner.avatar}
                  alt={conv.partner.name}
                  className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate flex items-center gap-1">
                    {conv.partner.name}
                    {conv.partner.verified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
                    )}
                    {conv.isFavorite && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
                  </h4>
                  <span className="text-[10px] text-slate-400">{conv.lastMessageTime}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  {conv.isMuted && <VolumeX className="w-3 h-3 text-slate-400 flex-shrink-0" />}
                  {(() => {
                    const lastMsg = conv.messages?.[conv.messages.length - 1];
                    if (lastMsg && lastMsg.senderId === currentUser.id) {
                      const isRead = lastMsg.status === 'read' || lastMsg.isOpened;
                      return isRead ? (
                        <CheckCheck className="w-3.5 h-3.5 text-sky-500 flex-shrink-0 inline" title="Vu" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 inline" title="Envoyé" />
                      );
                    }
                    return null;
                  })()}
                  <span className="truncate">{conv.lastMessage}</span>
                </p>
              </div>
              {conv.unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-bold">
                  {conv.unreadCount}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Full-Screen / Mobile Chat Area */}
      {currentConv ? (
        <div
          className={`flex-1 flex flex-col bg-white dark:bg-slate-900 ${
            !isMobileChatOpen ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Header Chat Partner with Back Arrow & Full Window Control */}
          <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => {
                  setIsMobileChatOpen(false);
                  if (onClose) onClose();
                }}
                className="p-2 -ml-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full text-slate-600 dark:text-slate-300 transition"
                title="Quitter la conversation / Flèche de sortie"
              >
                <ArrowLeft className="w-5 h-5 text-sky-600 dark:text-sky-400 font-bold" />
              </button>

              <img
                src={currentConv.partner.avatar}
                alt={currentConv.partner.name}
                className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <div>
                <div className="flex items-center gap-1 font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {currentConv.partner.name}
                  {currentConv.partner.verified && (
                    <CheckCircle2 className="w-4 h-4 text-sky-500" />
                  )}
                </div>
                {isPartnerTyping ? (
                  <span className="text-xs text-sky-500 font-bold animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping" />
                    ✍️ En train d'écrire...
                  </span>
                ) : isRecording ? (
                  <span className="text-xs text-red-500 font-bold animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                    🎙️ Enregistrement d'un vocal...
                  </span>
                ) : (
                  <span className="text-xs text-emerald-500 font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    En ligne
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-slate-400">
              <button
                onClick={() => setIsSearchingInChat(!isSearchingInChat)}
                className={`p-2 rounded-full transition ${
                  isSearchingInChat
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
                title="Rechercher dans la conversation"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                onClick={() => setAudioSpeed(audioSpeed === 1 ? 1.5 : audioSpeed === 1.5 ? 2 : 1)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-sky-600 dark:text-sky-400 rounded-lg text-xs font-black transition border border-slate-200 dark:border-slate-700"
                title="Vitesse de lecture vocale (1x, 1.5x, 2x)"
              >
                {audioSpeed}x
              </button>

              <button
                onClick={() => handleToggleFavConv(currentConv.partner.id)}
                className={`p-2 rounded-full transition ${
                  currentConv.isFavorite ? 'text-amber-500 fill-amber-500' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400'
                }`}
                title="Ajouter/Retirer des favoris"
              >
                <Star className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsVanishMode(!isVanishMode)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition border ${
                  isVanishMode
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white border-transparent shadow-md animate-pulse'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-pink-500'
                }`}
                title="Activer/Désactiver les messages éphémères"
              >
                <Flame className={`w-3.5 h-3.5 ${isVanishMode ? 'text-amber-300' : 'text-pink-500'}`} />
                <span className="hidden sm:inline">{isVanishMode ? 'Éphémère ON' : 'Mode Éphémère'}</span>
              </button>

              <button
                onClick={() => setIsGroupCall(true)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-purple-600 dark:text-purple-400 transition"
                title="Visioconférence de Groupe"
              >
                <Users className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleStartCall('audio')}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-sky-600 dark:text-sky-400 transition"
                title="Lancer un appel Audio"
              >
                <Phone className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleStartCall('video')}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-sky-600 dark:text-sky-400 transition"
                title="Lancer un appel Vidéo"
              >
                <Video className="w-4 h-4" />
              </button>

              <button
                onClick={handleClearChatHistory}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-full text-slate-400 hover:text-red-500 transition"
                title="Effacer l'historique de la discussion"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* In-Chat Search Bar */}
          {isSearchingInChat && (
            <div className="px-4 py-2 bg-sky-50 dark:bg-slate-800/80 border-b border-sky-100 dark:border-slate-700 flex items-center justify-between animate-in slide-in-from-top-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-sky-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher dans cette discussion..."
                  value={chatSearchQuery}
                  onChange={(e) => setChatSearchQuery(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-600 text-xs pl-9 pr-3 py-2 rounded-xl text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <button
                onClick={() => {
                  setIsSearchingInChat(false);
                  setChatSearchQuery('');
                }}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-bold px-2 py-1"
              >
                Fermer
              </button>
            </div>
          )}

          {/* Pinned Messages Banner */}
          {currentConv.messages.some((m) => m.isPinned) && (
            <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800/50 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200">
              <div className="flex items-center gap-2 truncate">
                <Pin className="w-4 h-4 text-amber-600 fill-amber-600 flex-shrink-0 animate-bounce" />
                <span className="font-bold">Message épinglé:</span>
                <span className="italic truncate">
                  "{currentConv.messages.find((m) => m.isPinned)?.text}"
                </span>
              </div>
              <button
                onClick={() => {
                  const pinnedMsg = currentConv.messages.find((m) => m.isPinned);
                  if (pinnedMsg) handleTogglePinMsg(pinnedMsg.id);
                }}
                className="text-[11px] font-bold text-amber-700 hover:text-amber-900 dark:text-amber-400 hover:underline flex-shrink-0 ml-2"
              >
                Désépingler
              </button>
            </div>
          )}

          {/* Messages Feed */}
          <div
            ref={scrollFeedRef}
            onScroll={handleScrollFeed}
            onMouseDown={handleMouseDownFeed}
            onMouseMove={handleMouseMoveFeed}
            onMouseUp={handleMouseUpFeed}
            onMouseLeave={handleMouseUpFeed}
            onTouchStart={handleTouchStartFeed}
            onTouchMove={handleTouchMoveFeed}
            onTouchEnd={handleTouchEndFeed}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{ WebkitOverflowScrolling: 'touch' }}
            className={`flex-1 min-h-0 overflow-y-auto touch-pan-y overscroll-contain p-3 sm:p-4 space-y-4 bg-slate-50/30 dark:bg-slate-950/20 relative transition scroll-smooth cursor-grab active:cursor-grabbing ${
              isDragging ? 'ring-4 ring-sky-500/50 bg-sky-500/10' : ''
            }`}
          >
            {pullDownDistance > 0 && (
              <div
                style={{ transform: `translateY(${Math.min(pullDownDistance * 0.3, 30)}px)` }}
                className="sticky top-2 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 bg-slate-900/95 text-white rounded-full text-xs font-bold shadow-xl flex items-center justify-center gap-2 border border-sky-400/40 animate-in fade-in transition-all mx-auto w-fit"
              >
                <ArrowLeft className={`w-3.5 h-3.5 transition-transform duration-200 ${pullDownDistance > 90 ? '-rotate-90 text-red-400 font-extrabold' : 'rotate-180 text-sky-400'}`} />
                <span>{pullDownDistance > 90 ? 'Relâchez pour fermer la discussion' : 'Glissez vers le bas pour fermer'}</span>
              </div>
            )}

            {isDragging && (
              <div className="absolute inset-0 z-40 bg-sky-600/90 backdrop-blur-sm flex flex-col items-center justify-center text-white space-y-2 pointer-events-none animate-in fade-in">
                <ImageIcon className="w-12 h-12 animate-bounce" />
                <span className="font-bold text-base">Déposez votre photo ici pour l'envoyer</span>
              </div>
            )}

            {currentConv.messages.map((msg, index) => {
              const isMe = msg.senderId === currentUser.id;

              return (
                <React.Fragment key={msg.id}>
                  <div
                    className={`flex items-end gap-2 group relative ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                  {!isMe && (
                    <img
                      src={currentConv.partner.avatar}
                      alt={currentConv.partner.name}
                      className="w-7 h-7 rounded-full object-cover mb-1"
                    />
                  )}

                  {/* Message Action Options Menu (Modifier, Supprimer, Partager, Réagir) */}
                  <div className={`relative flex items-center gap-1 ${isMe ? 'order-first' : 'order-last'}`}>
                    <button
                      type="button"
                      onClick={() => setReplyingToMsg(msg)}
                      className="p-1 opacity-0 group-hover:opacity-100 hover:bg-slate-200 dark:hover:bg-slate-800 text-sky-500 rounded-full transition"
                      title="Répondre à ce message"
                    >
                      <Reply className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionMenuMsgId(actionMenuMsgId === msg.id ? null : msg.id)}
                      className="p-1 opacity-0 group-hover:opacity-100 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 rounded-full transition"
                      title="Options du message (Modifier, Supprimer, Transférer, Réagir)"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {/* Action Popover Menu */}
                    {actionMenuMsgId === msg.id && (
                      <div
                        className={`absolute bottom-full mb-1 z-30 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-1.5 shadow-2xl flex flex-col gap-1 w-44 animate-in zoom-in-95 ${
                          isMe ? 'right-0' : 'left-0'
                        }`}
                      >
                        {/* Quick Reaction Bar */}
                        <div className="flex items-center justify-between p-1 bg-slate-100 dark:bg-slate-700/60 rounded-xl mb-1">
                          {['❤️', '😂', '👍', '🔥', '😮'].map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => handleAddReaction(msg.id, emoji)}
                              className="p-1 hover:scale-125 transition text-base"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>

                        {/* Reply option */}
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingToMsg(msg);
                            setActionMenuMsgId(null);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-xl flex items-center gap-2"
                        >
                          <Reply className="w-3.5 h-3.5 text-sky-500" />
                          <span>Répondre au message</span>
                        </button>

                        {/* Pin Message option */}
                        <button
                          type="button"
                          onClick={() => handleTogglePinMsg(msg.id)}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-xl flex items-center gap-2"
                        >
                          <Pin className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>{msg.isPinned ? 'Désépingler' : 'Épingler le message'}</span>
                        </button>

                        {/* Star / Favorite option */}
                        <button
                          type="button"
                          onClick={() => handleToggleStarMsg(msg.id)}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-xl flex items-center gap-2"
                        >
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>{msg.isStarred ? 'Retirer des favoris' : 'Favori ⭐'}</span>
                        </button>

                        {/* Edit option (only if sent by current user) */}
                        {isMe && msg.type !== 'audio' && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMsgId(msg.id);
                              setEditingText(msg.text);
                              setActionMenuMsgId(null);
                            }}
                            className="w-full px-3 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-xl flex items-center gap-2"
                          >
                            <Pencil className="w-3.5 h-3.5 text-sky-500" />
                            <span>Modifier le message</span>
                          </button>
                        )}

                        {/* Forward / Share option */}
                        <button
                          type="button"
                          onClick={() => {
                            setForwardModalMsg(msg);
                            setActionMenuMsgId(null);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-xl flex items-center gap-2"
                        >
                          <CornerUpRight className="w-3.5 h-3.5 text-purple-500" />
                          <span>Partager / Transférer</span>
                        </button>

                        {/* Delete option */}
                        <button
                          type="button"
                          onClick={() => handleDeleteMsg(msg.id)}
                          className="w-full px-3 py-1.5 text-left text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          <span>Supprimer le message</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Message Bubble Container */}
                  <div
                    className={`max-w-[82%] sm:max-w-[75%] p-3 rounded-2xl text-xs sm:text-sm relative shadow-sm ${
                      isMe
                        ? 'bg-sky-600 text-white rounded-br-none'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none'
                    }`}
                  >
                    {/* View Once Message Block */}
                    {msg.isViewOnce ? (
                      msg.isOpenedViewOnce ? (
                        <div className="flex items-center gap-2 italic text-xs text-white/70 py-1">
                          <EyeOff className="w-4 h-4 text-pink-300" />
                          <span>Message en vue unique (Ouvert & Vu)</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => openViewOnceMessage(msg)}
                          className="flex items-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold px-3 py-2 rounded-xl text-xs shadow-md transition transform hover:scale-102"
                        >
                          <Flame className="w-4 h-4 text-amber-300 animate-pulse" />
                          <span>
                            {msg.type === 'image' || msg.mediaUrl
                              ? '📷 Photo en vue unique (Cliquer)'
                              : msg.type === 'audio' || msg.audioUrl
                              ? '🎙️ Vocal en vue unique (Cliquer)'
                              : '🔥 Message en vue unique'}
                          </span>
                        </button>
                      )
                    ) : editingMsgId === msg.id ? (
                      /* Inline Message Editor */
                      <div className="space-y-2 py-1">
                        <textarea
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-sky-400 text-slate-900 dark:text-white p-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-sky-500"
                          rows={2}
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditingMsgId(null)}
                            className="px-2.5 py-1 bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold rounded-lg"
                          >
                            Annuler
                          </button>
                          <button
                            onClick={() => handleSaveEdit(msg.id)}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold rounded-lg shadow"
                          >
                            Enregistrer
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Standard Media/Text Message */
                      <>
                        {/* Image Message */}
                        {msg.mediaUrl || msg.type === 'image' ? (
                          <div className="space-y-1.5 cursor-pointer group/img" onClick={() => setLightboxImage(msg.mediaUrl || null)}>
                            <div className="relative overflow-hidden rounded-xl border border-white/20 shadow">
                              <img
                                src={msg.mediaUrl}
                                alt="Photo envoyée"
                                className="max-h-60 w-full object-cover group-hover/img:scale-105 transition duration-300"
                              />
                              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition flex items-center justify-center text-white">
                                <Maximize2 className="w-6 h-6 drop-shadow" />
                              </div>
                            </div>
                            {msg.text && msg.text !== '📷 Photo' && (
                              <p className="text-xs pt-1">{msg.text}</p>
                            )}
                          </div>
                        ) : msg.audioUrl || msg.type === 'audio' ? (
                          /* Audio Message */
                          <div className="flex items-center gap-3 py-1">
                            <button
                              onClick={() => handlePlayAudio(msg.id, msg.audioUrl)}
                              className={`p-2.5 rounded-full transition shadow ${
                                isMe
                                  ? 'bg-white text-sky-700 hover:bg-sky-50'
                                  : 'bg-sky-600 text-white hover:bg-sky-500'
                              }`}
                            >
                              {playingAudioId === msg.id ? (
                                <Pause className="w-4 h-4" />
                              ) : (
                                <Play className="w-4 h-4 ml-0.5" />
                              )}
                            </button>
                            <div className="flex-1 min-w-[120px]">
                              <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                                <span>Message Vocal</span>
                                <span>{msg.audioDuration ? `${msg.audioDuration}s` : '0:05'}</span>
                              </div>
                              {/* Waveform graphic bars */}
                              <div className="flex items-center gap-0.5 h-3">
                                {[40, 70, 30, 90, 60, 100, 50, 80, 40, 90, 30, 60, 80, 40].map(
                                  (h, idx) => (
                                    <span
                                      key={idx}
                                      className={`w-1 rounded-full transition-all ${
                                        isMe ? 'bg-white/80' : 'bg-sky-500'
                                      }`}
                                      style={{ height: `${h}%` }}
                                    />
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* Standard Text Message */
                          <div className="space-y-0.5">
                            <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                            {msg.isEdited && (
                              <span className="text-[10px] opacity-75 italic block">
                                (modifié)
                              </span>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* Emoji Reaction Badges attached to bubble */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                        {msg.reactions.map((r, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-black/20 dark:bg-white/20 rounded-full text-[10px] font-bold"
                          >
                            <span>{r.emoji}</span>
                            {r.count > 1 && <span>{r.count}</span>}
                          </span>
                        ))}
                      </div>
                    )}

                    <div
                      className={`flex items-center justify-end gap-1 text-[9px] mt-1 ${
                        isMe ? 'text-white/80' : 'text-slate-400'
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {isMe && (
                        msg.status === 'read' || msg.isOpened ? (
                          <span className="inline-flex items-center gap-0.5 text-cyan-200 font-bold">
                            <span>Vu</span>
                            <CheckCheck className="w-3.5 h-3.5 text-cyan-300 inline-block" title="Lu (Vu)" />
                          </span>
                        ) : msg.status === 'delivered' ? (
                          <CheckCheck className="w-3.5 h-3.5 text-white/80 inline-block" title="Distribué" />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-white/70 inline-block" title="Envoyé" />
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Seen Avatar Indicator under last sent message */}
                {isMe && index === currentConv.messages.length - 1 && (msg.status === 'read' || msg.isOpened) && (
                  <div className="flex items-center justify-end gap-1.5 mt-1 mb-1 pr-1 animate-in fade-in duration-300">
                    <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold flex items-center gap-1">
                      <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
                      Vu par {currentConv.partner.name}
                    </span>
                    <img
                      src={currentConv.partner.avatar}
                      alt={currentConv.partner.name}
                      className="w-4 h-4 rounded-full object-cover ring-2 ring-sky-400 shadow-sm"
                      title={`Vu par ${currentConv.partner.name}`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}

            {/* Simulated Live Partner Typing Bubble */}
            {isPartnerTyping && (
              <div className="flex items-end gap-2 justify-start animate-in fade-in duration-200">
                <img
                  src={currentConv.partner.avatar}
                  alt={currentConv.partner.name}
                  className="w-7 h-7 rounded-full object-cover mb-1"
                />
                <div className="bg-slate-200 dark:bg-slate-800 p-3 rounded-2xl rounded-bl-none flex items-center gap-1.5 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            {/* Floating button to slide down to latest messages */}
            {showScrollToBottom && (
              <button
                type="button"
                onClick={scrollToBottom}
                className="sticky bottom-3 left-1/2 -translate-x-1/2 z-30 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-full text-xs font-bold shadow-xl flex items-center gap-1.5 transition-all animate-in fade-in zoom-in-95 hover:scale-105 border border-white/20 cursor-pointer"
                title="Glisser vers le bas pour voir les derniers messages"
              >
                <ChevronDown className="w-4 h-4 animate-bounce" />
                <span>Derniers messages ⬇️</span>
              </button>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Reply Citation Preview Bar */}
          {replyingToMsg && (
            <div className="px-4 py-2 bg-sky-50 dark:bg-slate-800/90 border-t border-sky-200 dark:border-slate-700 flex items-center justify-between text-xs animate-in slide-in-from-bottom-2">
              <div className="flex items-center gap-2 truncate">
                <Reply className="w-4 h-4 text-sky-500 flex-shrink-0" />
                <div className="truncate">
                  <span className="font-bold text-sky-700 dark:text-sky-300 block">
                    Réponse à {replyingToMsg.senderId === currentUser.id ? 'vous-même' : currentConv.partner.name}:
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 truncate italic">
                    "{replyingToMsg.text || 'Message photo / vocal'}"
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReplyingToMsg(null)}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-500 transition"
                title="Annuler la réponse"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Photo Preview Attachment Bar */}
          {selectedImage && (
            <div className="px-4 py-2 bg-sky-50 dark:bg-slate-800/80 border-t border-sky-200 dark:border-slate-700 flex items-center justify-between animate-in slide-in-from-bottom-2">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={selectedImage}
                    alt="Aperçu photo"
                    className="w-12 h-12 object-cover rounded-xl border-2 border-sky-500 shadow"
                  />
                  <span className="absolute -top-1 -right-1 bg-sky-500 text-white p-0.5 rounded-full">
                    <Check className="w-3 h-3" />
                  </span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                    Photo prête à être envoyée 📸
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Saisissez une légende facultative puis cliquez sur Envoyer
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="p-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-red-500 hover:text-white rounded-full transition text-slate-600 dark:text-slate-300"
                title="Annuler la photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Quick Reply Presets Container */}
          {showQuickReplies && (
            <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center gap-1.5 overflow-x-auto animate-in slide-in-from-bottom-2">
              {[
                '👋 Salut !',
                '👍 D\'accord !',
                '📚 En cours de révision !',
                '📱 Je te rappelle après !',
                '🙏 Merci beaucoup !',
                '⚡️ À tout de suite !',
                '📍 On se voit à Sainte Anne ?',
              ].map((msg) => (
                <button
                  key={msg}
                  type="button"
                  onClick={() => {
                    setTextInput(msg);
                    setShowQuickReplies(false);
                  }}
                  className="px-3 py-1 bg-white dark:bg-slate-700 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-500 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-full transition shadow-sm whitespace-nowrap"
                >
                  {msg}
                </button>
              ))}
            </div>
          )}

          {/* Emoji Quick Picker Popover */}
          {showEmojiPicker && (
            <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 overflow-x-auto">
              {['❤️', '👍', '😂', '🔥', '⚡️', '👏', '💯', '🎓', '🎉', '😊', '🙏', '✨'].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    setTextInput((prev) => prev + emoji);
                  }}
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-lg transition transform hover:scale-125"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {/* Chat Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-2 sm:p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1 sm:gap-2 bg-white dark:bg-slate-900 shrink-0 sticky bottom-0 z-20"
          >
            {isRecording ? (
              <div className="flex-1 bg-red-500/10 border border-red-500/30 p-2 rounded-full flex items-center justify-between px-4 text-xs font-bold text-red-500 animate-pulse">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  <span>Enregistrement vocal... ({recordingTime}s)</span>
                </div>
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full text-xs font-bold shadow min-h-[36px]"
                >
                  Envoyer
                </button>
              </div>
            ) : (
              <>
                {/* Voice Record Button */}
                <button
                  type="button"
                  onClick={handleStartRecording}
                  className="p-2.5 min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center bg-slate-100 dark:bg-slate-800 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-500 text-slate-600 dark:text-slate-300 rounded-full transition"
                  title="Enregistrer un message vocal"
                >
                  <Mic className="w-4 h-4" />
                </button>

                {/* File picker for photo, video HD (up to 2GB), and document */}
                <label
                  className="p-2.5 min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center bg-slate-100 dark:bg-slate-800 hover:bg-purple-500 hover:text-white text-slate-600 dark:text-slate-300 rounded-full transition cursor-pointer"
                  title="Joindre une photo, vidéo HD ou document (jusqu'à 2 GB)"
                >
                  <Paperclip className="w-4 h-4 text-purple-500 hover:text-white transition" />
                  <input
                    type="file"
                    accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.apk"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const objectUrl = URL.createObjectURL(file);
                        const isDoc = !file.type.startsWith('image/') && !file.type.startsWith('video/');
                        
                        if (isDoc) {
                          const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
                          const sizeStr = file.size >= 1024 * 1024 * 1024
                            ? `${(file.size / (1024 * 1024 * 1024)).toFixed(2)} GB`
                            : `${sizeInMB} MB`;
                          const docRef = `${objectUrl}#doc=${encodeURIComponent(file.name)}&size=${encodeURIComponent(sizeStr)}`;
                          setSelectedImage(docRef);
                          showToast(`📄 Document "${file.name}" (${sizeStr}) sélectionné !`);
                        } else {
                          setSelectedImage(objectUrl);
                          const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
                          const label = file.type.startsWith('video/') ? '🎥 Vidéo HD' : '📸 Photo';
                          showToast(`${label} (${sizeMB} MB) sélectionnée ! Cliquez sur Envoyer.`);
                        }
                      }
                    }}
                    className="hidden"
                  />
                </label>

                {/* Quick Reply Presets Button */}
                <button
                  type="button"
                  onClick={() => setShowQuickReplies(!showQuickReplies)}
                  className={`p-2.5 min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center rounded-full transition ${
                    showQuickReplies
                      ? 'bg-sky-500 text-white shadow'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-sky-500'
                  }`}
                  title="Réponses rapides pré-enregistrées"
                >
                  <Sparkles className="w-4 h-4" />
                </button>

                {/* Emoji Picker Button */}
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={`p-2.5 min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center rounded-full transition ${
                    showEmojiPicker
                      ? 'bg-amber-500 text-white shadow'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-amber-500'
                  }`}
                  title="Insérer un Emoji"
                >
                  <Smile className="w-4 h-4" />
                </button>

                {/* View Once Toggle Button */}
                <button
                  type="button"
                  onClick={() => setIsViewOnceNext(!isViewOnceNext)}
                  className={`p-2.5 min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center rounded-full transition ${
                    isViewOnceNext
                      ? 'bg-pink-600 text-white shadow-md animate-pulse'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-pink-500'
                  }`}
                  title="Vue unique (Le destinataire ne pourra le voir qu'une seule fois)"
                >
                  <Eye className="w-4 h-4" />
                </button>

                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={
                    isViewOnceNext
                      ? `👁️ Vue unique...`
                      : isVanishMode
                      ? `🔥 Message éphémère...`
                      : `Écrire à ${currentConv.partner.name}...`
                  }
                  className={`flex-1 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 rounded-full border focus:outline-none transition min-h-[40px] sm:min-h-[44px] ${
                    isViewOnceNext || isVanishMode
                      ? 'bg-pink-50 dark:bg-pink-950/40 border-pink-500/50 focus:border-pink-500 text-pink-900 dark:text-pink-100'
                      : 'bg-slate-100 dark:bg-slate-800 border-transparent focus:border-sky-500'
                  }`}
                />

                <button
                  type="submit"
                  disabled={!textInput.trim() && !selectedImage}
                  className={`p-2.5 min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center text-white rounded-full transition shadow disabled:opacity-40 ${
                    isViewOnceNext || isVanishMode
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500'
                      : 'bg-sky-600 hover:bg-sky-500'
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </>
            )}
          </form>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
          Sélectionnez une conversation pour échanger
        </div>
      )}

      {/* Group Call Overlay Modal */}
      {isGroupCall && !isGroupCallMinimized && (
        <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col justify-between p-6 text-white animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400 animate-pulse" />
              <div>
                <h3 className="font-bold text-base">Visioconférence & Appel de Groupe Sainte Anne</h3>
                <span className="text-xs text-slate-400">4 participants connectés • Encrypté de bout en bout</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsGroupCallMinimized(true)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 border border-slate-700"
                title="Réduire la visioconférence"
              >
                <Minimize2 className="w-4 h-4 text-purple-400" />
                <span>Réduire</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsGroupCall(false);
                  setIsGroupCallMinimized(false);
                }}
                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow"
              >
                <PhoneOff className="w-4 h-4" />
                <span>Quitter l'Appel</span>
              </button>
            </div>
          </div>

          {/* Group 4-Grid Video Stream Simulation */}
          <div className="grid grid-cols-2 gap-3 my-auto max-w-2xl mx-auto w-full">
            {[
              { name: currentUser.name, role: 'Vous (Hôte)', avatar: currentUser.avatar, isSpeaking: true },
              { name: currentConv?.partner.name || 'Marie Curie', role: 'Élève', avatar: currentConv?.partner.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', isSpeaking: false },
              { name: 'Lucas Bernard', role: 'Délégué Classe', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', isSpeaking: true },
              { name: 'Prof. Thomas', role: 'Formateur', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', isSpeaking: false },
            ].map((p, i) => (
              <div key={i} className="relative bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden h-36 sm:h-44 flex flex-col items-center justify-center group shadow-xl">
                <img src={p.avatar} alt={p.name} className="w-16 h-16 rounded-full object-cover border-2 border-purple-500 shadow-md" />
                <div className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${p.isSpeaking ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
                  <span className="truncate max-w-[100px] sm:max-w-none">{p.name}</span>
                </div>
                {p.isSpeaking && (
                  <div className="absolute top-2 right-2 bg-emerald-500/20 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
                    🎙️ Audio Actif
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Controls Bar */}
          <div className="flex items-center justify-center gap-4 pt-4 border-t border-slate-800">
            <button className="p-3.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-2">
              <Mic className="w-5 h-5 text-emerald-400" />
              <span className="hidden sm:inline">Micro Actif</span>
            </button>
            <button className="p-3.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-2">
              <Video className="w-5 h-5 text-purple-400" />
              <span className="hidden sm:inline">Caméra HD</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Group Call Widget */}
      {isGroupCall && isGroupCallMinimized && (
        <div className="fixed bottom-20 right-4 sm:right-8 z-50 bg-slate-950/95 backdrop-blur-xl border border-purple-500/40 rounded-2xl p-3 shadow-2xl flex items-center gap-3 text-white animate-in slide-in-from-bottom-5 duration-300">
          <div className="relative p-2.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 flex-shrink-0">
            <Users className="w-5 h-5 animate-pulse" />
          </div>

          <div className="flex flex-col min-w-0 pr-1">
            <span className="text-xs font-bold truncate max-w-[140px]">Visioconférence Groupe</span>
            <span className="text-[10px] text-purple-300 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> 4 participants
            </span>
          </div>

          <div className="flex items-center gap-1.5 pl-2 border-l border-white/10">
            <button
              type="button"
              onClick={() => setIsGroupCallMinimized(false)}
              className="p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-full transition shadow"
              title="Agrandir la visioconférence"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsGroupCall(false);
                setIsGroupCallMinimized(false);
              }}
              className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-full transition shadow"
              title="Quitter l'appel"
            >
              <PhoneOff className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Lightbox Fullscreen Image Modal */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in">
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <a
              href={lightboxImage}
              download="photo_sainte_anne.png"
              target="_blank"
              rel="noreferrer"
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-full transition flex items-center gap-1.5 text-xs font-bold"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Télécharger</span>
            </a>
            <button
              onClick={() => setLightboxImage(null)}
              className="p-2.5 bg-slate-800 hover:bg-red-600 text-white rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <img
            src={lightboxImage}
            alt="Plein écran"
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl border border-white/10"
          />
        </div>
      )}
    </div>
  );
};
