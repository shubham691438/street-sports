import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Pitch3D from './Pitch3D';
import { LENGTH, TEAMS, events, momentum, statsAt } from '../lib/replay';

const EVENT_ICONS = { goal: 'ball', save: 'glove', card: 'card', whistle: 'whistle' };
const STATS = [['possession', 'Possession', '%'], ['shots', 'Shots'], ['saves', 'Saves'], ['passes', 'Passes'], ['tackles', 'Tackles won']];
const FLAT = Math.PI / 2;

const usePlayback = (from, loop) => {
  const box = useRef(null);
  const [t, setT] = useState(from);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);

  // Start once it is on screen, unless the visitor prefers less motion
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let started = false;
    const watch = new IntersectionObserver(([entry]) => {
      setSeen(entry.isIntersecting);
      if (entry.isIntersecting && !started) {
        started = true;
        setPlaying(true);
      }
    }, { threshold: 0.25 });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const running = playing && (seen || !('IntersectionObserver' in window));
  useEffect(() => {
    if (!running) return undefined;
    let frame;
    let last = performance.now();
    const tick = (now) => {
      const step = Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      setT((v) => (v + step < LENGTH ? v + step : loop ? 0 : LENGTH));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, speed, loop]);

  const toggle = useCallback(() => {
    if (!playing && t >= LENGTH) setT(0);
    setPlaying(!playing);
  }, [playing, t]);

  return { box, t, setT, speed, setSpeed, playing: playing && t < LENGTH, toggle };
};

const Scoreboard = ({ t, stats }) => {
  const goal = events.find((e) => e.type === 'goal' && t >= e.t && t - e.t < 3);
  return (
    <div className="board">
      <span className="board-team"><i className="dot dot-a" />{TEAMS.a.name}</span>
      <strong>{stats.a.goals}<span> : </span>{stats.b.goals}</strong>
      <span className="board-team">{TEAMS.b.name}<i className="dot dot-b" /></span>
      <span className="board-clock">{goal ? goal.text : `${Math.floor(t)}'`}</span>
    </div>
  );
};

const Controls = ({ play, children }) => (
  <div className="controls">
    <button type="button" className="round-btn round-main" onClick={play.toggle} aria-label={play.playing ? 'Pause' : 'Play'}>
      <Icon name={play.playing ? 'pause' : 'play'} fill={play.playing ? 'none' : 'currentColor'} />
    </button>
    <div className="scrub">
      <div className="momentum" aria-hidden="true">
        {momentum.map((m, i) => (
          <span key={i} className={i * 3 <= play.t ? 'past' : ''}>
            <i className={m >= 0 ? 'up' : 'down'} style={{ height: `${Math.max(5, Math.abs(m) * 50)}%` }} />
          </span>
        ))}
      </div>
      <input type="range" min="0" max={LENGTH} step="0.1" value={play.t} onChange={(e) => play.setT(Number(e.target.value))} aria-label="Match time" aria-valuetext={`${Math.floor(play.t)} minutes`} />
      <div className="marks">
        {events.filter((e) => e.type === 'goal' || e.type === 'card').map((e) => (
          <button key={e.t} type="button" className={`mark mark-${e.type} mark-${e.team}`} style={{ left: `${(e.t / LENGTH) * 100}%` }} onClick={() => play.setT(Math.max(0, e.t - 2))} aria-label={`Go to ${e.text}, ${e.t} minutes`} title={`${e.t}' ${e.text}`}>
            <Icon name={EVENT_ICONS[e.type]} size={14} />
          </button>
        ))}
      </div>
    </div>
    {children}
  </div>
);

// Small version for the home page
export const ReplayPreview = () => {
  const play = usePlayback(27, true);
  const [yaw, setYaw] = useState(-0.28);
  return (
    <div className="replay-card" ref={play.box}>
      <Scoreboard t={play.t} stats={statsAt(play.t)} />
      <Pitch3D t={play.t} yaw={yaw} tilt={0.68} layers={{ trail: true }} onTurn={setYaw} label="Match replay in 3D" />
      <Controls play={play} />
    </div>
  );
};

const LAYERS = [['names', 'Names'], ['trail', 'Ball trail'], ['heat', 'Heat map']];

const MatchReplay = () => {
  const play = usePlayback(27);
  const [yaw, setYaw] = useState(-0.25);
  const [flat, setFlat] = useState(false);
  const [layers, setLayers] = useState(() => ({ names: window.innerWidth > 640, trail: true, heat: false }));
  const stats = statsAt(play.t);

  return (
    <div className="replay" ref={play.box}>
      <section className="replay-stage panel" aria-label="Replay">
        <Scoreboard t={play.t} stats={stats} />
        <div className="stage-tools">
          <div className="segment" role="group" aria-label="View">
            <button type="button" aria-pressed={!flat} onClick={() => setFlat(false)}>3D</button>
            <button type="button" aria-pressed={flat} onClick={() => setFlat(true)}>2D</button>
          </div>
          {LAYERS.map(([key, label]) => (
            <button key={key} type="button" className="chip" aria-pressed={layers[key]} onClick={() => setLayers({ ...layers, [key]: !layers[key] })}>{label}</button>
          ))}
        </div>
        <Pitch3D t={play.t} yaw={flat ? 0 : yaw} tilt={flat ? FLAT : 0.76} layers={layers} onTurn={flat ? undefined : setYaw} label="Match replay" />
        <Controls play={play}>
          <div className="segment" role="group" aria-label="Speed">
            {[0.5, 1, 3].map((s) => <button key={s} type="button" aria-pressed={play.speed === s} onClick={() => play.setSpeed(s)}>{s}×</button>)}
          </div>
        </Controls>
        <p className="stage-hint">{flat ? 'Seen from above.' : 'Drag the pitch to turn it.'} Bars show which side was on top.</p>
      </section>

      <section className="panel">
        <h2>Match stats</h2>
        <div className="stat-head"><span><i className="dot dot-a" />{TEAMS.a.name}</span><span>{TEAMS.b.name}<i className="dot dot-b" /></span></div>
        <dl className="stats">
          {STATS.map(([key, label, unit = '']) => {
            const sum = stats.a[key] + stats.b[key];
            return (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{stats.a[key]}{unit}</dd>
                <dd>{stats.b[key]}{unit}</dd>
                <span className="split" aria-hidden="true"><i style={{ width: `${sum ? (stats.a[key] / sum) * 100 : 50}%` }} /></span>
              </div>
            );
          })}
        </dl>
      </section>

      <section className="panel feed">
        <h2>Key moments</h2>
        <ol>
          {events.map((e) => (
            <li key={`${e.t}${e.type}`} className={e.t <= play.t ? 'done' : ''}>
              <button type="button" onClick={() => play.setT(Math.max(0, e.t - (e.type === 'goal' ? 2 : 0.8)))}>
                <span className="feed-time">{Math.floor(e.t)}'</span>
                <span className={`feed-icon feed-${e.type}`}><Icon name={EVENT_ICONS[e.type]} size={17} /></span>
                <span>{e.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

export default MatchReplay;
