import { Link, useNavigate } from 'react-router-dom';
import CourtArt from '../components/CourtArt';
import TournamentCard from '../components/TournamentCard';
import { useTournaments } from '../hooks/useTournaments';
import { SPORT_NAMES } from '../lib/sports';
import { longDate, money } from '../lib/format';

const Home = () => {
  const { tournaments, entries, loading, error } = useTournaments();
  const navigate = useNavigate();
  const next = tournaments[0];

  const search = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const params = new URLSearchParams([...form].filter(([, value]) => value));
    navigate(`/tournaments?${params}`);
  };

  return (
    <>
      <section className="hero">
        <CourtArt sport="Football" className="hero-court" />
        <div className="wrap hero-grid">
          <div>
            <h1>Find a game near you this weekend</h1>
            <p className="lead">Local tournaments in eight sports. Pick one, register in a minute and turn up to play.</p>
            <form className="search" onSubmit={search} role="search">
              <label>
                <span>Sport</span>
                <select name="sport" defaultValue="">
                  <option value="">Any sport</option>
                  {SPORT_NAMES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label>
                <span>City or event</span>
                <input name="q" placeholder="Bengaluru" autoComplete="off" />
              </label>
              <button className="btn btn-ball">Find tournaments</button>
            </form>
          </div>
          {next && (
            <Link className="next-up" to={`/tournaments/${next.id}`}>
              <p>Next up</p>
              <h2>{next.name}</h2>
              <p>{longDate(next.start)}</p>
              <p>{next.venue}, {next.city}</p>
              <span>{next.sport} · {money(next.fee)}</span>
            </Link>
          )}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Coming up</h2>
          <Link to="/tournaments">See all tournaments</Link>
        </div>
        {error && <p className="notice">{error}</p>}
        {loading && <p>Loading tournaments…</p>}
        <div className="grid">
          {tournaments.slice(0, 6).map((t) => <TournamentCard key={t.id} tournament={t} joined={entries.includes(t.id)} />)}
        </div>
      </section>

      <section className="wrap section">
        <h2>Browse by sport</h2>
        <ul className="sport-list">
          {SPORT_NAMES.map((s) => (
            <li key={s}>
              <Link to={`/tournaments?sport=${encodeURIComponent(s)}`}>
                <CourtArt sport={s} />
                <span>{s}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="organise-band">
        <div className="wrap organise-row">
          <div>
            <h2>Running a tournament?</h2>
            <p>Add the dates, venue and entry fee, and watch your event page take shape as you type.</p>
          </div>
          <Link to="/organise-tournament" className="btn btn-ink">Organise a tournament</Link>
        </div>
      </section>
    </>
  );
};

export default Home;
