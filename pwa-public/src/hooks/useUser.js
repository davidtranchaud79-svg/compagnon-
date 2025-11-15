import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/auth.js';
import { getMemberProfile } from '../services/api.js';

const UserContext = createContext({
  user: null,
  profile: null,
  loading: true,
  error: null,
});

const deriveMatricule = (firebaseUser) => {
  if (!firebaseUser) return null;
  const customAttributes = firebaseUser.reloadUserInfo?.customAttributes;
  if (customAttributes) {
    try {
      const parsed = JSON.parse(customAttributes);
      if (parsed.matricule) {
        return parsed.matricule;
      }
    } catch (err) {
      console.warn('Unable to parse custom attributes', err);
    }
  }

  const claims = firebaseUser.reloadUserInfo?.customClaims;
  if (claims?.matricule) {
    return claims.matricule;
  }

  const email = firebaseUser.email ?? '';
  const match = email.match(/(\d{6,})/);
  if (match) {
    return match[1];
  }

  return null;
};

const useProvideUser = () => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      setError(null);
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        const matricule = deriveMatricule(firebaseUser);
        const member = await getMemberProfile({
          matricule,
          email: firebaseUser.email ?? undefined,
        });
        const extendedProfile = member
          ? {
              ...member,
              matricule: member.matricule ?? matricule ?? null,
            }
          : null;
        setProfile(extendedProfile);
      } catch (err) {
        console.error('Failed to fetch member profile', err);
        setError(err);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return useMemo(
    () => ({
      user,
      profile,
      loading,
      error,
    }),
    [user, profile, loading, error],
  );
};

export const UserProvider = ({ children }) => {
  const value = useProvideUser();
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUserContext = () => useContext(UserContext);
export const useUser = useUserContext;
