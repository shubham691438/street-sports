import { Link } from 'react-router-dom';
import TournamentCard from '../components/TournamentCard';
import { useAuth } from '../context/AuthContext';
import { useTournaments } from '../hooks/useTournaments';
import { api } from '../lib/api';

const Profile = () => {
  const { user } = useAuth();
  const { tournaments, entries, loading, error, reload } = useTournaments();
  const playing = tournaments.filter((t) => entries.includes(t.id));
  const organising = tournaments.filter((t) => t.mine);

  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.name}"? This can't be undone.`)) return;
    await api.remove(t.id);
    reload();
  };

  if (loading) return <p className="wrap page">Loading your tournaments…</p>;

  return (
    <div className="wrap page">
      <h1>{user.name}'s tournaments</h1>
      {error && <p className="notice">{error}</p>}

      <section className="section-tight">
        <h2>Playing in</h2>
        {playing.length === 0 ? (
          <p>You haven't registered for anything yet. <Link to="/tournaments">Find a tournament</Link></p>
        ) : (
          <div className="grid">{playing.map((t) => <TournamentCard key={t.id} tournament={t} joined />)}</div>
        )}
      </section>

      <section className="section-tight">
        <h2>Organising</h2>
        {organising.length === 0 ? (
          <p>You aren't running any tournaments. <Link to="/organise-tournament">Organise one</Link></p>
        ) : (
          <div className="grid">
            {organising.map((t) => (
              <div key={t.id}>
                <TournamentCard tournament={t} />
                <button type="button" className="link-btn danger" onClick={() => remove(t)}>Delete tournament</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Profile;
