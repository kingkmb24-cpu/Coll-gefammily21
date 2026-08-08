import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../store/useAppStore';

describe('Centralized Zustand Realtime Store', () => {
  beforeEach(() => {
    useAppStore.setState({
      currentUser: null,
      notifications: [],
      unreadNotificationCount: 0,
      typingUsers: {},
      onlineUsers: [],
      unreadMessagesCount: 0,
    });
  });

  it('should update current user', () => {
    const mockUser = {
      id: 'u1',
      name: 'Kevin Mugisho',
      username: 'kevin_bakenga',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
      bio: 'Fondateur de CTSA Family',
      verified: true,
      followersCount: 120,
      followingCount: 50,
      friendsCount: 30,
    };

    useAppStore.getState().setCurrentUser(mockUser);
    expect(useAppStore.getState().currentUser?.name).toBe('Kevin Mugisho');
  });

  it('should manage real-time notifications correctly', () => {
    const mockUser = {
      id: 'u2',
      name: 'Ami CTSA',
      username: 'ami_ctsa',
      avatar: '',
      followersCount: 10,
      followingCount: 10,
      friendsCount: 5,
    };

    const notification = {
      id: 'n1',
      type: 'like' as const,
      user: mockUser,
      text: 'a aimé votre publication',
      createdAt: 'À l’instant',
      read: false,
    };

    useAppStore.getState().addNotification(notification);
    expect(useAppStore.getState().notifications.length).toBe(1);
    expect(useAppStore.getState().unreadNotificationCount).toBe(1);

    useAppStore.getState().markNotificationsAsRead();
    expect(useAppStore.getState().unreadNotificationCount).toBe(0);
  });

  it('should track typing indicators in real-time', () => {
    useAppStore.getState().setTypingStatus('u2', true);
    expect(useAppStore.getState().typingUsers['u2']).toBe(true);

    useAppStore.getState().setTypingStatus('u2', false);
    expect(useAppStore.getState().typingUsers['u2']).toBe(false);
  });
});
