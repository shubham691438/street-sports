import { useState } from 'react';
import Icon from './Icon';
import { api } from '../lib/api';
import { money } from '../lib/format';
import { toast } from '../lib/store';

// The numbers and list are also shown on the home page with sample entries
export const Desk = ({ entries, desk, fee, onChange }) => {
  const [q, setQ] = useState('');
  const paid = entries.filter((e) => desk[e]?.paid).length;
  const here = entries.filter((e) => desk[e]?.here).length;
  const flip = (name, key) => onChange({ ...desk, [name]: { ...desk[name], [key]: !desk[name]?.[key] } });
  const shown = entries.filter((e) => e.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="desk">
      <dl className="tiles">
        <div><dt>Entries</dt><dd>{entries.length}</dd></div>
        <div><dt>Checked in</dt><dd>{here}<small> of {entries.length}</small></dd></div>
        <div><dt>Collected</dt><dd>{fee > 0 ? `₹${(paid * fee).toLocaleString('en-IN')}` : 'Free'}</dd></div>
        <div><dt>Still to pay</dt><dd>{fee > 0 ? `₹${((entries.length - paid) * fee).toLocaleString('en-IN')}` : 'None'}</dd></div>
      </dl>
      {entries.length > 6 && <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find an entry" aria-label="Find an entry" />}
      <ul className="desk-list">
        {shown.map((name) => (
          <li key={name}>
            <span className="avatar avatar-soft">{name[0]}</span>
            <b>{name}</b>
            {fee > 0 && <button type="button" className="chip" aria-pressed={Boolean(desk[name]?.paid)} onClick={() => flip(name, 'paid')}><Icon name="wallet" size={18} />Paid</button>}
            <button type="button" className="chip" aria-pressed={Boolean(desk[name]?.here)} onClick={() => flip(name, 'here')}><Icon name="check" size={18} />Checked in</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const ManageTab = ({ t, reload }) => {
  const [error, setError] = useState('');
  const run = async (action, done) => {
    setError('');
    try {
      await action();
      await reload();
      if (done) toast(done);
    } catch (err) {
      setError(err.message);
    }
  };
  const post = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const text = new FormData(form).get('text').trim();
    if (!text) return setError('Write the update first.');
    return run(async () => {
      await api.setNews(t.id, [{ at: new Date().toISOString(), text }, ...t.news]);
      form.reset();
    }, 'Update posted');
  };

  return (
    <>
      <h2>Entry desk</h2>
      {t.entries.length === 0 ? <p>No entries yet. Share the page, or add teams yourself under Draw and results.</p> : (
        <Desk entries={t.entries} desk={t.desk || {}} fee={Number(t.fee) || 0} onChange={(desk) => run(() => api.setDesk(t.id, desk))} />
      )}
      <h2>Post an update</h2>
      <form onSubmit={post}>
        <label className="field"><span>Message</span><textarea name="text" rows="3" maxLength="400" /><small>Everyone sees this on the event page. {money(t.fee) === 'Free' ? '' : 'Payment notes above stay private.'}</small></label>
        <button className="btn btn-main">Post update</button>
      </form>
      {error && <p className="notice" role="alert">{error}</p>}
    </>
  );
};

export default ManageTab;
