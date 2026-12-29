import { useMemo, useRef } from 'react';
import { ballAt, playersAt, touches } from '../lib/replay';

const W = 1000;
const H = 640;
const ring = (cx, cy, r, from = 0, to = Math.PI * 2, n = 36) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0];
  });
const box = (x0, y0, x1, y1) => [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [x0, y0, 0]];

const LINES = [
  box(0, 0, 100, 64), [[50, 0, 0], [50, 64, 0]], ring(50, 32, 9), box(0, 14, 15, 50), box(100, 14, 85, 50), box(0, 23, 6, 41), box(100, 23, 94, 41),
  ring(11, 32, 8, -0.95, 0.95, 12), ring(89, 32, 8, Math.PI - 0.95, Math.PI + 0.95, 12),
];
const goal = (x, back) => [
  [[x, 27, 0], [x, 27, 5], [x, 37, 5], [x, 37, 0]],
  [[x, 27, 5], [back, 27, 0], [back, 37, 0], [x, 37, 5]],
];
// Three rows of seats along the far side, each higher and further back
const SEATS = [0, 1, 2].map((row) => {
  const y = -5 - row * 5;
  const z = 2 + row * 4;
  return [[-2, y, z], [102, y, z], [102, y - 5, z], [-2, y - 5, z]];
});
// Fans fill the rows, with a gap here and there
const CROWD = Array.from({ length: 180 }, (_, i) => {
  const row = i % 3;
  const seat = Math.floor(i / 3);
  return { at: [seat * 1.7 + (row % 2), -7.5 - row * 5, 3.6 + row * 4], tone: ((i * i * 31 + i * 17) >> 3) % 4, away: (i * i + row) % 7 === 0 };
}).filter((fan) => !fan.away);
const MAST = 24;
const LIGHTS = [[-6, -8], [106, -8]];

// A plain perspective camera: turn around the centre spot, tilt, then divide by distance
const camera = (yaw, tilt) => {
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const flat = tilt > 1.4;
  return ([x, y, z = 0]) => {
    const dx = x - 50;
    const dy = y - 32;
    const X = dx * cy - dy * sy;
    const Y = dx * sy + dy * cy;
    const depth = Y * ct + z * st;
    const scale = (230 / (230 - depth)) * (flat ? 8.6 : 7.2);
    return { x: W / 2 + X * scale, y: H / 2 + (flat ? 0 : 33) + (Y * st - z * ct) * scale, scale, depth };
  };
};
const path = (view, points, close) => `M${points.map((p) => { const q = view(p); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join('L')}${close ? 'Z' : ''}`;

const Scenery = ({ view, flat }) => {
  const mid = view([50, 32, 0]);
  return (
    <>
      <ellipse cx={mid.x} cy={mid.y + 14} rx="560" ry={flat ? 300 : 230} fill="url(#glow)" />
      {!flat && SEATS.map((seat, i) => <path key={i} d={path(view, seat, true)} className={`seat seat-${i}`} />)}
      {!flat && CROWD.map(({ at, tone }, i) => { const p = view(at); return <circle key={i} cx={p.x} cy={p.y} r={p.scale * 0.42} className={`fan fan-${tone}`} />; })}
      <path d={path(view, [[-4, -4], [104, -4], [104, 68], [-4, 68]], true)} className="turf-edge" />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={path(view, [[i * 10, 0], [i * 10 + 10, 0], [i * 10 + 10, 64], [i * 10, 64]], true)} className={i % 2 ? 'turf turf-b' : 'turf'} />
      ))}
      {LINES.map((line, i) => <path key={i} d={path(view, line)} className="chalk" />)}
      {[...goal(0, -4), ...goal(100, 104)].map((g, i) => <path key={i} d={path(view, g)} className="posts" />)}
      {!flat && LIGHTS.map(([x, y]) => {
        const top = view([x, y, MAST]);
        return (
          <g key={x}>
            <path d={path(view, [[x, y, 0], [x, y, MAST]])} className="mast" />
            <circle cx={top.x} cy={top.y} r="46" fill="url(#lamp)" />
            <rect className="lamp" x={top.x - 15} y={top.y - 7} width="30" height="13" rx="3" />
          </g>
        );
      })}
    </>
  );
};

const Pitch3D = ({ t, yaw = 0, tilt = 0.72, layers = {}, onTurn, label }) => {
  const drag = useRef(null);
  const view = useMemo(() => camera(yaw, tilt), [yaw, tilt]);
  const flat = tilt > 1.4;
  const scenery = useMemo(() => <Scenery view={view} flat={flat} />, [view, flat]);
  const ball = ballAt(t);
  const ballOn = view([ball.x, ball.y, 0]);
  const ballUp = view([ball.x, ball.y, ball.z]);
  const players = playersAt(t).map((p) => ({ ...p, at: view([p.x, p.y, 0]) })).sort((a, b) => a.at.depth - b.at.depth);
  const trail = layers.trail && Array.from({ length: 22 }, (_, i) => ballAt(Math.max(0, t - (21 - i) * 0.09))).map((b) => [b.x, b.y, b.z]);

  const handlers = onTurn && {
    onPointerDown: (e) => {
      drag.current = { x: e.clientX, yaw };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e) => drag.current && onTurn(Math.max(-0.45, Math.min(0.45, drag.current.yaw - (e.clientX - drag.current.x) / 420))),
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
  };

  return (
    <svg className={onTurn ? 'pitch pitch-turn' : 'pitch'} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} {...handlers}>
      <defs>
        <radialGradient id="glow"><stop offset="0" stopColor="#3f8f52" stopOpacity=".5" /><stop offset="1" stopColor="#3f8f52" stopOpacity="0" /></radialGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#f6ffd0" stopOpacity=".75" /><stop offset="1" stopColor="#f6ffd0" stopOpacity="0" /></radialGradient>
        <radialGradient id="heat"><stop offset="0" stopColor="#ffb23e" stopOpacity=".5" /><stop offset="1" stopColor="#ffb23e" stopOpacity="0" /></radialGradient>
      </defs>
      {scenery}
      {layers.heat && touches.filter((m) => m.t <= t && !m.goal).map((m) => {
        const p = view([m.x, m.y, 0]);
        return <ellipse key={m.t} cx={p.x} cy={p.y} rx={p.scale * 7} ry={p.scale * 7 * Math.sin(tilt)} fill="url(#heat)" />;
      })}
      {trail && <path d={path(view, trail)} className="trail" />}
      {players.map(({ team, player, name, at }) => {
        const s = at.scale;
        const lift = flat ? 0 : s * 2.7 * Math.cos(tilt);
        return (
          <g key={team + player} className={`man man-${team}`}>
            <ellipse cx={at.x} cy={at.y} rx={s * 1.5} ry={s * 1.5 * Math.max(0.35, Math.sin(tilt))} className="man-shadow" />
            {!flat && <path d={`M${at.x} ${at.y}V${at.y - lift}`} strokeWidth={s * 1.7} className="man-body" />}
            <circle cx={at.x} cy={at.y - lift - (flat ? 0 : s * 0.7)} r={s * (flat ? 1.7 : 1.15)} className="man-head" />
            {layers.names && <text x={at.x} y={at.y - lift - s * 2.7} textAnchor="middle">{name}</text>}
          </g>
        );
      })}
      <ellipse cx={ballOn.x} cy={ballOn.y} rx={ballOn.scale} ry={ballOn.scale * 0.6} fill="#000" opacity=".4" />
      <circle cx={ballUp.x} cy={ballUp.y} r={ballUp.scale * 0.95} className="ball" />
    </svg>
  );
};

export default Pitch3D;
