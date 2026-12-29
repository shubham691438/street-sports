import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CourtArt from '../components/CourtArt';
import { Spots } from '../components/TournamentCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { dateRange, money, prizeTotal, spotsLeft } from '../lib/format';

const TournamentDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [t, setT] = useState(null);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [found, entries] = await Promise.all([api.get(id), user ? api.entries() : []]);
    setT(found);
    setJoined(entries.includes(id));
  }, [id, user]);

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [load]);

  const change = async (action, done) => {
    if (!user) {
      navigate('/login', { state: { from: `/tournaments/${id}` } });
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await action(id);
      await load();
      setMessage(done);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage('Link copied.');
    } catch {
      setMessage('Copy the link from your address bar to share it.');
    }
  };

  if (error) {
    return (
      <div className="wrap page empty">
        <h1>Tournament not found</h1>
        <p>It may have finished or been removed.</p>
        <Link className="btn btn-ink" to="/tournaments">See all tournaments</Link>
      </div>
    );
  }
  if (!t) return <p className="wrap page">Loading tournament…</p>;

  const full = spotsLeft(t) === 0;
  const prizes = [['First', t.prizes.first], ['Second', t.prizes.second], ['Third', t.prizes.third]].filter(([, p]) => Number(p) > 0);

  return (
    <article>
      <CourtArt sport={t.sport} className="detail-court">
        <div className="wrap detail-title">
          <p>{t.sport}</p>
          <h1>{t.name}</h1>
        </div>
      </CourtArt>

      <div className="wrap detail">
        <div className="detail-main">
          <dl className="facts">
            <div><dt>When</dt><dd>{dateRange(t.start, t.end)}</dd></div>
            <div><dt>Where</dt><dd>{[t.venue, t.city, t.state].filter(Boolean).join(', ')}</dd></div>
            <div><dt>Who can play</dt><dd>{t.eligibility || 'Open to everyone'}</dd></div>
          </dl>

          <h2>About the tournament</h2>
          <p>{t.about}</p>

          {t.rules.length > 0 && (
            <>
              <h2>Rules</h2>
              <ul className="rules">{t.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            </>
          )}

          <h2>Organiser</h2>
          <p>
            {t.organiser.name}
            {t.organiser.email && <><br /><a href={`mailto:${t.organiser.email}`}>{t.organiser.email}</a></>}
          </p>
        </div>

        <aside className="entry">
          <p className="entry-fee">{money(t.fee)}<small>{Number(t.fee) > 0 ? 'entry fee' : 'to enter'}</small></p>
          <div className="meter" aria-hidden="true">
            <span style={{ width: `${Math.min(100, (t.registered / (t.capacity || 1)) * 100)}%` }} />
          </div>
          <p className="entry-count">{t.registered} of {t.capacity} registered <Spots tournament={t} /></p>

          {joined ? (
            <>
              <p className="youre-in">You're registered</p>
              <button type="button" className="btn btn-line" disabled={busy} onClick={() => change(api.leave, 'Your registration is cancelled.')}>
                Cancel registration
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-ball" disabled={busy || full} onClick={() => change(api.join, "You're registered. See you there!")}>
              {full ? 'Tournament is full' : 'Register'}
            </button>
          )}
          <button type="button" className="btn btn-line" onClick={share}>Copy link</button>
          <p className="entry-msg" role="status">{message}</p>

          {prizes.length > 0 && (
            <>
              <h2>Prizes: {money(prizeTotal(t))}</h2>
              <ol className="prizes">{prizes.map(([place, p]) => <li key={place}><span>{place}</span>{money(p)}</li>)}</ol>
            </>
          )}
        </aside>
      </div>
    </article>
  );
};

export default TournamentDetail;
