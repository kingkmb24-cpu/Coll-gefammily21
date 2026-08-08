import { create } from 'zustand';
import { User, Message, NotificationItem, ChatConversation } from '../types';

interface RealtimeState {
  // Current user state
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;

  // Real-time Notifications
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  addNotification: (notification: NotificationItem) => void;
  markNotificationsAsRead: () => void;

  // Real-time Typing Statuses
  typingUsers: Record<string, boolean>; // userId -> isTyping
  setTypingStatus: (userId: string, isTyping: boolean) => void;

  // Online Users
  onlineUsers: string[]; // List of online user IDs
  setOnlineUsers: (users: string[]) => void;

  // Active Chat State
  activeConversation: ChatConversation | null;
  setActiveConversation: (conv: ChatConversation | null) => void;

  // Unread Messages Count
  unreadMessagesCount: number;
  setUnreadMessagesCount: (count: number) => void;
  incrementUnreadMessages: () => void;
}

export const useAppStore = create<RealtimeState>((set) => ({
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),

  notifications: [],
  unreadNotificationCount: 0,
  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadNotificationCount: state.unreadNotificationCount + 1,
    })),
  markNotificationsAsRead: () => set({ unreadNotificationCount: 0 }),

  typingUsers: {},
  setTypingStatus: (userId, isTyping) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [userId]: isTyping },
    })),

  onlineUsers: [],
  setOnlineUsers: (users) => set({ onlineUsers: users }),

  activeConversation: null,
  setActiveConversation: (conv) => set({ activeConversation: conv }),

  unreadMessagesCount: 0,
  setUnreadMessagesCount: (count) => set({ unreadMessagesCount: count }),
  incrementUnreadMessages: () =>
    set((state) => ({ unreadMessagesCount: state.unreadMessagesCount + 1 })),
}));
