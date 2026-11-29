import { deleteToken, getMessaging, getToken, isSupported } from 'firebase/messaging';
import { getFirebaseApp, getFirebaseVapidKey, isFirebaseConfigured } from './firebase';

export interface FcmRegistrationResult {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
  token?: string;
  reason?: string;
}

export async function registerWebPushToken(): Promise<FcmRegistrationResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      supported: false,
      permission: 'unsupported',
      reason: 'Browser notifications are not supported on this device.',
    };
  }

  if (!isFirebaseConfigured() || !getFirebaseVapidKey()) {
    return {
      supported: false,
      permission: Notification.permission,
      reason:
        'Firebase Cloud Messaging requires VITE_FIREBASE_API_KEY and VITE_FIREBASE_VAPID_KEY in .env.',
    };
  }

  const messagingSupported = await isSupported().catch(() => false);
  const app = getFirebaseApp();
  if (!messagingSupported || !app) {
    return {
      supported: false,
      permission: Notification.permission,
      reason: 'Firebase Cloud Messaging is unavailable in this browser.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      supported: true,
      permission,
      reason: 'Notification permission was not granted.',
    };
  }

  try {
    const registration = await navigator.serviceWorker.register(
      '/firebase-messaging-sw.js',
    );
    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey: getFirebaseVapidKey(),
      serviceWorkerRegistration: registration,
    });
    return { supported: true, permission, token };
  } catch {
    return {
      supported: true,
      permission,
      reason: 'Unable to register FCM token right now.',
    };
  }
}

export async function unregisterWebPushToken(): Promise<boolean> {
  const app = getFirebaseApp();
  if (!app) return false;
  try {
    const supported = await isSupported();
    if (!supported) return false;
    return await deleteToken(getMessaging(app));
  } catch {
    return false;
  }
}
