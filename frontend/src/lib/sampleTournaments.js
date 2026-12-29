import { makeDraw, setScore } from './draw';
import { SECOND_BADMINTON_PHOTO, isTeamSport } from './sports';

// Sample events for the demo. Dates are counted from the coming Saturday so the
// calendar never goes stale.
const saturday = (weeks, plusDays = 0) => {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7) + weeks * 7 + plusDays);
  return d.toISOString();
};

const PLAYERS = [
  'Aarav', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Ishita', 'Dev', 'Ananya', 'Farhan', 'Tara', 'Nikhil', 'Zoya', 'Arjun', 'Kavya',
  'Imran', 'Riya', 'Vikram', 'Sana', 'Aditya', 'Pooja', 'Joel', 'Nisha', 'Karan', 'Leela', 'Omar', 'Priya', 'Sahil', 'Uma',
];
const TEAMS = [
  'Riverside', 'Old Town', 'Lakeview', 'Station Road', 'Hilltop', 'North End', 'Harbour', 'Garden City', 'Mill Lane', 'Fort Side',
  'Eastgate', 'Palm Grove', 'Clock Tower', 'Market Street',
];

// Made-up entry names, so the entry list and the count always agree
const entriesFor = (sport, count) =>
  Array.from({ length: count }, (_, i) =>
    isTeamSport(sport)
      ? `${TEAMS[i % TEAMS.length]}${i >= TEAMS.length ? ' B' : ''}`
      : `${PLAYERS[i % PLAYERS.length]} ${'KSMRPB'[Math.floor(i / PLAYERS.length + i) % 6]}.`
  );

const event = (id, name, sport, city, state, venue, weeks, days, fee, capacity, registered, prizes, about, eligibility, rules, host) => ({
  id,
  name,
  sport,
  city,
  state,
  venue,
  start: saturday(weeks),
  end: saturday(weeks, days - 1),
  fee,
  capacity,
  entries: entriesFor(sport, registered),
  draw: null,
  prizes: { first: prizes[0], second: prizes[1], third: prizes[2] },
  about,
  eligibility,
  rules,
  organiser: { name: host, contact: 'Tournament desk', email: 'desk@example.com', phone: '' },
});

// Two tournaments that are being played right now: one semi-final finished, one live
const inPlay = (t, names, quarters, semi, live) => {
  const at = (days, hour) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  let draw = makeDraw(names);
  quarters.forEach(([a, b], i) => {
    draw = setScore(draw, 0, i, a, b);
  });
  draw = setScore(draw, 1, 0, ...semi);
  draw[1][1] = { ...draw[1][1], live };
  return { ...t, photo: live === 'badminton' ? SECOND_BADMINTON_PHOTO.id : undefined, start: at(-1, 9), end: at(0, 23), entries: names, draw };
};

const liveTournaments = () => [
  inPlay(
    event('riverside-cup', 'Riverside Cup', 'Football', 'Kolkata', 'West Bengal', 'Rabindra Turf', 0, 1, 1200, 8, 8,
      [25000, 12000, 0],
      'Eight teams, two days, one cup. Seven-a-side football under lights, with every match played on the main turf.',
      'Squads of up to 10 players.',
      ['Two halves of 45 minutes.', 'Rolling substitutions.', 'Extra time, then penalties, if scores are level.'],
      'Riverside Football Group'),
    ['Riverside', 'Harbour', 'Old Town', 'Mill Lane', 'Lakeview', 'North End', 'Hilltop', 'Station Road'],
    [[3, 1], [0, 2], [2, 1], [4, 3]], [2, 1], 'football'),
  inPlay(
    event('night-shuttle', 'Night Shuttle Masters', 'Badminton', 'Hyderabad', 'Telangana', 'Kukatpally Indoor Arena', 0, 1, 400, 8, 8,
      [10000, 5000, 0],
      'Evening badminton for eight invited club players. One court, a small crowd and quick matches.',
      'Club players only.',
      ['One game to 21 points.', 'Feather shuttles are provided.'],
      'Kukatpally Shuttlers'),
    ['Kavya R.', 'Farhan S.', 'Diya M.', 'Rohan P.', 'Tara B.', 'Joel K.', 'Ananya S.', 'Dev M.'],
    [[21, 14], [19, 21], [21, 17], [21, 11]], [18, 21], 'badminton'),
];

export const sampleTournaments = () => [
  ...liveTournaments(),
  event('hsr-smash-cup', 'HSR Smash Cup', 'Badminton', 'Bengaluru', 'Karnataka', 'HSR Indoor Courts', 0, 2, 300, 32, 27,
    [12000, 6000, 3000],
    'A weekend of singles badminton on four indoor courts. Group games on Saturday, knockouts on Sunday, and everyone is guaranteed at least three matches.',
    'Open to players aged 16 and over.',
    ['Best of three games to 21 points.', 'Feather shuttles are provided.', 'Report to the desk 20 minutes before your match.', 'Non-marking shoes only.'],
    'HSR Badminton Group'),
  event('midnight-hoops', 'Midnight Hoops 3x3', 'Basketball', 'Mumbai', 'Maharashtra', 'Bandra Street Court', 1, 1, 800, 16, 11,
    [20000, 10000, 5000],
    'Half-court basketball under the lights. Bring a team of three plus one substitute. Games are ten minutes or first to 21, whichever comes first.',
    'Teams of 3 or 4. All players 18 or over.',
    ['Ten-minute games or first to 21.', 'Twelve-second shot clock.', 'One entry covers the whole team.'],
    'Bandra Hoops Collective'),
  event('turf-fives', 'Marine Turf Fives', 'Football', 'Kochi', 'Kerala', 'Marine Turf', 1, 2, 1500, 12, 12,
    [30000, 15000, 7500],
    'Fast five-a-side football on artificial turf. Two groups of six teams, with the top two from each going through to the semi-finals.',
    'Squads of up to 8 players, any age over 16.',
    ['Two halves of 15 minutes.', 'Rolling substitutions.', 'No slide tackles.', 'Moulded studs or turf shoes only.'],
    'Kochi Turf Club'),
  event('gully-t10', 'Gully T10 Championship', 'Cricket', 'Jamshedpur', 'Jharkhand', 'Sakchi Ground', 2, 2, 2000, 16, 9,
    [40000, 20000, 10000],
    'Ten-over tennis-ball cricket with sixteen local sides. Straight knockouts on day one, semi-finals and final on day two.',
    'Teams of 11 with up to 4 reserves.',
    ['Ten overs a side, two overs per bowler.', 'Tennis ball, supplied by the organiser.', 'Six-over powerplay does not apply.'],
    'Sakchi Cricket Circle'),
  event('open-board', 'Open Board Rapid', 'Chess', 'Pune', 'Maharashtra', 'Deccan Community Hall', 2, 1, 0, 60, 41,
    [5000, 3000, 2000],
    'A free, friendly rapid tournament for every level. Seven rounds in one day, with a separate table for first-time players.',
    'Everyone is welcome, including beginners.',
    ['Fifteen minutes each, plus ten seconds a move.', 'Seven rounds, Swiss pairing.', 'Boards and clocks are provided.'],
    'Pune Chess Evenings'),
  event('beachline-volley', 'Beachline Volley Open', 'Volleyball', 'Chennai', 'Tamil Nadu', "Elliot's Beach", 3, 2, 1200, 14, 6,
    [18000, 9000, 4500],
    'Four-a-side beach volleyball by the water. Early starts to beat the heat, with a mid-day break on both days.',
    'Teams of 4. At least one woman on court at all times.',
    ['Best of three sets to 21.', 'Teams switch sides every 7 points.', 'Play stops between 12 and 3.'],
    'Chennai Beach Sports'),
  event('raiders-night', 'Raiders Night', 'Kabaddi', 'Hyderabad', 'Telangana', 'Kukatpally Indoor Arena', 4, 1, 1000, 10, 4,
    [25000, 12000, 6000],
    'One evening, ten teams and one mat. Loud, quick and over by midnight.',
    'Teams of 7 with up to 3 reserves, 18 or over.',
    ['Two halves of 15 minutes.', 'Thirty-second raids.', 'Kabaddi shoes or barefoot.'],
    'Kukatpally Kabaddi Club'),
  event('spin-city', 'Spin City Singles', 'Table Tennis', 'Kolkata', 'West Bengal', 'Salt Lake Sports Hall', 5, 2, 200, 48, 19,
    [8000, 4000, 2000],
    'Singles table tennis for club and casual players, with separate brackets so you play people at your level.',
    'Open to all ages. Under-14s need a parent present.',
    ['Best of five games to 11.', 'Bring your own bat.', 'Two brackets: club and casual.'],
    'Salt Lake TT Club'),
];
