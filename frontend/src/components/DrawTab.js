import { useState } from 'react';
import Bracket from './Bracket';
import { api } from '../lib/api';
import { champion, makeDraw, shuffle } from '../lib/draw';
import { spotsLeft } from '../lib/format';

const SAMPLE = ['Riverside', 'Old Town', 'Lakeview', 'Station Road', 'Hilltop', 'North End', 'Harbour', 'Garden City'];

const Setup = ({ t, reload }) => {
  const [error, setError] = useState('');
  const run = async (action) => {
    setError('');
    try {
      await action();
      await reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const add = (names) => {
    const known = new Set(t.entries.map((e) => e.toLowerCase()));
    const fresh = names.map((n) => n.trim()).filter((n) => n && !known.has(n.toLowerCase()) && known.add(n.toLowerCase()));
    if (fresh.length === 0) throw new Error('Type at least one new name.');
    if (fresh.length > spotsLeft(t)) throw new Error(`Only ${spotsLeft(t)} spots are left.`);
    return api.setGuests(t.id, [...t.guests, ...fresh]);
  };

  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    run(async () => {
      await add(new FormData(form).get('names').split('\n'));
      form.reset();
    });
  };

  return (
    <div className="setup">
      <h2>Set up the draw</h2>
      <p>{t.entries.length} {t.entries.length === 1 ? 'entry' : 'entries'} so far. Making the draw shuffles them and closes registration.</p>
      <form onSubmit={submit}>
        <label className="field">
          <span>Add entries yourself</span>
          <textarea name="names" rows="4" />
          <small>One team or player per line.</small>
        </label>
        <div className="setup-row">
          <button className="btn btn-line">Add entries</button>
          {t.entries.length === 0 && (
            <button type="button" className="btn btn-line" onClick={() => run(() => add(SAMPLE.slice(0, t.capacity)))}>Fill with sample teams</button>
          )}
          <button type="button" className="btn btn-blue" disabled={t.entries.length < 2} onClick={() => run(() => api.setDraw(t.id, makeDraw(shuffle(t.entries))))}>
            Make the draw
          </button>
        </div>
        {error && <p className="notice" role="alert">{error}</p>}
      </form>
    </div>
  );
};

const DrawTab = ({ t, entry, reload }) => {
  const [error, setError] = useState('');

  if (!t.draw) {
    return t.mine ? <Setup t={t} reload={reload} /> : (
      <div className="blank">
        <h2>The draw isn't out yet</h2>
        <p>The organiser makes it once entries close. Matches and results will show here.</p>
      </div>
    );
  }

  const save = async (draw) => {
    setError('');
    try {
      await api.setDraw(t.id, draw);
      await reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const restart = () => {
    if (window.confirm('Delete this draw and all its results? Entries will open again.')) save(null);
  };

  return (
    <>
      {t.mine && !champion(t.draw) && <p>Pick a match to enter its score. The winner moves to the next round.</p>}
      {error && <p className="notice" role="alert">{error}</p>}
      <Bracket draw={t.draw} me={entry} onChange={t.mine ? save : undefined} />
      {t.mine && <button type="button" className="link-btn danger" onClick={restart}>Delete the draw</button>}
    </>
  );
};

export default DrawTab;
