import { lazy, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DateStrip, { onDay } from '../components/DateStrip';
import Icon from '../components/Icon';
import ScoreStrip from '../components/ScoreStrip';
import TournamentCard from '../components/TournamentCard';
import { useTournaments } from '../hooks/useTournaments';
import { canEnter } from '../lib/format';
import { useSaved } from '../lib/saved';
import { SPORT_NAMES } from '../lib/sports';

const MapView = lazy(() => import('../components/MapView'));

const DAY = 86400000;
const startsWithin = (t, days) => new Date(t.start) - new Date().setHours(0, 0, 0, 0) <= days * DAY;
const WHEN = { week: ['Next 7 days', 7], month: ['Next 30 days', 30] };
const FEES = { free: ['Free', 0], 500: ['Up to ₹500', 500], 1000: ['Up to ₹1,000', 1000] };

const Tournaments = ({ map = false }) => {
  const { tournaments, joined, loading, error } = useTournaments();
  const { saved } = useSaved();
  const [params, setParams] = useSearchParams();
  const get = (key) => params.get(key) || '';
  const [sport, q, when, fee, sort] = ['sport', 'q', 'when', 'fee', 'sort'].map(get);
  const day = get('day');
  const open = get('open') === '1';
  const onlySaved = get('saved') === '1';

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  // Everything except the sport, so each sport button can show its own count
  const matching = useMemo(() => {
    const text = q.trim().toLowerCase();
    return tournaments.filter(
      (t) =>
        (!open || canEnter(t)) &&
        (!onlySaved || saved.includes(t.id)) &&
        (!WHEN[when] || startsWithin(t, WHEN[when][1])) &&
        (!FEES[fee] || Number(t.fee || 0) <= FEES[fee][1]) &&
        (!day || onDay(t, day)) &&
        (!text || [t.name, t.city, t.state, t.venue, t.sport].join(' ').toLowerCase().includes(text))
    );
  }, [tournaments, saved, q, open, onlySaved, when, fee, day]);

  const shown = matching.filter((t) => !sport || t.sport === sport);
  if (sort === 'fee') shown.sort((a, b) => a.fee - b.fee);
  const count = (s) => matching.filter((t) => t.sport === s).length;

  return (
    <>
      <ScoreStrip tournaments={tournaments} />
      <div className="wrap page">
        <div className="title-row">
          <h1>{map ? 'Tournament map' : 'Tournaments'}</h1>
          <nav className="segment" aria-label="View">
            <Link to={`/tournaments?${params}`} aria-current={map ? undefined : 'page'}><Icon name="list" size={18} />List</Link>
            <Link to={`/map?${params}`} aria-current={map ? 'page' : undefined}><Icon name="map" size={18} />Map</Link>
          </nav>
        </div>
        <DateStrip tournaments={tournaments} value={day} onChange={(v) => set('day', v)} days={21} />

        <div className="chips" role="group" aria-label="Sport">
          <button type="button" aria-pressed={!sport} onClick={() => set('sport', '')}>All <span>{matching.length}</span></button>
          {SPORT_NAMES.map((s) => (
            <button key={s} type="button" aria-pressed={sport === s} onClick={() => set('sport', sport === s ? '' : s)}>{s} <span>{count(s)}</span></button>
          ))}
        </div>

        <div className="filters">
          <label className="grow">
            <span>City, venue or event</span>
            <input type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Try Pune" />
          </label>
          <label>
            <span>Date</span>
            <select value={when} onChange={(e) => set('when', e.target.value)}>
              <option value="">Any date</option>
              {Object.entries(WHEN).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label>
            <span>Entry fee</span>
            <select value={fee} onChange={(e) => set('fee', e.target.value)}>
              <option value="">Any fee</option>
              {['free', '500', '1000'].map((key) => <option key={key} value={key}>{FEES[key][0]}</option>)}
            </select>
          </label>
          <label>
            <span>Sort by</span>
            <select value={sort} onChange={(e) => set('sort', e.target.value)}>
              <option value="">Soonest first</option>
              <option value="fee">Lowest fee first</option>
            </select>
          </label>
        </div>

        <div className="results-row">
          <p role="status">{loading ? 'Loading tournaments…' : `${shown.length} ${shown.length === 1 ? 'tournament' : 'tournaments'}`}</p>
          <label className="check"><input type="checkbox" checked={open} onChange={(e) => set('open', e.target.checked ? '1' : '')} />Open for entries</label>
          <label className="check"><input type="checkbox" checked={onlySaved} onChange={(e) => set('saved', e.target.checked ? '1' : '')} />Saved</label>
        </div>

        {error && <p className="notice">{error}</p>}
        {!map && !loading && !error && shown.length === 0 && (
          <div className="blank">
            <h2>{onlySaved && saved.length === 0 ? 'Nothing saved yet' : 'Nothing matches those filters'}</h2>
            <p>{onlySaved && saved.length === 0 ? 'Press the heart on a tournament to keep it here.' : 'Try another city, date or sport.'}</p>
            <button type="button" className="btn btn-main" onClick={() => setParams({}, { replace: true })}>Show all tournaments</button>
          </div>
        )}

        {map ? !loading && <MapView tournaments={shown} /> : (
          <div className="grid">
            {shown.map((t) => <TournamentCard key={t.id} tournament={t} joined={Boolean(joined[t.id])} />)}
          </div>
        )}
      </div>
    </>
  );
};

export default Tournaments;
