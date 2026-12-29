// A knockout draw is a list of rounds, and each round is a list of matches:
//   { a, b, sa, sb, bye }
// `a` and `b` are entry names (null until known), `sa` and `sb` their scores.

export const isPlayed = (m) => Number.isInteger(m.sa) && Number.isInteger(m.sb) && !m.live;

export const winner = (m) => {
  if (m.bye) return m.a || m.b;
  if (!isPlayed(m)) return null;
  return m.sa > m.sb ? m.a : m.b;
};

const emptyMatch = () => ({ a: null, b: null, sa: null, sb: null });

// Move winners forward. If a result changes, later results that involved a
// different player no longer count, so their scores are cleared.
const advance = (rounds) => {
  for (let r = 1; r < rounds.length; r += 1) {
    rounds[r] = rounds[r].map((m, i) => {
      const a = winner(rounds[r - 1][i * 2]);
      const b = winner(rounds[r - 1][i * 2 + 1]);
      return a === m.a && b === m.b ? m : { ...emptyMatch(), a, b };
    });
  }
  return rounds;
};

// 1 plays last, 2 plays second last and so on, so byes never meet each other
const seedOrder = (size) => {
  let order = [1];
  while (order.length < size) {
    const next = order.length * 2 + 1;
    order = order.flatMap((seed) => [seed, next - seed]);
  }
  return order;
};

export const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export const makeDraw = (names) => {
  if (names.length < 2) throw new Error('Add at least 2 entries to make a draw.');
  let size = 2;
  while (size < names.length) size *= 2;

  const order = seedOrder(size).map((seed) => names[seed - 1] ?? null);
  const first = [];
  for (let i = 0; i < size; i += 2) {
    const match = { ...emptyMatch(), a: order[i], b: order[i + 1] };
    first.push(match.a && match.b ? match : { ...match, bye: true });
  }
  const rounds = [first];
  while (rounds[rounds.length - 1].length > 1) {
    rounds.push(Array.from({ length: rounds[rounds.length - 1].length / 2 }, emptyMatch));
  }
  return advance(rounds);
};

export const setScore = (rounds, r, i, sa, sb) => {
  const next = rounds.map((round) => [...round]);
  next[r][i] = { ...next[r][i], sa, sb };
  return advance(next);
};

export const champion = (rounds) => (rounds ? winner(rounds[rounds.length - 1][0]) : null);

export const roundName = (rounds, r) => {
  const matches = rounds[r].length;
  if (matches === 1) return 'Final';
  if (matches === 2) return 'Semi-finals';
  if (matches === 4) return 'Quarter-finals';
  return `Round of ${matches * 2}`;
};

export const allMatches = (rounds) =>
  (rounds || []).flatMap((round, r) => round.map((m, i) => ({ ...m, r, i, round: roundName(rounds, r) })));
