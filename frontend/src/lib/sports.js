// One entry per sport. `color` is the playing surface used behind the court lines.
export const SPORTS = {
  Badminton: { color: '#17694f' },
  Basketball: { color: '#b4532a' },
  Chess: { color: '#3a3d4d' },
  Cricket: { color: '#3b7a3f' },
  Football: { color: '#24733c' },
  Kabaddi: { color: '#a23b36' },
  'Table Tennis': { color: '#1c4c86' },
  Volleyball: { color: '#2a63a8' },
};

export const SPORT_NAMES = Object.keys(SPORTS);

export const surfaceFor = (sport) => SPORTS[sport]?.color || '#2c4a52';
