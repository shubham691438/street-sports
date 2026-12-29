import { sampleTournaments } from './sampleTournaments';

// The demo keeps everything in the visitor's browser. Build with
// REACT_APP_USE_SERVER=true to talk to the Express API instead.
export const USE_SERVER = process.env.REACT_APP_USE_SERVER === 'true';

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const CREATED = 'ss.created';
const JOINED = 'ss.joined'; // { tournamentId: { name, kit, squad } }

const mustBeOpen = (t) => {
  if (t.draw) throw new Error('The draw has been made, so entries are closed.');
};

const editCreated = (id, changes) => write(CREATED, read(CREATED, []).map((t) => (t.id === id ? { ...t, ...changes } : t)));

const demo = {
  async list() {
    const joined = read(JOINED, {});
    const created = read(CREATED, []).map((t) => ({ ...t, entries: t.guests }));
    return [...created, ...sampleTournaments()].map((t) => (joined[t.id] ? { ...t, entries: [...t.entries, joined[t.id].name] } : t));
  },
  async get(id) {
    const found = (await demo.list()).find((t) => t.id === id);
    if (!found) throw new Error('This tournament does not exist.');
    return found;
  },
  async create(t) {
    const saved = { ...t, id: `my-${Date.now().toString(36)}`, guests: [], entries: [], draw: null, desk: {}, news: [], mine: true };
    write(CREATED, [saved, ...read(CREATED, [])]);
    return saved;
  },
  async remove(id) {
    write(CREATED, read(CREATED, []).filter((t) => t.id !== id));
    const { [id]: gone, ...rest } = read(JOINED, {});
    write(JOINED, rest);
  },
  async join(id, entry) {
    const { name } = entry;
    const t = await demo.get(id);
    mustBeOpen(t);
    if (t.entries.length >= t.capacity) throw new Error('This tournament is full.');
    if (t.entries.some((e) => e.toLowerCase() === name.toLowerCase())) throw new Error('That name is already entered. Try another one.');
    write(JOINED, { ...read(JOINED, {}), [id]: entry });
  },
  async leave(id) {
    mustBeOpen(await demo.get(id));
    const { [id]: gone, ...rest } = read(JOINED, {});
    write(JOINED, rest);
  },
  async joined() {
    return read(JOINED, {});
  },
  async setGuests(id, guests) {
    editCreated(id, { guests });
  },
  async setDraw(id, draw) {
    editCreated(id, { draw });
  },
  // desk: { entryName: { paid, here } }, seen by the organiser only
  async setDesk(id, desk) {
    editCreated(id, { desk });
  },
  async setNews(id, news) {
    editCreated(id, { news });
  },
};

const request = async (path, { method = 'GET', body } = {}) => {
  const token = read('ss.user', null)?.token;
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body && JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'Something went wrong. Please try again.');
  return json;
};

const fromServer = (t) => ({
  id: t._id,
  name: t.name,
  sport: t.sport,
  city: t.district,
  state: t.state,
  venue: t.venue || '',
  start: t.schedule?.start_date,
  end: t.schedule?.end_date,
  fee: t.participation_fee,
  capacity: t.participants?.total || 0,
  entries: t.entries || [],
  guests: t.guest_entries || [],
  draw: t.draw || null,
  desk: Object.fromEntries((t.desk || []).map(({ name, paid, here }) => [name, { paid, here }])),
  news: t.news || [],
  prizes: { first: t.prize_pool?.first_place, second: t.prize_pool?.second_place, third: t.prize_pool?.third_place },
  about: t.description,
  eligibility: t.eligibility_criteria,
  rules: t.rules || [],
  organiser: {
    name: t.organizer?.name,
    contact: t.organizer?.contact_person,
    email: t.organizer?.email,
    phone: t.organizer?.phone,
  },
  mine: Boolean(t.mine),
});

const toServer = (t) => ({
  name: t.name,
  description: t.about,
  sport: t.sport,
  district: t.city,
  state: t.state,
  venue: t.venue,
  schedule: { start_date: t.start, end_date: t.end },
  organizer: { name: t.organiser.name, email: t.organiser.email, phone: t.organiser.phone, contact_person: t.organiser.contact },
  participants: { total: t.capacity },
  rules: t.rules,
  eligibility_criteria: t.eligibility,
  participation_fee: t.fee,
  prize_pool: { first_place: t.prizes.first, second_place: t.prizes.second, third_place: t.prizes.third },
});

const server = {
  list: async () => (await request('/tournaments')).map(fromServer),
  get: async (id) => fromServer(await request(`/tournaments/${id}`)),
  create: async (t) => fromServer(await request('/tournaments', { method: 'POST', body: toServer(t) })),
  remove: (id) => request(`/tournaments/${id}`, { method: 'DELETE' }),
  join: (id, entry) => request(`/tournaments/${id}/register`, { method: 'POST', body: entry }),
  leave: (id) => request(`/tournaments/${id}/register`, { method: 'DELETE' }),
  joined: async () => (read('ss.user', null) ? (await request('/tournaments/mine/entries')).entries : {}),
  setGuests: (id, guests) => request(`/tournaments/${id}`, { method: 'PATCH', body: { guest_entries: guests } }),
  setDraw: (id, draw) => request(`/tournaments/${id}`, { method: 'PATCH', body: { draw } }),
  setDesk: (id, desk) =>
    request(`/tournaments/${id}`, { method: 'PATCH', body: { desk: Object.entries(desk).map(([name, d]) => ({ name, ...d })) } }),
  setNews: (id, news) => request(`/tournaments/${id}`, { method: 'PATCH', body: { news } }),
};

export const api = USE_SERVER ? server : demo;

export const login = (email, password) => request('/user/login', { method: 'POST', body: { email, password } });
export const signup = (details) => request('/user/signup', { method: 'POST', body: details });
