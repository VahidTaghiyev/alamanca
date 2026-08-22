import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  // Bumped on every login/logout so a slow logout cannot wipe a newer login.
  const epoch = useRef(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { user: me } = await api.me();
        if (!cancelled) setUser(me);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const gen = ++epoch.current;
    try {
      const result = await api.login(email, password);
      if (gen !== epoch.current) return { ok: false };
      if (result?.ok && result.user) {
        setUser(result.user);
        return { ok: true, user: result.user };
      }
      return { ok: false };
    } catch {
      if (gen === epoch.current) setUser(null);
      return { ok: false };
    }
  }, []);

  const signup = useCallback(async (email, password) => {
    const gen = ++epoch.current;
    try {
      const result = await api.signup(email, password);
      if (gen !== epoch.current) return { ok: false };
      if (result?.ok && result.user) {
        setUser(result.user);
        return { ok: true, user: result.user };
      }
      return { ok: false, message: result?.message };
    } catch (err) {
      if (gen === epoch.current) setUser(null);
      return { ok: false, message: err.data?.message || err.message };
    }
  }, []);

  const logout = useCallback(async () => {
    epoch.current += 1;
    setUser(null);
    try {
      await api.logout();
    } catch {
      /* session may already be gone — local state is already cleared */
    }
  }, []);

  const value = useMemo(
    () => ({ user, checking, isAuthed: !!user, isAdmin: user?.role === 'admin', login, signup, logout }),
    [user, checking, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
