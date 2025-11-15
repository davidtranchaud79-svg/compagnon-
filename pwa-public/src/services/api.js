const APPS_SCRIPT_BASE_URL = import.meta.env.VITE_APPS_SCRIPT_BASE_URL;

const buildUrl = (path) => {
  if (!APPS_SCRIPT_BASE_URL) {
    throw new Error('Apps Script base URL is not configured.');
  }
  return `${APPS_SCRIPT_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
};

const handleResponse = async (response) => {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Unexpected API response');
  }
  return response.json();
};

export const lookupMemberByMatricule = async (matricule) => {
  if (!matricule) return null;
  const response = await fetch(buildUrl(`/members?matricule=${encodeURIComponent(matricule)}`));
  return handleResponse(response);
};

export const lookupMemberByEmail = async (email) => {
  if (!email) return null;
  const response = await fetch(buildUrl(`/members?email=${encodeURIComponent(email)}`));
  return handleResponse(response);
};

export const getMemberProfile = async ({ matricule, email }) => {
  if (matricule) {
    return lookupMemberByMatricule(matricule);
  }
  if (email) {
    return lookupMemberByEmail(email);
  }
  return null;
};

export const submitBanquetRegistration = async (payload) => {
  const response = await fetch(buildUrl('/banquet'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

export const logSocialInteraction = async ({ matricule, action, metadata }) => {
  const response = await fetch(buildUrl('/social'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ matricule, action, metadata }),
  });
  return handleResponse(response);
};

export const getEvents = async () => {
  const response = await fetch(buildUrl('/events'));
  return handleResponse(response);
};
