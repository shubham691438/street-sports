import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EntryPass from './EntryPass';
import RegisterSteps from './RegisterSteps';
import SaveButton from './SaveButton';
import { Spots } from './TournamentCard';
import { api } from '../lib/api';
import { directionsUrl, downloadCalendar } from '../lib/calendar';
import { canEnter, daysAway, money, prizeTotal } from '../lib/format';
import { isTeamSport } from '../lib/sports';
import { toast } from '../lib/store';

const EntryPanel = ({ t, user, entry, reload }) => {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const team = isTeamSport(t.sport);
  const open = canEnter(t);
  const prizes = [['First', t.prizes.first], ['Second', t.prizes.second], ['Third', t.prizes.third]].filter(([, p]) => Number(p) > 0);

  const start = () => (user ? setAsking(true) : navigate('/login', { state: { from: `/tournaments/${t.id}` } }));

  const cancel = async () => {
    setBusy(true);
    try {
      await api.leave(t.id);
      await reload();
      toast('Registration cancelled');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const register = async (details) => {
    await api.join(t.id, details);
    await reload();
    setAsking(false);
    toast("You're registered");
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: t.name, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast('Link copied');
      }
    } catch (err) {
      if (err.name !== 'AbortError') setMessage('Copy the link from your address bar to share it.');
    }
  };

  const closedText = t.draw ? 'Entries are closed' : 'Tournament is full';

  return (
    <aside className="entry">
      {entry ? (
        <EntryPass t={t} entry={entry} />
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
        <button type="button" className="btn btn-main" onClick={() => downloadCalendar(t)}>Add to calendar</button>
      ) : (
        <button type="button" className="btn btn-main" disabled={!open} onClick={start}>{open ? 'Register' : closedText}</button>
      )}
      <div className="entry-row">
        <SaveButton id={t.id} name={t.name} withText />
        <button type="button" className="btn btn-line" onClick={share}>Share</button>
      </div>
      <a className="entry-link" href={directionsUrl(t)} target="_blank" rel="noreferrer">Get directions</a>
      {entry && !t.draw && (
        <button type="button" className="link-btn" disabled={busy} onClick={cancel}>
          Cancel registration
        </button>
      )}
      {t.mine && <Link className="entry-link" to="?tab=manage">Open the entry desk</Link>}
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
          <button type="button" className="btn btn-main" onClick={start}>Register now</button>
        </div>
      )}

      {asking && <RegisterSteps t={t} user={user} onJoin={register} onClose={() => setAsking(false)} />}
    </aside>
  );
};

export default EntryPanel;
