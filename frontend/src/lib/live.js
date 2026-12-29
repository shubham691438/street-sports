import { useEffect, useState } from 'react';

// The demo's live matches follow the clock, so scores change while you watch.
const GOALS = { a: [11, 47, 83], b: [29, 66] };
const RALLIES = 'abaabbabaababbaabababbaaabbabaabbabaaa';

export const liveScore = (match, now) => {
  if (match.live === 'football') {
    const minute = (Math.floor(now / 12000) % 90) + 1;
    const goals = (side) => GOALS[side].filter((at) => at <= minute).length;
    return { sa: goals('a'), sb: goals('b'), clock: `${minute}'` };
  }
  const rally = Math.floor(now / 7000) % (RALLIES.length + 1);
  const points = (side) => [...RALLIES.slice(0, rally)].filter((p) => p === side).length;
  return { sa: points('a'), sb: points('b'), clock: 'Game 1' };
};

export const useNow = (active = true) => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);
  return now;
};
