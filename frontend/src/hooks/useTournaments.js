import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export const useTournaments = () => {
  const { user } = useAuth();
  const [state, setState] = useState({ tournaments: [], entries: [], loading: true, error: '' });

  const load = useCallback(async () => {
    try {
      const [tournaments, entries] = await Promise.all([api.list(), user ? api.entries() : []]);
      const today = new Date().setHours(0, 0, 0, 0);
      const upcoming = tournaments
        .filter((t) => new Date(t.end || t.start) >= today)
        .sort((a, b) => new Date(a.start) - new Date(b.start));
      setState({ tournaments: upcoming, entries, loading: false, error: '' });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
};
