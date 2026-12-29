import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

// Quiz scores for Core CS subjects: one request after login, then updated as quizzes are submitted.
// byId: quizId → { attempts, best (0-100), lastScore, lastTotal, lastAt }

const QuizContext = createContext(null);
const EMPTY = new Map();

export function QuizProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState({ status: 'idle', byId: EMPTY, error: null });

  useEffect(() => {
    if (!userId) {
      setState({ status: 'idle', byId: EMPTY, error: null });
      return undefined;
    }
    let alive = true;
    setState({ status: 'loading', byId: EMPTY, error: null });
    api
      .get('/quizzes')
      .then((rows) => alive && setState({ status: 'ready', byId: new Map(rows.map((r) => [r.quizId, r])), error: null }))
      .catch((err) => alive && setState({ status: 'error', byId: EMPTY, error: err.message }));
    return () => {
      alive = false;
    };
  }, [userId]);

  /** Saves a finished attempt and returns the updated summary for that quiz. */
  const recordAttempt = useCallback(async (quizId, attempt) => {
    const row = await api.post(`/quizzes/${encodeURIComponent(quizId)}/attempts`, attempt);
    setState((prev) => ({ ...prev, byId: new Map(prev.byId).set(quizId, row) }));
    return row;
  }, []);

  const value = useMemo(() => ({ ...state, recordAttempt }), [state, recordAttempt]);
  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

export function useQuizzes() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error('useQuizzes must be used inside <QuizProvider>');
  return ctx;
}
