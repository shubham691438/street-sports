import { useState } from 'react';
import Dialog from './Dialog';
import Icon from './Icon';
import { Kit, KitPicker } from './Kit';
import { dateRange, money } from '../lib/format';
import { isTeamSport } from '../lib/sports';

export const SQUAD_SIZES = { Basketball: [3, 4], Cricket: [11, 15], Football: [5, 10], Kabaddi: [7, 10], Volleyball: [4, 6] };

const RegisterSteps = ({ t, user, onJoin, onClose }) => {
  const team = isTeamSport(t.sport);
  const [least, most] = SQUAD_SIZES[t.sport] || [1, 1];
  const steps = team ? ['Your team', 'Your squad', 'Check and confirm'] : ['Your details', 'Check and confirm'];
  const [step, setStep] = useState(0);
  const [name, setName] = useState(team ? '' : user.name);
  const [kit, setKit] = useState('#c9f53a');
  const [squad, setSquad] = useState(() => [user.name, ...Array(least - 1).fill('')]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const last = step === steps.length - 1;
  const taken = t.entries.some((e) => e.toLowerCase() === name.trim().toLowerCase());
  const share = Math.ceil((Number(t.fee) || 0) / squad.length);

  const next = async (e) => {
    e.preventDefault();
    setError('');
    if (step === 0) {
      if (!name.trim()) return setError(team ? 'Enter your team name.' : 'Enter your name.');
      if (taken) return setError('That name is already entered. Try another one.');
    }
    if (!last) return setStep(step + 1);
    setBusy(true);
    try {
      await onJoin({ name: name.trim(), kit, squad: team ? squad.map((p, i) => p.trim() || `Player ${i + 1}`) : [] });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
    return undefined;
  };

  return (
    <Dialog title={`Register for ${t.name}`} onClose={onClose}>
      <form onSubmit={next} className="steps">
        <ol className="step-bar">
          {steps.map((s, i) => <li key={s} aria-current={i === step ? 'step' : undefined} className={i <= step ? 'on' : ''}>{s}</li>)}
        </ol>

        {step === 0 && (
          <div className="step-kit">
            <Kit colour={kit} name={name} size={170} />
            <div>
              <label className="field">
                <span>{team ? 'Team name' : 'Player name'}</span>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength="40" autoFocus autoComplete="off" />
              </label>
              <p className="field-label">Shirt colour</p>
              <KitPicker value={kit} onChange={setKit} />
            </div>
          </div>
        )}

        {team && step === 1 && (
          <>
            <div className="counter">
              <button type="button" className="round-btn" disabled={squad.length <= least} onClick={() => setSquad(squad.slice(0, -1))} aria-label="Remove a player"><Icon name="minus" /></button>
              <p role="status"><strong>{squad.length}</strong> players</p>
              <button type="button" className="round-btn" disabled={squad.length >= most} onClick={() => setSquad([...squad, ''])} aria-label="Add a player"><Icon name="plus" /></button>
            </div>
            <ul className="squad">
              {squad.map((p, i) => (
                <li key={i}>
                  <span>{i + 1}</span>
                  <input value={p} maxLength="40" placeholder={i === 0 ? 'Captain' : `Player ${i + 1}`} aria-label={i === 0 ? 'Captain' : `Player ${i + 1}`} onChange={(e) => setSquad(squad.map((s, k) => (k === i ? e.target.value : s)))} />
                </li>
              ))}
            </ul>
            <p className="soft">You can leave names empty and tell the organiser on the day.</p>
          </>
        )}

        {last && (
          <div className="review">
            <div className="review-top"><Kit colour={kit} name={name} size={84} /><div><h3>{name}</h3><p>{dateRange(t.start, t.end)}<br />{t.venue}, {t.city}</p></div></div>
            <dl>
              {team && <div><dt>Squad</dt><dd>{squad.length} players</dd></div>}
              <div><dt>Entry fee</dt><dd>{money(t.fee)}</dd></div>
              {team && Number(t.fee) > 0 && <div className="review-share"><dt>Split between you</dt><dd>{money(share)} each</dd></div>}
            </dl>
            <p className="soft">{Number(t.fee) > 0 ? 'Pay the organiser at the venue. Nothing is charged now.' : 'This tournament is free to enter.'}</p>
          </div>
        )}

        {error && <p className="notice" role="alert">{error}</p>}
        <div className="step-foot">
          {step > 0 && <button type="button" className="btn btn-line" onClick={() => setStep(step - 1)}>Back</button>}
          <button className="btn btn-main" disabled={busy}>{last ? 'Confirm registration' : 'Next'}</button>
        </div>
      </form>
    </Dialog>
  );
};

export default RegisterSteps;
