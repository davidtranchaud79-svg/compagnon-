import { useEffect, useState } from 'react';
import { fetchStories } from '../services/firestore.js';

function StoriesPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStories = async () => {
      setLoading(true);
      const data = await fetchStories();
      setStories(data);
      setLoading(false);
    };

    loadStories();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100">
      <header className="mx-auto mb-6 max-w-4xl">
        <h1 className="text-3xl font-semibold">Stories</h1>
        <p className="mt-2 text-sm text-slate-400">
          Retouchez les stories et restez à jour avec la communauté.
        </p>
      </header>
      <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="text-sm text-slate-400">Chargement des stories…</p>
        ) : stories.length === 0 ? (
          <p className="col-span-full rounded-xl border border-dashed border-slate-700 bg-slate-900/60 p-6 text-center text-sm text-slate-400">
            Aucune story à afficher.
          </p>
        ) : (
          stories.map((story) => (
            <article key={story.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="aspect-video overflow-hidden rounded-xl bg-slate-800">
                {story.mediaUrl ? (
                  <img src={story.mediaUrl} alt={story.title} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <h2 className="mt-3 text-lg font-semibold">{story.title}</h2>
              <p className="mt-2 text-sm text-slate-300">{story.description}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default StoriesPage;
