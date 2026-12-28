import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler } from '../lib/api.js';

const AuthContext = createContext(null);

// The session cookie is httpOnly, so the page can't see it. This flag remembers whether this
// browser was signed in last time, so a logged-out visitor goes straight to /login instead of
// waiting on /auth/me (which can take a minute while the free API host wakes up).
// It is only a hint for where to send people: the server still checks the cookie on every request.
const HINT_KEY = 'lifesheet:signed-in';

function readHint() {
  try {
    return localStorage.getItem(HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function writeHint(signedIn) {
  try {
    if (signedIn) localStorage.setItem(HINT_KEY, '1');
    else localStorage.removeItem(HINT_KEY);
  } catch {
    // storage blocked: logged-out visitors just wait for /auth/me as before
  }
}

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => ({ status: 'loading', user: null, hint: readHint() }));
  const setUser = useCallback((user) => {
    writeHint(Boolean(user));
    setState({ status: 'ready', user, hint: Boolean(user) });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    let alive = true;
    api
      .get('/auth/me')
      .then((d) => alive && setUser(d.user))
      .catch(() => alive && setUser(null));
    return () => {
      alive = false;
    };
  }, [setUser]);

  const login = useCallback(
    async (identifier, password) => setUser((await api.post('/auth/login', { identifier, password })).user),
    [setUser],
  );

  const signup = useCallback(async (payload) => setUser((await api.post('/auth/signup', payload)).user), [setUser]);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  }, [setUser]);

  const value = useMemo(() => ({ ...state, login, signup, logout }), [state, login, signup, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
