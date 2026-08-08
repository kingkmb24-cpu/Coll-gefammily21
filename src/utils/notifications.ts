import { soundFx } from './sound';

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('Ce navigateur ne prend pas en charge les notifications Web.');
    return false;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('Permission de notifications accordée.');
      
      // Ensure Service Worker is active
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready.catch(() => null);
        if (reg) {
          console.log('Service Worker prêt pour les notifications Push:', reg);
        }
      }
      return true;
    }
    return false;
  } catch (error) {
    console.error('Erreur lors de la demande de permission de notification:', error);
    return false;
  }
}

export function isNotificationSupported(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

export function getNotificationPermissionState(): NotificationPermission | 'unsupported' {
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function sendWebPushNotification(options: {
  title: string;
  body: string;
  icon?: string;
  url?: string;
  tag?: string;
}): Promise<void> {
  // Always trigger sound FX if allowed
  soundFx.playNotification();

  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }

  const { title, body, icon = '/app-icon.jpg', url = '/' } = options;

  try {
    // 1. Try sending via Service Worker if available
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready.catch(() => null);
      if (reg) {
        // Send message to Service Worker to display notification
        if (reg.active) {
          reg.active.postMessage({
            type: 'SHOW_NOTIFICATION',
            title,
            body,
            icon,
            url,
          });
          return;
        } else if (reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon,
            badge: '/app-icon.jpg',
            vibrate: [100, 50, 100],
            data: { url },
          });
          return;
        }
      }
    }

    // 2. Direct browser Notification fallback
    const notification = new Notification(title, {
      body,
      icon,
      badge: '/app-icon.jpg',
      data: { url },
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
      if (url && url !== '/') {
        window.location.href = url;
      }
    };
  } catch (err) {
    console.warn('Erreur lors de l’envoi de la notification:', err);
  }
}
