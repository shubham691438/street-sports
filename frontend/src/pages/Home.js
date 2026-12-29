import { lazy, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Bracket from '../components/Bracket';
import DateStrip, { onDay } from '../components/DateStrip';
import EntryPass from '../components/EntryPass';
import Icon from '../components/Icon';
import { Kit, KitPicker } from '../components/Kit';
import { Desk } from '../components/ManageTab';
import { ReplayPreview } from '../components/MatchReplay';
import Photo from '../components/Photo';
import PlayerPost from '../components/PlayerPost';
import { Form } from '../components/RankTable';
import ScoreStrip from '../components/ScoreStrip';
import TournamentCard from '../components/TournamentCard';
import WhenVisible from '../components/WhenVisible';
import { useTournaments } from '../hooks/useTournaments';
import { USE_SERVER } from '../lib/api';
import { SAMPLE_POSTS, rankingFor } from '../lib/community';
import { champion, makeDraw, setScore } from '../lib/draw';
import { isLive } from '../lib/format';
import { HERO_PHOTO, SPORT_NAMES } from '../lib/sports';

const MapView = lazy(() => import('../components/MapView'));
const DESK_TEAMS = ['Riverside', 'Harbour', 'Old Town', 'Mill Lane', 'Hilltop'];
const QUESTIONS = [
  ['Do I need an account to look around?', 'No. You can browse, search and follow scores freely. You only sign in to register or organise.'],
  ['How do I pay the entry fee?', 'You pay the organiser at the venue. The site shows the fee and splits it between your squad, but never takes money.'],
  ['Can I cancel after registering?', 'Yes, until the organiser makes the draw. After that, contact the organiser directly.'],
  ['What happens if the number of teams is odd?', 'The draw gives some teams a free pass to the second round, so any number from two upwards works.'],
  ['Can I change a score I entered by mistake?', 'Yes. Pick the match again and enter the right score. Later results that depended on it are cleared.'],
];

const firstDraw = () => {
  const draw = makeDraw(['Riverside', 'Harbour', 'Old Town', 'Mill Lane', 'Lakeview', 'North End', 'Hilltop', 'Station Road']);
  return setScore(setScore(draw, 0, 0, 3, 1), 0, 1, 0, 2);
};

const Head = ({ title, text, to, link }) => (
  <div className="section-head"><div><h2>{title}</h2>{text && <p>{text}</p>}</div>{to && <Link className="btn btn-line" to={to}>{link}</Link>}</div>
);

const Home = () => {
  const { tournaments, joined, loading, error } = useTournaments();
  const navigate = useNavigate();
  const [draw, setDraw] = useState(firstDraw);
  const [day, setDay] = useState('');
  const [kit, setKit] = useState('#c9f53a');
  const [team, setTeam] = useState('Bengal Tigers');
  const [desk, setDesk] = useState({ Riverside: { paid: true, here: true }, Harbour: { paid: true } });
  const upcoming = tournaments.filter((t) => !isLive(t));
  const listed = day ? tournaments.filter((t) => onDay(t, day)) : upcoming.slice(0, 6);
  const sample = upcoming[0];

  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams([...new FormData(e.currentTarget)].filter(([, value]) => value));
    navigate(`/tournaments?${params}`);
  };

  return (
    <>
      <ScoreStrip tournaments={tournaments} />

      <section className="hero wrap">
        <div className="hero-text">
          <h1>Your next match is closer than you think</h1>
          <p>Find local tournaments in eight sports, enter your team in a minute and relive every goal in 3D.</p>
          <form className="search" onSubmit={search} role="search">
            <label><span>Sport</span><select name="sport" defaultValue=""><option value="">Any sport</option>{SPORT_NAMES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label><span>City or event</span><input name="q" placeholder="Bengaluru" autoComplete="off" /></label>
            <button className="btn btn-main"><Icon name="search" />Search</button>
          </form>
        </div>
        {USE_SERVER ? <Photo sport="Basketball" id={HERO_PHOTO.id} width={900} className="hero-photo" eager /> : (
          <div className="hero-replay"><ReplayPreview /><Link to="/replay">Open the full match replay</Link></div>
        )}
      </section>

      <section className="wrap section">
        <Head title="Choose your sport" />
        <ul className="sport-list">
          {SPORT_NAMES.map((s) => {
            const count = tournaments.filter((t) => t.sport === s).length;
            return <li key={s}><Link to={`/tournaments?sport=${encodeURIComponent(s)}`}><Photo sport={s} width={400}><span className="sport-name"><b>{s}</b>{count} {count === 1 ? 'event' : 'events'}</span></Photo></Link></li>;
          })}
        </ul>
      </section>

      <section className="wrap section">
        <Head title="Pick a day to play" to="/tournaments" link="See all tournaments" />
        <DateStrip tournaments={tournaments} value={day} onChange={setDay} days={28} />
        {error && <p className="notice">{error}</p>}
        {loading && <p>Loading tournaments…</p>}
        {!loading && listed.length === 0 && <p className="blank">Nothing on that day. Days with a dot have an event.</p>}
        <div className="grid">{listed.map((t) => <TournamentCard key={t.id} tournament={t} joined={Boolean(joined[t.id])} />)}</div>
      </section>

      <section className="wrap section">
        <Head title="From sofa to kick-off" text="Registering takes three short steps. Try the first one here." />
        <div className="bento">
          <div className="panel bento-kit">
            <div><h3>Name your team</h3><p>Choose a name and a shirt colour. It shows on your entry pass.</p>
              <label className="field"><span>Team name</span><input value={team} maxLength="24" onChange={(e) => setTeam(e.target.value)} /></label>
              <KitPicker value={kit} onChange={setKit} />
            </div>
            <Kit colour={kit} name={team} size={230} />
          </div>
          <div className="panel"><h3>Build your squad</h3><p>Add players and split the fee fairly.</p>
            <ul className="share">{['You', 'Aarav', 'Meera', 'Dev'].map((n) => <li key={n}><span className="avatar avatar-soft">{n[0]}</span>{n}<b>₹200</b></li>)}<li>Together<b>₹800</b></li></ul>
          </div>
          <div className="panel bento-pass"><h3>Turn up with your pass</h3><p>The code opens your event page.</p>
            {sample && <EntryPass t={sample} entry={{ name: team || 'Your team', kit, squad: ['', '', '', ''] }} />}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <Head title="See what's near you" text="Prices sit on the map. Pick one for details." to="/map" link="Open the full map" />
        <WhenVisible className="map-hold">{!loading && <MapView tournaments={tournaments} />}</WhenVisible>
      </section>

      <section className="wrap section">
        <Head title="Run your own knockout" text={champion(draw) ? `${champion(draw)} win the cup. Now try it with your own teams.` : 'Pick a match and enter a score. The winner moves to the next round.'} to="/organise-tournament" link="Organise a tournament" />
        <div className="panel"><Bracket draw={draw} onChange={setDraw} /></div>
      </section>

      <section className="wrap section">
        <div className="twin">
          <div>
            <h2>Keep match day calm</h2>
            <p>The entry desk shows who has paid and who has arrived, so nobody is chasing a spreadsheet at 8 am. Press the buttons to try it.</p>
            <ul className="ticks">
              {['Mark payments and check-ins', 'Post updates to every player', 'Add teams that sign up by phone', 'Make a fair draw in one press'].map((x) => <li key={x}><Icon name="check" />{x}</li>)}
            </ul>
          </div>
          <div className="panel"><Desk entries={DESK_TEAMS} desk={desk} fee={800} onChange={setDesk} /></div>
        </div>
      </section>

      {!USE_SERVER && (
        <section className="wrap section">
          <div className="twin twin-even">
            <div>
              <Head title="Football rankings" to="/rankings" link="All rankings" />
              <ol className="panel mini-ranks">
                {rankingFor('Football').slice(0, 5).map((r) => <li key={r.name}><strong>{r.rank}</strong><b>{r.name}</b><Form results={r.form} /><span>{r.points} points</span></li>)}
              </ol>
            </div>
            <div>
              <Head title="Short of a player?" to="/players" link="Find players" />
              <PlayerPost post={SAMPLE_POSTS[0]} />
            </div>
          </div>
        </section>
      )}

      <section className="wrap section faq">
        <h2>Good to know</h2>
        <div>{QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}<Icon name="plus" /></summary><p>{a}</p></details>)}</div>
      </section>

      <section className="wrap section">
        <Photo sport="Basketball" id={HERO_PHOTO.id} width={1300} className="closing">
          <div><h2>Someone is short of a player right now</h2><p><Link className="btn btn-main" to="/tournaments?open=1">Find a tournament</Link><Link className="btn btn-glass" to="/organise-tournament">Organise one</Link></p></div>
        </Photo>
      </section>
    </>
  );
};

export default Home;
