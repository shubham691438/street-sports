// Builds a seven-a-side match from a fixed seed, so the replay is the same every
// time. The pitch is 100 long and 64 wide. Team a attacks towards x = 100.

const random = (seed) => {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const TEAMS = {
  a: { name: 'Riverside', players: ['Irfan', 'Manav', 'Joseph', 'Tenzin', 'Rahul', 'Dev', 'Arko'] },
  b: { name: 'Lakeview', players: ['Suresh', 'Nadeem', 'Vivek', 'Kiran', 'Omar', 'Pranav', 'Leon'] },
};
export const LENGTH = 90;

const GOALS = [{ t: 31, team: 'a' }, { t: 52, team: 'b' }, { t: 74, team: 'a' }];
const SHAPE = [[6, 32], [23, 14], [20, 32], [23, 50], [44, 21], [44, 43], [66, 32]];
const LINES = [[0], [1, 2, 3], [4, 5], [6, 4, 5]];
const LINE_X = [8, 27, 52, 79];
const other = (team) => (team === 'a' ? 'b' : 'a');
const flip = (team, x) => (team === 'a' ? x : 100 - x);

const build = () => {
  const rnd = random(11);
  const touches = [{ t: 0, team: 'a', player: 6, x: 50, y: 32 }];
  const events = [{ t: 0, type: 'whistle', text: 'Kick-off' }];
  let t = 0;
  let team = 'a';
  let line = 2;
  const touch = (at, side, player, x, y, extra) => touches.push({ t: at, team: side, player, x: flip(side, x), y, ...extra });

  while (t < LENGTH - 1.5) {
    const now = t;
    const goal = GOALS.find((g) => g.t > now && g.t - now < 3);
    if (goal) {
      const y = 24 + rnd() * 16;
      touch(goal.t - 1.7, goal.team, 4, 58, 18 + rnd() * 26);
      touch(goal.t - 0.7, goal.team, 6, 86, y);
      touch(goal.t, goal.team, 6, 101, 30 + rnd() * 4, { goal: true, shot: true });
      events.push({ t: goal.t, type: 'goal', team: goal.team, text: `Goal by ${TEAMS[goal.team].players[6]}` });
      team = other(goal.team);
      t = goal.t + 1.6;
      touch(t, team, 6, 50, 32);
      line = 2;
    } else {
      t += 0.6 + rnd() * 0.7;
      const options = LINES[line];
      const player = options[Math.floor(rnd() * options.length)];
      const x = LINE_X[line] + (rnd() - 0.5) * 14;
      const y = Math.min(60, Math.max(4, SHAPE[player][1] + (rnd() - 0.5) * 18));
      const roll = rnd();
      touch(t, team, player, x, y);
      if (line === 3 && roll < 0.45) {
        t += 0.6;
        touch(t, other(team), 0, 4, 28 + rnd() * 8, { save: true });
        events.push({ t, type: 'save', team: other(team), text: `${TEAMS[other(team)].players[0]} saves from ${TEAMS[team].players[player]}` });
        team = other(team);
        line = 1;
      } else if (roll < 0.22 || (line === 3 && roll < 0.8)) {
        team = other(team);
        line = Math.min(2, Math.max(1, 3 - line));
        touches[touches.length - 1].lost = true;
      } else if (roll < 0.78) line = Math.min(3, line + 1);
    }
  }
  events.push({ t: 45, type: 'whistle', text: 'Half-time' }, { t: 58, type: 'card', team: 'b', text: 'Yellow card for Nadeem' }, { t: LENGTH, type: 'whistle', text: 'Full time' });
  return { touches, events: events.sort((x, y) => x.t - y.t) };
};

export const { touches, events } = build();

const smooth = (f) => f * f * (3 - 2 * f);

const indexAt = (t) => {
  let lo = 0;
  let hi = touches.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (touches[mid].t <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
};

export const ballAt = (t) => {
  const i = indexAt(t);
  const from = touches[i];
  const to = touches[i + 1] || from;
  const f = to === from ? 0 : smooth(Math.min(1, (t - from.t) / (to.t - from.t)));
  const far = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f, z: 0.6 + Math.sin(Math.PI * f) * far * 0.1 };
};

export const playersAt = (t) => {
  const ball = ballAt(t);
  const i = indexAt(t);
  const near = touches.slice(Math.max(0, i - 2), i + 4);
  return ['a', 'b'].flatMap((team) =>
    SHAPE.map(([bx, by], player) => {
      const keeper = player === 0;
      const n = player + (team === 'b' ? 7 : 0);
      let x = flip(team, bx) + (ball.x - 50) * (keeper ? 0.05 : 0.34) + Math.sin(t * 0.9 + n * 2.1) * (keeper ? 0.6 : 2.4);
      let y = by + (ball.y - 32) * (keeper ? 0.12 : 0.26) + Math.cos(t * 0.8 + n * 1.7) * (keeper ? 0.8 : 2.4);
      near.forEach((m) => {
        if (m.team !== team || m.player !== player) return;
        const pull = smooth(Math.max(0, 1 - Math.abs(m.t - t) / 1.1));
        x += (Math.min(97, m.x) - x) * pull;
        y += (m.y - y) * pull;
      });
      return { team, player, name: TEAMS[team].players[player], x: Math.min(98, Math.max(2, x)), y: Math.min(62, Math.max(2, y)) };
    })
  );
};

export const statsAt = (t) => {
  const count = () => ({ goals: 0, shots: 0, saves: 0, passes: 0, tackles: 0, held: 0 });
  const out = { a: count(), b: count() };
  touches.forEach((m, i) => {
    if (m.t > t) return;
    const next = touches[i + 1];
    const side = out[m.team];
    side.held += Math.min(t, next ? next.t : LENGTH) - m.t;
    if (m.goal) side.goals += 1;
    if (m.shot) side.shots += 1;
    if (m.save) {
      side.saves += 1;
      out[other(m.team)].shots += 1;
    }
    if (m.lost) out[other(m.team)].tackles += 1;
    else if (!m.shot && next && next.t <= t && next.team === m.team) side.passes += 1;
  });
  const total = out.a.held + out.b.held || 1;
  out.a.possession = Math.round((out.a.held / total) * 100);
  out.b.possession = 100 - out.a.possession;
  return out;
};

// How far up the pitch each side was, in three-minute blocks: above 0 is team a
export const momentum = Array.from({ length: LENGTH / 3 }, (_, i) => {
  const block = touches.filter((m) => m.t >= i * 3 && m.t < i * 3 + 3);
  const sum = block.reduce((s, m) => s + (m.team === 'a' ? m.x : m.x - 100) * (m.goal ? 2.4 : 1), 0);
  return Math.max(-1, Math.min(1, sum / 260));
});
