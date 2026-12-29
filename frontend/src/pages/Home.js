import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Bracket from '../components/Bracket';
import Photo from '../components/Photo';
import ScoreStrip from '../components/ScoreStrip';
import TournamentCard from '../components/TournamentCard';
import { useTournaments } from '../hooks/useTournaments';
import { champion, makeDraw, setScore } from '../lib/draw';
import { isLive } from '../lib/format';
import { HERO_PHOTO, SPORT_NAMES } from '../lib/sports';

const firstDraw = () => {
  const draw = makeDraw(['Riverside', 'Harbour', 'Old Town', 'Mill Lane', 'Lakeview', 'North End', 'Hilltop', 'Station Road']);
  return setScore(setScore(draw, 0, 0, 3, 1), 0, 1, 0, 2);
};

const Home = () => {
  const { tournaments, joined, loading, error } = useTournaments();
  const navigate = useNavigate();
  const [draw, setDraw] = useState(firstDraw);
  const upcoming = tournaments.filter((t) => !isLive(t));

  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams([...new FormData(e.currentTarget)].filter(([, value]) => value));
    navigate(`/tournaments?${params}`);
  };

  return (
    <>
      <ScoreStrip tournaments={tournaments} />

      <section className="hero">
        <Photo sport="Basketball" id={HERO_PHOTO.id} width={1600} className="hero-photo" eager />
        <div className="wrap">
          <div className="hero-text">
            <h1>Find a tournament and play this weekend</h1>
            <p>Browse local events in eight sports, enter your team and follow every result.</p>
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
              <button className="btn btn-blue">Search</button>
            </form>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <h2>Choose your sport</h2>
        <ul className="sport-list">
          {SPORT_NAMES.map((s) => {
            const count = tournaments.filter((t) => t.sport === s).length;
            return (
              <li key={s}>
                <Link to={`/tournaments?sport=${encodeURIComponent(s)}`}>
                  <Photo sport={s} width={400} />
                  <b>{s}</b>
                  <span>{count} {count === 1 ? 'event' : 'events'}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Coming up</h2>
          <Link to="/tournaments">See all tournaments</Link>
        </div>
        {error && <p className="notice">{error}</p>}
        {loading && <p>Loading tournaments…</p>}
        <div className="grid">
          {upcoming.slice(0, 6).map((t) => <TournamentCard key={t.id} tournament={t} joined={Boolean(joined[t.id])} />)}
        </div>
      </section>

      <section className="try">
        <div className="wrap">
          <div className="try-head">
            <div>
              <h2>Run your own knockout</h2>
              <p>
                {champion(draw)
                  ? `${champion(draw)} win the cup. Now try it with your own teams.`
                  : 'Try it here: pick a match, enter a score, and the winner moves to the next round.'}
              </p>
            </div>
            <Link to="/organise-tournament" className="btn btn-white">Organise a tournament</Link>
          </div>
          <div className="try-board"><Bracket draw={draw} onChange={setDraw} /></div>
        </div>
      </section>
    </>
  );
};

export default Home;
