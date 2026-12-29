import { champion, makeDraw, setScore, winner } from './draw';

const names = (n) => Array.from({ length: n }, (_, i) => `P${i + 1}`);

test('every size of draw includes everyone once and never pairs two byes', () => {
  for (let n = 2; n <= 40; n += 1) {
    const [first] = makeDraw(names(n));
    const entered = first.flatMap((m) => [m.a, m.b]).filter(Boolean);
    expect(entered.sort()).toEqual(names(n).sort());
    expect(first.every((m) => m.a || m.b)).toBe(true);
  }
});

test('a draw can be played through to a champion', () => {
  let draw = makeDraw(names(11));
  draw.forEach((round, r) => round.forEach((m, i) => {
    if (!draw[r][i].bye) draw = setScore(draw, r, i, 2, 1);
  }));
  expect(champion(draw)).toBeTruthy();
});

test('changing an early result clears later scores that depended on it', () => {
  let draw = makeDraw(names(4));
  draw = setScore(draw, 0, 0, 3, 0);
  draw = setScore(draw, 0, 1, 3, 0);
  draw = setScore(draw, 1, 0, 1, 0);
  const before = champion(draw);
  draw = setScore(draw, 0, 0, 0, 3);
  expect(draw[1][0].sa).toBeNull();
  expect(champion(draw)).toBeNull();
  expect(winner(draw[0][0])).not.toBe(before);
});

test('one entry is not enough', () => {
  expect(() => makeDraw(['Solo'])).toThrow('at least 2');
});
