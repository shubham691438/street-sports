import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Dialog from './Dialog';
import SaveButton from './SaveButton';
import { Spots } from './TournamentCard';
import { api } from '../lib/api';
import { directionsUrl, downloadCalendar } from '../lib/calendar';
import { canEnter, daysAway, money, prizeTotal, shortDates } from '../lib/format';
import { isTeamSport } from '../lib/sports';

const EntryPanel = ({ t, user, entry, reload }) => {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const team = isTeamSport(t.sport);
  const open = canEnter(t);
  const prizes = [['First', t.prizes.first], ['Second', t.prizes.second], ['Third', t.prizes.third]].filter(([, p]) => Number(p) > 0);

  const start = () => (user ? setAsking(true) : navigate('/login', { state: { from: `/tournaments/${t.id}` } }));

  const run = async (action, done, fail) => {
    setBusy(true);
    try {
      await action();
      await reload();
      setMessage(done);
      return true;
    } catch (err) {
      fail(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const register = async (e) => {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get('entry').trim();
    if (!name) {
      setError(team ? 'Enter your team name.' : 'Enter your name.');
      return;
    }
    if (await run(() => api.join(t.id, name), '', setError)) setAsking(false);
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: t.name, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setMessage('Link copied.');
      }
    } catch (err) {
      if (err.name !== 'AbortError') setMessage('Copy the link from your address bar to share it.');
    }
  };

  const closedText = t.draw ? 'Entries are closed' : 'Tournament is full';

  return (
    <aside className="entry">
      {entry ? (
        <div className="pass">
          <p className="pass-title">You're registered</p>
          <p className="pass-name">{entry}</p>
          <dl>
            <div><dt>Date</dt><dd>{shortDates(t.start, t.end)}</dd></div>
            <div><dt>Venue</dt><dd>{t.venue}</dd></div>
          </dl>
        </div>
      ) : (
        <>
          <p className="entry-fee">{money(t.fee)}<small>{Number(t.fee) > 0 ? (team ? 'per team' : 'per player') : 'to enter'}</small></p>
          <p className="entry-when">{daysAway(t.start)}</p>
        </>
      )}

      <div className="meter" aria-hidden="true">
        <span style={{ width: `${Math.min(100, (t.entries.length / (t.capacity || 1)) * 100)}%` }} />
      </div>
      <p className="entry-count"><span>{t.entries.length} of {t.capacity} entered</span> <Spots tournament={t} /></p>

      {entry ? (
        <button type="button" className="btn btn-blue" onClick={() => downloadCalendar(t)}>Add to calendar</button>
      ) : (
        <button type="button" className="btn btn-blue" disabled={!open} onClick={start}>{open ? 'Register' : closedText}</button>
      )}
      <div className="entry-row">
        <SaveButton id={t.id} name={t.name} withText />
        <button type="button" className="btn btn-line" onClick={share}>Share</button>
      </div>
      <a className="entry-link" href={directionsUrl(t)} target="_blank" rel="noreferrer">Get directions</a>
      {entry && !t.draw && (
        <button type="button" className="link-btn" disabled={busy} onClick={() => run(() => api.leave(t.id), 'Your registration is cancelled.', setMessage)}>
          Cancel registration
        </button>
      )}
      {t.mine && <Link className="entry-link" to="?tab=draw">Manage entries and scores</Link>}
      <p className="entry-msg" role="status">{message}</p>

      {prizes.length > 0 && (
        <>
          <h2>{money(prizeTotal(t))} in prizes</h2>
          <ol className="prizes">{prizes.map(([place, p]) => <li key={place}><span>{place}</span><b>{money(p)}</b></li>)}</ol>
        </>
      )}

      {!entry && open && (
        <div className="phone-bar">
          <p><b>{money(t.fee)}</b><Spots tournament={t} /></p>
          <button type="button" className="btn btn-blue" onClick={start}>Register now</button>
        </div>
      )}

      {asking && (
        <Dialog title={`Register for ${t.name}`} onClose={() => { setAsking(false); setError(''); }}>
          <form onSubmit={register}>
            <label className="field">
              <span>{team ? 'Team name' : 'Player name'}</span>
              <input name="entry" maxLength="40" defaultValue={team ? '' : user.name} autoFocus autoComplete="off" />
              <small>This is shown in the entry list and the draw.</small>
            </label>
            {error && <p className="notice" role="alert">{error}</p>}
            <p className="pay-note">
              {Number(t.fee) > 0 ? `Pay the ${money(t.fee)} entry fee to the organiser at the venue.` : 'This tournament is free to enter.'}
            </p>
            <button className="btn btn-blue" disabled={busy}>Confirm registration</button>
          </form>
        </Dialog>
      )}
    </aside>
  );
};

export default EntryPanel;
