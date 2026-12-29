import { Link } from 'react-router-dom';
import { allMatches, isPlayed, winner } from '../lib/draw';
import { liveScore, useNow } from '../lib/live';

const ScoreStrip = ({ tournaments }) => {
  const matches = tournaments
    .flatMap((t) => allMatches(t.draw).map((m) => ({ ...m, t })))
    .filter((m) => !m.bye && m.a && m.b && (m.live || isPlayed(m)))
    .sort((x, y) => Number(Boolean(y.live)) - Number(Boolean(x.live)) || y.r - x.r)
    .slice(0, 8);
  const now = useNow(matches.some((m) => m.live));
  if (matches.length === 0) return null;

  return (
    <section className="strip" aria-label="Latest scores">
      <ul>
        {matches.map((m) => {
          const live = m.live && liveScore(m, now);
          const won = winner(m);
          return (
            <li key={`${m.t.id}-${m.r}-${m.i}`}>
              <Link to={`/tournaments/${m.t.id}?tab=draw`}>
                <span className="strip-top">
                  <span>{m.t.name}</span>
                  {live ? <b className="live-text">{live.clock}</b> : <span>Full time</span>}
                </span>
                <span className={won === m.a ? 'strip-row strip-won' : 'strip-row'}><span>{m.a}</span><b>{live ? live.sa : m.sa}</b></span>
                <span className={won === m.b ? 'strip-row strip-won' : 'strip-row'}><span>{m.b}</span><b>{live ? live.sb : m.sb}</b></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default ScoreStrip;
