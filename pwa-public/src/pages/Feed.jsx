import { useEffect, useState } from 'react';
import { fetchPosts, subscribeToPosts } from '../services/firestore.js';
import { useUserContext } from '../hooks/useUser.js';

function FeedPage() {
  const { profile } = useUserContext();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe;
    const loadPosts = async () => {
      setLoading(true);
      const latest = await fetchPosts();
      setPosts(latest);
      setLoading(false);
      unsubscribe = subscribeToPosts((snapshot) => {
        setPosts(snapshot);
      });
    };

    loadPosts();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-4 backdrop-blur">
        <h1 className="text-2xl font-semibold">Fil d'actualité</h1>
        {profile ? (
          <p className="mt-1 text-sm text-slate-400">
            Bienvenue, <span className="font-medium text-slate-200">{profile.firstName}</span>
          </p>
        ) : null}
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
        {loading ? (
          <p className="text-sm text-slate-400">Chargement des publications…</p>
        ) : posts.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-700 bg-slate-900/60 px-4 py-6 text-center text-sm text-slate-400">
            Aucune publication pour le moment.
          </p>
        ) : (
          posts.map((post) => (
            <article key={post.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <header className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">{post.title}</h2>
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    {post.author}
                  </p>
                </div>
                <time className="text-xs text-slate-500">
                  {post.createdAt?.toLocaleString?.() ?? ''}
                </time>
              </header>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">{post.content}</p>
            </article>
          ))
        )}
      </main>
    </div>
  );
}

export default FeedPage;
