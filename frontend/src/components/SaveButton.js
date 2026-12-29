import { useSaved } from '../lib/saved';

const SaveButton = ({ id, name, withText }) => {
  const { saved, toggle } = useSaved();
  const on = saved.includes(id);
  return (
    <button
      type="button"
      className={withText ? 'btn btn-line save-text' : 'save'}
      aria-pressed={on}
      aria-label={withText ? undefined : `Save ${name}`}
      onClick={() => toggle(id)}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 20.5 4.2 12.9a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z"
          fill={on ? '#e0173c' : 'none'}
          stroke={on ? '#e0173c' : 'currentColor'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      {withText && (on ? 'Saved' : 'Save')}
    </button>
  );
};

export default SaveButton;
