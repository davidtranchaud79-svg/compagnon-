import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../services/auth.js';
import { useUserContext } from '../hooks/useUser.js';
import {
  initializeMessaging,
  requestNotificationPermission,
  listenForForegroundMessages,
} from '../services/notifications.js';

function ProfilePage() {
  const { user, profile } = useUserContext();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [messages, setMessages] = useState([]);
  const [initialised, setInitialised] = useState(false);

  useEffect(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    }
  }, []);

  useEffect(() => {
    let unsubscribe;
    if (user && !initialised) {
      initializeMessaging(user).then((result) => {
        if (result) {
          setInitialised(true);
          unsubscribe = listenForForegroundMessages((payload) => {
            setMessages((prev) => [payload, ...prev]);
          });
        }
      });
    }
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [user, initialised]);

  const enableNotifications = async () => {
    if (!user) return;
    const granted = await requestNotificationPermission(user);
    setNotificationsEnabled(granted);
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h1 className="text-3xl font-semibold">Profil</h1>
          <p className="mt-2 text-sm text-slate-400">
            Gérez vos informations publiques et vos préférences de notifications.
          </p>
          <button
            onClick={handleLogout}
            className="mt-4 inline-flex items-center justify-center rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
          >
            Se déconnecter
          </button>
        </header>
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-xl font-semibold">Informations</h2>
          {profile ? (
            <dl className="mt-4 space-y-2 text-sm text-slate-300">
              <div className="flex items-center justify-between">
                <dt className="font-medium text-slate-400">Nom</dt>
                <dd>{profile.firstName + ' ' + profile.lastName}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-medium text-slate-400">Matricule</dt>
                <dd>{profile.matricule}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-medium text-slate-400">Promotion</dt>
                <dd>{profile.cohort ?? '—'}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-2 text-sm text-slate-400">Aucune information disponible.</p>
          )}
        </section>
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Notifications</h2>
              <p className="mt-1 text-sm text-slate-400">Recevez les notifications push de la communauté.</p>
            </div>
            <button
              onClick={enableNotifications}
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={notificationsEnabled}
            >
              {notificationsEnabled ? 'Activées' : 'Activer'}
            </button>
          </div>
          {messages.length > 0 ? (
            <div className="mt-4 space-y-3 text-sm text-slate-200">
              {messages.map((message, index) => (
                <div key={index} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                  <p className="font-semibold">{message?.notification?.title}</p>
                  <p className="text-slate-300">{message?.notification?.body}</p>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
