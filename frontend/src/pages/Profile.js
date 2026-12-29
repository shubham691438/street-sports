import { Link } from 'react-router-dom';
import DateStrip from '../components/DateStrip';
import EntryPass from '../components/EntryPass';
import Icon from '../components/Icon';
import TournamentCard from '../components/TournamentCard';
import { useAuth } from '../context/AuthContext';
import { useTournaments } from '../hooks/useTournaments';
import { api } from '../lib/api';
import { champion } from '../lib/draw';
import { useNow } from '../lib/live';
import { useSaved } from '../lib/saved';
import { toast } from '../lib/store';
import { useState } from 'react';

const Countdown = ({ to }) => {
  const left = Math.max(0, new Date(to) - useNow());
  const parts = [[Math.floor(left / 86400000), 'days'], [Math.floor(left / 3600000) % 24, 'hours'], [Math.floor(left / 60000) % 60, 'minutes'], [Math.floor(left / 1000) % 60, 'seconds']];
  return <div className="countdown" role="timer" aria-label="Time until it starts">{parts.map(([n, unit]) => <span key={unit}><strong>{String(n).padStart(2, '0')}</strong>{unit}</span>)}</div>;
};

const Section = ({ title, children }) => <section className="section-tight"><h2>{title}</h2>{children}</section>;

const Profile = () => {
  const { user, signOut } = useAuth();
  const { tournaments, joined, loading, error, reload } = useTournaments();
  const { saved } = useSaved();
  const [day, setDay] = useState('');
  if (loading) return <p className="wrap page">Loading your dashboard…</p>;

  const playing = tournaments.filter((t) => joined[t.id]);
  const organising = tournaments.filter((t) => t.mine);
  const kept = tournaments.filter((t) => saved.includes(t.id));
  const next = playing[0];
  const goals = [
    ['First entry', 'Register for a tournament', playing.length, 1, 'trophy'],
    ['All-rounder', 'Enter three different sports', new Set(playing.map((t) => t.sport)).size, 3, 'ball'],
    ['Scout', 'Save three tournaments', kept.length, 3, 'heart'],
    ['Host', 'Organise a tournament', organising.length, 1, 'megaphone'],
    ['Champion maker', 'Finish a knockout you organise', organising.filter((t) => champion(t.draw)).length, 1, 'star'],
  ];

  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.name}"? This can't be undone.`)) return;
    await api.remove(t.id);
    reload();
    toast('Tournament deleted');
  };

  return (
    <div className="wrap page">
      <div className="title-row">
        <h1>Hello, {user.name}</h1>
        <button type="button" className="btn btn-line" onClick={signOut}>Sign out</button>
      </div>
      {error && <p className="notice">{error}</p>}

      <div className="dash">
        <section className="panel dash-next">
          <h2>{next ? `Next up: ${next.name}` : 'Your next match'}</h2>
          {next ? <><Countdown to={next.start} /><EntryPass t={next} entry={joined[next.id]} /><Link className="btn btn-main" to={`/tournaments/${next.id}`}>Open event page</Link></> : (
            <><p>You haven't registered for anything yet.</p><Link className="btn btn-main" to="/tournaments?open=1">Find a tournament</Link></>
          )}
        </section>
        <section className="panel">
          <h2>Your calendar</h2>
          <DateStrip tournaments={[...playing, ...organising]} value={day} onChange={setDay} days={28} />
          <dl className="tiles">
            <div><dt>Playing in</dt><dd>{playing.length}</dd></div>
            <div><dt>Organising</dt><dd>{organising.length}</dd></div>
            <div><dt>Saved</dt><dd>{kept.length}</dd></div>
            <div><dt>Entry fees</dt><dd>₹{playing.reduce((s, t) => s + (Number(t.fee) || 0), 0).toLocaleString('en-IN')}</dd></div>
          </dl>
        </section>
        <section className="panel">
          <h2>Badges</h2>
          <ul className="badges">
            {goals.map(([name, how, have, need, icon]) => (
              <li key={name} className={have >= need ? 'earned' : ''}>
                <span className="badge"><Icon name={icon} /></span>
                <div><b>{name}</b><span>{have >= need ? 'Earned' : `${how} (${Math.min(have, need)} of ${need})`}</span></div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {playing.length > 0 && <Section title="Playing in"><div className="grid">{playing.map((t) => <TournamentCard key={t.id} tournament={t} joined />)}</div></Section>}
      {kept.length > 0 && <Section title="Saved"><div className="grid">{kept.map((t) => <TournamentCard key={t.id} tournament={t} joined={Boolean(joined[t.id])} />)}</div></Section>}
      <Section title="Organising">
        {organising.length === 0 ? <p>You aren't running any tournaments. <Link to="/organise-tournament">Organise one</Link></p> : (
          <div className="grid">
            {organising.map((t) => (
              <div key={t.id}>
                <TournamentCard tournament={t} />
                <p className="card-actions"><Link to={`/tournaments/${t.id}?tab=manage`}>Entry desk</Link><button type="button" className="link-btn danger" onClick={() => remove(t)}>Delete tournament</button></p>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
};

export default Profile;
