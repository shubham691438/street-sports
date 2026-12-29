import { useSaved } from '../lib/saved';
import { toast } from '../lib/store';

const SaveButton = ({ id, name, withText }) => {
  const { saved, toggle } = useSaved();
  const on = saved.includes(id);
  return (
    <button
      type="button"
      className={withText ? 'btn btn-line save-text' : 'save'}
      aria-pressed={on}
      aria-label={withText ? undefined : `Save ${name}`}
      onClick={() => {
        toggle(id);
        toast(on ? `Removed ${name}` : `Saved ${name}`);
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 20.5 4.2 12.9a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z"
          fill={on ? '#ff6b57' : 'none'}
          stroke={on ? '#ff6b57' : 'currentColor'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      {withText && (on ? 'Saved' : 'Save')}
    </button>
  );
};

export default SaveButton;
