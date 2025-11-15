import { useState } from 'react';
import { submitBanquetRegistration } from '../services/api.js';
import { useUserContext } from '../hooks/useUser.js';

function BanquetPage() {
  const { profile } = useUserContext();
  const [formState, setFormState] = useState({
    dietaryRestrictions: '',
    guestName: '',
    notes: '',
  });
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!profile) {
      setMessage('Vous devez être connecté pour vous inscrire.');
      return;
    }
    setStatus('loading');
    setMessage(null);
    try {
      await submitBanquetRegistration({
        matricule: profile.matricule,
        dietaryRestrictions: formState.dietaryRestrictions,
        guestName: formState.guestName,
        notes: formState.notes,
      });
      setStatus('success');
      setMessage('Inscription enregistrée !');
      setFormState({ dietaryRestrictions: '', guestName: '', notes: '' });
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage("L'inscription a échoué. Veuillez réessayer.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100">
      <div className="mx-auto max-w-2xl">
        <header className="mb-6">
          <h1 className="text-3xl font-semibold">Inscription au banquet</h1>
          <p className="mt-2 text-sm text-slate-400">
            Confirmez votre présence au banquet de l'année et partagez vos préférences.
          </p>
        </header>
        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div>
            <label className="text-sm font-medium text-slate-300" htmlFor="dietaryRestrictions">
              Restrictions alimentaires
            </label>
            <textarea
              id="dietaryRestrictions"
              name="dietaryRestrictions"
              value={formState.dietaryRestrictions}
              onChange={handleChange}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              rows={3}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300" htmlFor="guestName">
              Invité·e (optionnel)
            </label>
            <input
              id="guestName"
              name="guestName"
              type="text"
              value={formState.guestName}
              onChange={handleChange}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300" htmlFor="notes">
              Notes complémentaires
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formState.notes}
              onChange={handleChange}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              rows={3}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Envoi…' : "Je m'inscris"}
          </button>
          {message ? (
            <p
              className={`text-sm ${
                status === 'success' ? 'text-emerald-300' : status === 'error' ? 'text-red-300' : 'text-slate-300'
              }`}
            >
              {message}
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
}

export default BanquetPage;
