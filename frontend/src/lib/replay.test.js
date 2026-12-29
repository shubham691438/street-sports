import { LENGTH, ballAt, events, playersAt, statsAt, touches } from './replay';

test('touches are in time order and stay on the pitch', () => {
  touches.forEach((m, i) => {
    if (i) expect(m.t).toBeGreaterThan(touches[i - 1].t);
    expect(m.x).toBeGreaterThanOrEqual(-1);
    expect(m.x).toBeLessThanOrEqual(101);
  });
});

test('the score follows the goals and ends 2-1, like the draw says', () => {
  expect(statsAt(30).a.goals).toBe(0);
  expect(statsAt(32).a.goals).toBe(1);
  const end = statsAt(LENGTH);
  expect([end.a.goals, end.b.goals]).toEqual([2, 1]);
  expect(end.a.possession + end.b.possession).toBe(100);
  expect(events.filter((e) => e.type === 'goal')).toHaveLength(3);
});

test('players and ball have a position at every moment', () => {
  for (let t = 0; t <= LENGTH; t += 0.5) {
    expect(Number.isFinite(ballAt(t).x)).toBe(true);
    expect(playersAt(t).every((p) => p.x >= 2 && p.x <= 98 && p.y >= 2 && p.y <= 62)).toBe(true);
  }
});
