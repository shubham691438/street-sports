import { inputDate } from '../lib/format';

const DAY = 86400000;
export const onDay = (t, key) => inputDate(t.start) <= key && inputDate(t.end || t.start) >= key;

// Two weeks of dates; days with an event have a dot
const DateStrip = ({ tournaments, value, onChange, days = 14 }) => {
  const today = new Date().setHours(12, 0, 0, 0);
  return (
    <div className="dates" role="group" aria-label="Choose a day">
      {Array.from({ length: days }, (_, i) => {
        const date = new Date(today + i * DAY);
        const key = inputDate(date);
        const count = tournaments.filter((t) => onDay(t, key)).length;
        return (
          <button key={key} type="button" aria-pressed={value === key} className={count ? 'has' : ''} onClick={() => onChange(value === key ? '' : key)} aria-label={`${date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}, ${count} ${count === 1 ? 'event' : 'events'}`}>
            <span>{i === 0 ? 'Today' : date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
            <strong>{date.getDate()}</strong>
            <i />
          </button>
        );
      })}
    </div>
  );
};

export default DateStrip;
