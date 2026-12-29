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
const ENTRIES = 'ss.entries';

const demo = {
  async list() {
    const entries = read(ENTRIES, []);
    return [...read(CREATED, []), ...sampleTournaments()].map((t) => ({
      ...t,
      registered: t.registered + (entries.includes(t.id) ? 1 : 0),
    }));
  },
  async get(id) {
    const found = (await demo.list()).find((t) => t.id === id);
    if (!found) throw new Error('This tournament does not exist.');
    return found;
  },
  async create(t) {
    const saved = { ...t, id: `my-${Date.now().toString(36)}`, registered: 0, mine: true };
    write(CREATED, [saved, ...read(CREATED, [])]);
    return saved;
  },
  async remove(id) {
    write(CREATED, read(CREATED, []).filter((t) => t.id !== id));
    write(ENTRIES, read(ENTRIES, []).filter((e) => e !== id));
  },
  async join(id) {
    const t = await demo.get(id);
    if (t.registered >= t.capacity) throw new Error('This tournament is full.');
    write(ENTRIES, [...new Set([...read(ENTRIES, []), id])]);
  },
  async leave(id) {
    write(ENTRIES, read(ENTRIES, []).filter((e) => e !== id));
  },
  async entries() {
    return read(ENTRIES, []);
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
  registered: t.participants?.registered_count || 0,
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
  join: (id) => request(`/tournaments/${id}/register`, { method: 'POST' }),
  leave: (id) => request(`/tournaments/${id}/register`, { method: 'DELETE' }),
  entries: async () => (read('ss.user', null) ? (await request('/tournaments/mine/entries')).ids : []),
};

export const api = USE_SERVER ? server : demo;

export const login = (email, password) => request('/user/login', { method: 'POST', body: { email, password } });
export const signup = (details) => request('/user/signup', { method: 'POST', body: details });
