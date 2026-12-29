import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Dialog from './Dialog';
import Icon from './Icon';
import { useTournaments } from '../hooks/useTournaments';
import { shortDates } from '../lib/format';

const Palette = ({ pages, onClose }) => {
  const { tournaments } = useTournaments();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const text = q.trim().toLowerCase();
  const found = [
    ...tournaments
      .filter((t) => [t.name, t.city, t.sport, t.venue].join(' ').toLowerCase().includes(text))
      .slice(0, 6)
      .map((t) => ({ to: `/tournaments/${t.id}`, label: t.name, note: `${t.sport}, ${t.city}, ${shortDates(t.start, t.end)}`, icon: 'trophy' })),
    ...pages.filter((p) => p.label.toLowerCase().includes(text)),
  ];

  const go = (item) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };
  const keys = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setAt((v) => (v + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % (found.length || 1));
    }
    if (e.key === 'Enter') go(found[at]);
  };

  return (
    <Dialog title="Search" onClose={onClose}>
      <input className="palette-input" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={keys} placeholder="Tournament, city or sport" aria-label="Search" autoFocus />
      <ul className="palette">
        {found.map((item, i) => (
          <li key={item.to}>
            <button type="button" className={i === at ? 'on' : ''} onMouseEnter={() => setAt(i)} onClick={() => go(item)}>
              <Icon name={item.icon} /><span>{item.label}{item.note && <small>{item.note}</small>}</span>
            </button>
          </li>
        ))}
        {found.length === 0 && <li className="soft">Nothing found. Try a city or a sport.</li>}
      </ul>
    </Dialog>
  );
};

export const useSearchKey = (open) => {
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
};

export default Palette;
