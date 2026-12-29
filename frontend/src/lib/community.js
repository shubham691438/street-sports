import { createStore } from './store';
import { isTeamSport, SPORT_NAMES } from './sports';

// Sample rankings: wins and losses come from a fixed pattern per sport, and
// points, form and win rate are all worked out from those results.
const CLUBS = ['Riverside', 'Harbour', 'Old Town', 'Lakeview', 'Hilltop', 'North End', 'Station Road', 'Mill Lane'];
const PEOPLE = ['Kavya R.', 'Farhan S.', 'Diya M.', 'Rohan P.', 'Tara B.', 'Joel K.', 'Ananya S.', 'Dev M.'];

export const rankingFor = (sport) => {
  const seed = SPORT_NAMES.indexOf(sport) + 1;
  const names = isTeamSport(sport) ? CLUBS : PEOPLE;
  const rows = names.map((name, i) => {
    const played = 12 + ((i * 5 + seed * 3) % 7);
    const strength = 0.82 - ((i * 3 + seed * 5) % 8) * 0.08;
    const results = Array.from({ length: played }, (_, g) => ((g * 37 + i * 53 + seed * 29) % 100) / 100 < strength);
    const won = results.filter(Boolean).length;
    const line = results.reduce((all, win) => [...all, (all[all.length - 1] || 0) + (win ? 3 : 0)], []);
    return { name, played, won, lost: played - won, points: won * 3, before: line[line.length - 4], form: results.slice(-5), line };
  });
  const byBefore = [...rows].sort((x, y) => y.before - x.before).map((r) => r.name);
  return rows
    .sort((x, y) => y.points - x.points || y.won / y.played - x.won / x.played)
    .map((r, i) => ({ ...r, rank: i + 1, moved: byBefore.indexOf(r.name) - i }));
};

const post = (id, name, kind, sport, city, level, when, note) => ({ id, name, kind, sport, city, level, when, note });

export const SAMPLE_POSTS = [
  post('p1', 'Mill Lane FC', 'players', 'Football', 'Kolkata', 'Club', 'Sunday mornings', 'We lost our keeper to a new job. Two spots open, gloves provided.'),
  post('p2', 'Zoya', 'team', 'Badminton', 'Bengaluru', 'Beginner', 'Weekday evenings', 'Six months in and looking for a doubles partner who is patient with my backhand.'),
  post('p3', 'Bandra Ballers', 'players', 'Basketball', 'Mumbai', 'Competitive', 'Saturday nights', 'Need one tall forward for the Midnight Hoops 3x3.'),
  post('p4', 'Karthik', 'team', 'Cricket', 'Chennai', 'Club', 'Weekends', 'Left-arm spinner who can bat at seven. Own kit, own bike.'),
  post('p5', 'Deccan Knights', 'players', 'Chess', 'Pune', 'Beginner', 'Thursday evenings', 'Friendly club building a team of four for the rapid league.'),
  post('p6', 'Meera', 'team', 'Volleyball', 'Chennai', 'Club', 'Early mornings', 'Setter, played for my college. Happy to travel for beach games.'),
  post('p7', 'Kukatpally Raiders', 'players', 'Kabaddi', 'Hyderabad', 'Competitive', 'Three evenings a week', 'Two raiders wanted before Raiders Night.'),
  post('p8', 'Sahil', 'team', 'Table Tennis', 'Kolkata', 'Beginner', 'Any evening', 'Looking for regular games near Salt Lake.'),
];

export const postStore = createStore('ss.posts', []);
export const askedStore = createStore('ss.asked', []);

export const CITY_POINTS = {
  Ahmedabad: [23.03, 72.58], Bengaluru: [12.91, 77.64], Bhopal: [23.26, 77.41], Bhubaneswar: [20.3, 85.82], Chandigarh: [30.73, 76.78],
  Chennai: [13.0, 80.27], Delhi: [28.61, 77.21], Goa: [15.49, 73.83], Guwahati: [26.14, 91.74], Hyderabad: [17.49, 78.41],
  Indore: [22.72, 75.86], Jaipur: [26.91, 75.79], Jamshedpur: [22.8, 86.2], Kochi: [9.97, 76.28], Kolkata: [22.57, 88.4],
  Lucknow: [26.85, 80.95], Mumbai: [19.06, 72.83], Nagpur: [21.15, 79.09], Patna: [25.59, 85.14], Pune: [18.52, 73.85],
  Ranchi: [23.34, 85.31], Surat: [21.17, 72.83],
};
export const pointFor = (city) => CITY_POINTS[Object.keys(CITY_POINTS).find((c) => c.toLowerCase() === String(city).trim().toLowerCase())];
