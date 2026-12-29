import { useState } from 'react';
import Dialog from './Dialog';
import { liveScore, useNow } from '../lib/live';
import { champion, isPlayed, roundName, setScore, winner } from '../lib/draw';

const ScoreForm = ({ match, title, onSave, onClose }) => {
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const { a, b } = Object.fromEntries(new FormData(e.currentTarget));
    if (a === '' || b === '') setError('Enter a score for both sides.');
    else if (Number(a) === Number(b)) setError("A knockout match can't end level. Include extra time or penalties.");
    else onSave(Number(a), Number(b));
  };
  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={submit} className="score-form" noValidate>
        {[['a', match.a, match.sa], ['b', match.b, match.sb]].map(([side, name, score], i) => (
          <label key={side}>
            <span>{name}</span>
            <input name={side} type="number" min="0" max="999" inputMode="numeric" defaultValue={score ?? ''} autoFocus={i === 0} />
          </label>
        ))}
        {error && <p className="notice" role="alert">{error}</p>}
        <button className="btn btn-main">Save result</button>
        {isPlayed(match) && (
          <button type="button" className="btn btn-line" onClick={() => onSave(null, null)}>Clear result</button>
        )}
      </form>
    </Dialog>
  );
};

const Side = ({ name, score, won, lost, mine, empty }) => (
  <span className={`side${won ? ' side-won' : ''}${lost ? ' side-lost' : ''}${name ? '' : ' side-empty'}`}>
    <span className="side-name">{name || empty}{mine && <b> (you)</b>}</span>
    <span className="side-score">{score ?? ''}</span>
  </span>
);

const Match = ({ match: m, now, me, onPick, label }) => {
  const live = m.live && liveScore(m, now);
  const won = winner(m);
  const body = (
    <>
      <Side name={m.a} score={live ? live.sa : m.sa} won={won && won === m.a} lost={won && won !== m.a} mine={me && me === m.a} empty={m.bye ? 'No opponent' : 'To be decided'} />
      <Side name={m.b} score={live ? live.sb : m.sb} won={won && won === m.b} lost={won && won !== m.b} mine={me && me === m.b} empty={m.bye ? 'No opponent' : 'To be decided'} />
      {live && <span className="match-clock">Live, {live.clock}</span>}
    </>
  );
  const ready = onPick && m.a && m.b && !m.bye;
  return ready ? (
    <button type="button" className={won ? 'match match-edit' : 'match match-edit match-ready'} onClick={onPick} aria-label={`${label}: ${m.a} against ${m.b}, enter score`}>
      {body}
    </button>
  ) : (
    <div className={live ? 'match match-live' : 'match'}>{body}</div>
  );
};

// Pass `onChange` to let the visitor enter scores
const Bracket = ({ draw, me, onChange }) => {
  const [picked, setPicked] = useState(null);
  const now = useNow(draw.some((round) => round.some((m) => m.live)));
  const best = champion(draw);

  const save = (sa, sb) => {
    onChange(setScore(draw, picked.r, picked.i, sa, sb));
    setPicked(null);
  };

  return (
    <>
      <div className="bracket-scroll" tabIndex={0} role="group" aria-label="Draw">
        <div className="bracket">
          {draw.map((round, r) => (
            <section className="round" key={roundName(draw, r)}>
              <h3>{roundName(draw, r)}</h3>
              <ol>
                {round.map((m, i) => (
                  <li key={i}>
                    <Match match={m} now={now} me={me} label={roundName(draw, r)} onPick={onChange && (() => setPicked({ r, i }))} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <section className="round round-winner">
            <h3>Winner</h3>
            <p className={best ? 'cup cup-won' : 'cup'} role="status">{best || 'To be decided'}</p>
          </section>
        </div>
      </div>
      {picked && (
        <ScoreForm match={draw[picked.r][picked.i]} title={roundName(draw, picked.r)} onSave={save} onClose={() => setPicked(null)} />
      )}
    </>
  );
};

export default Bracket;
