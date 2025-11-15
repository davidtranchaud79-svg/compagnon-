import { useEffect, useState } from 'react';
import { getEvents } from '../services/api.js';

function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getEvents();
        setEvents(data);
      } catch (err) {
        console.error(err);
        setError('Impossible de récupérer les événements pour le moment.');
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100">
      <header className="mx-auto mb-6 max-w-4xl">
        <h1 className="text-3xl font-semibold">Événements</h1>
        <p className="mt-2 text-sm text-slate-400">
          Consultez les événements à venir et préparez-vous pour les prochaines activités.
        </p>
      </header>
      <div className="mx-auto flex max-w-4xl flex-col gap-4">
        {loading ? <p className="text-sm text-slate-400">Chargement…</p> : null}
        {error ? <p className="rounded-lg bg-red-500/20 p-4 text-sm text-red-200">{error}</p> : null}
        {!loading && events.length === 0 && !error ? (
          <p className="rounded-xl border border-dashed border-slate-700 bg-slate-900/60 p-6 text-center text-sm text-slate-400">
            Aucun événement annoncé.
          </p>
        ) : null}
        {events.map((event) => (
          <article key={event.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-xl font-semibold">{event.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{event.description}</p>
            <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500">
              {event.date}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default EventsPage;
