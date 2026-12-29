import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import TournamentCard from '../components/TournamentCard';
import { useTournaments } from '../hooks/useTournaments';
import { SPORT_NAMES } from '../lib/sports';
import { spotsLeft } from '../lib/format';

const Tournaments = () => {
  const { tournaments, entries, loading, error } = useTournaments();
  const [params, setParams] = useSearchParams();
  const sport = params.get('sport') || '';
  const q = params.get('q') || '';
  const open = params.get('open') === '1';
  const sort = params.get('sort') || 'date';

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const shown = useMemo(() => {
    const text = q.trim().toLowerCase();
    const list = tournaments.filter(
      (t) =>
        (!sport || t.sport === sport) &&
        (!open || spotsLeft(t) > 0) &&
        (!text || [t.name, t.city, t.state, t.venue, t.sport].join(' ').toLowerCase().includes(text))
    );
    return sort === 'fee' ? [...list].sort((a, b) => a.fee - b.fee) : list;
  }, [tournaments, sport, q, open, sort]);

  return (
    <div className="wrap page">
      <h1>Tournaments</h1>

      <div className="filters">
        <label className="grow">
          <span>City, venue or event</span>
          <input type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Try Pune" />
        </label>
        <label>
          <span>Sport</span>
          <select value={sport} onChange={(e) => set('sport', e.target.value)}>
            <option value="">Any sport</option>
            {SPORT_NAMES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>
          <span>Sort by</span>
          <select value={sort} onChange={(e) => set('sort', e.target.value === 'date' ? '' : e.target.value)}>
            <option value="date">Soonest first</option>
            <option value="fee">Lowest fee first</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={open} onChange={(e) => set('open', e.target.checked ? '1' : '')} />
          <span>Only with spots left</span>
        </label>
      </div>

      {error && <p className="notice">{error}</p>}
      <p className="count" role="status">
        {loading ? 'Loading tournaments…' : `${shown.length} ${shown.length === 1 ? 'tournament' : 'tournaments'}`}
      </p>

      {!loading && !error && shown.length === 0 && (
        <div className="empty">
          <h2>Nothing matches those filters</h2>
          <p>Try another city or sport.</p>
          <button type="button" className="btn btn-ink" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      )}

      <div className="grid">
        {shown.map((t) => <TournamentCard key={t.id} tournament={t} joined={entries.includes(t.id)} />)}
      </div>
    </div>
  );
};

export default Tournaments;
