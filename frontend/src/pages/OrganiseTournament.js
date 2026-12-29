import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TournamentCard from '../components/TournamentCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { inputDate } from '../lib/format';
import { SPORT_NAMES } from '../lib/sports';

const Field = ({ label, error, hint, children }) => (
  <label className={error ? 'field field-bad' : 'field'}>
    <span>{label}</span>
    {children}
    {error ? <em>{error}</em> : hint && <small>{hint}</small>}
  </label>
);

const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 4) e.name = 'Give the tournament a name.';
  if (!f.city.trim()) e.city = 'Add the city.';
  if (!f.state.trim()) e.state = 'Add the state.';
  if (!f.venue.trim()) e.venue = 'Add the venue so players can find it.';
  if (!f.start) e.start = 'Choose a start date.';
  else if (f.start < inputDate(new Date())) e.start = 'Choose a date that is not in the past.';
  if (f.end && f.end < f.start) e.end = 'The last day must be on or after the start date.';
  if (!(Number(f.capacity) >= 2)) e.capacity = 'Allow at least 2 entries.';
  if (Number(f.fee) < 0) e.fee = 'The fee cannot be negative.';
  if (f.about.trim().length < 20) e.about = 'Tell players a little more (20 characters or more).';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Add an email address players can write to.';
  return e;
};

const OrganiseTournament = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [failed, setFailed] = useState('');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    name: '', sport: 'Badminton', city: '', state: '', venue: '', start: '', end: '', fee: '', capacity: '16',
    first: '', second: '', third: '', about: '', eligibility: '', rules: '', host: user.name || '', email: user.email || '', phone: '',
  });

  const bind = (name) => ({
    name,
    value: f[name],
    'aria-invalid': Boolean(errors[name]),
    onChange: (e) => {
      setF({ ...f, [name]: e.target.value });
      if (errors[name]) setErrors({ ...errors, [name]: undefined });
    },
  });

  const toTournament = () => ({
    name: f.name.trim(),
    sport: f.sport,
    city: f.city.trim(),
    state: f.state.trim(),
    venue: f.venue.trim(),
    start: f.start && `${f.start}T09:00:00`,
    end: (f.end || f.start) && `${f.end || f.start}T18:00:00`,
    fee: Number(f.fee) || 0,
    capacity: Number(f.capacity) || 0,
    entries: [],
    draw: null,
    prizes: { first: Number(f.first) || 0, second: Number(f.second) || 0, third: Number(f.third) || 0 },
    about: f.about.trim(),
    eligibility: f.eligibility.trim(),
    rules: f.rules.split('\n').map((r) => r.trim()).filter(Boolean),
    organiser: { name: f.host.trim() || user.name, contact: f.host.trim() || user.name, email: f.email.trim(), phone: f.phone.trim() },
  });

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(f);
    setErrors(found);
    const firstBad = Object.keys(found)[0];
    if (firstBad) {
      e.currentTarget.elements[firstBad].focus();
      return;
    }
    setBusy(true);
    try {
      const saved = await api.create(toTournament());
      navigate(`/tournaments/${saved.id}`);
    } catch (err) {
      setFailed(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="wrap page organise">
      <form onSubmit={submit} noValidate>
        <h1>Organise a tournament</h1>
        <p>Publish the event page first. Then add entries, make the draw and record scores from it.</p>

        <fieldset>
          <legend>The event</legend>
          <Field label="Tournament name" error={errors.name}><input {...bind('name')} /></Field>
          <Field label="Sport"><select {...bind('sport')}>{SPORT_NAMES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="About" error={errors.about}><textarea rows="4" {...bind('about')} /></Field>
          <Field label="Who can play (optional)"><input {...bind('eligibility')} /></Field>
          <Field label="Rules (optional)" hint="One rule per line."><textarea rows="4" {...bind('rules')} /></Field>
        </fieldset>

        <fieldset className="two">
          <legend>When and where</legend>
          <Field label="First day" error={errors.start}><input type="date" min={inputDate(new Date())} {...bind('start')} /></Field>
          <Field label="Last day (optional)" error={errors.end}><input type="date" min={f.start} {...bind('end')} /></Field>
          <Field label="Venue" error={errors.venue}><input {...bind('venue')} /></Field>
          <Field label="City" error={errors.city}><input {...bind('city')} /></Field>
          <Field label="State" error={errors.state}><input {...bind('state')} /></Field>
        </fieldset>

        <fieldset className="two">
          <legend>Entries and prizes</legend>
          <Field label="Number of entries" error={errors.capacity}><input type="number" min="2" inputMode="numeric" {...bind('capacity')} /></Field>
          <Field label="Entry fee in ₹" error={errors.fee} hint="Leave empty if it is free."><input type="number" min="0" inputMode="numeric" {...bind('fee')} /></Field>
          <Field label="First prize in ₹ (optional)"><input type="number" min="0" inputMode="numeric" {...bind('first')} /></Field>
          <Field label="Second prize in ₹ (optional)"><input type="number" min="0" inputMode="numeric" {...bind('second')} /></Field>
          <Field label="Third prize in ₹ (optional)"><input type="number" min="0" inputMode="numeric" {...bind('third')} /></Field>
        </fieldset>

        <fieldset className="two">
          <legend>Contact</legend>
          <Field label="Organiser name"><input {...bind('host')} /></Field>
          <Field label="Email" error={errors.email}><input type="email" {...bind('email')} /></Field>
        </fieldset>

        {failed && <p className="notice" role="alert">{failed}</p>}
        <button className="btn btn-blue" disabled={busy}>Publish tournament</button>
      </form>

      <aside className="preview" aria-label="Preview">
        <h2>How players will see it</h2>
        <TournamentCard tournament={toTournament()} preview />
      </aside>
    </div>
  );
};

export default OrganiseTournament;
