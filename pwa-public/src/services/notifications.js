import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { app } from './auth.js';
import { saveNotificationToken } from './firestore.js';

let messagingInstance;
let messagingReadyPromise;

const getMessagingInstance = async () => {
  if (!messagingReadyPromise) {
    messagingReadyPromise = (async () => {
      const supported = await isSupported();
      if (!supported) {
        console.warn('Firebase messaging is not supported in this environment.');
        return null;
      }
      messagingInstance = getMessaging(app);
      return messagingInstance;
    })();
  }
  return messagingReadyPromise;
};

export const initializeMessaging = async (user) => {
  if (!user) return null;
  return getMessagingInstance();
};

export const requestNotificationPermission = async (user) => {
  const messaging = await getMessagingInstance();
  if (!messaging || !user) return false;

  if (typeof Notification === 'undefined') {
    console.warn('Notifications API not available in this environment.');
    return false;
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return false;
  }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  const token = await getToken(messaging, vapidKey ? { vapidKey } : undefined);
  if (token) {
    await saveNotificationToken(user.uid, token, {
      email: user.email,
      lastLoginAt: user.metadata?.lastSignInTime,
    });
  }

  return Boolean(token);
};

export const listenForForegroundMessages = (callback) => {
  if (!callback) return () => {};
  let unsubscribe = () => {};
  getMessagingInstance().then((messaging) => {
    if (!messaging) return;
    unsubscribe = onMessage(messaging, callback);
  });
  return () => unsubscribe();
};
