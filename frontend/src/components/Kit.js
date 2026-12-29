export const KIT_COLOURS = {
  '#c9f53a': 'Lime', '#ff6b57': 'Coral', '#5aa9ff': 'Sky', '#f7c844': 'Gold', '#b58cff': 'Violet', '#f4f6f2': 'White', '#1f8f5f': 'Green', '#20262b': 'Black',
};
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

export const Kit = ({ colour = '#c9f53a', name = '', size = 160 }) => {
  const dark = ['#20262b', '#1f8f5f'].includes(colour);
  return (
    <svg className="kit" viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`${KIT_COLOURS[colour] || ''} shirt`}>
      <path d="M42 12 14 26 4 54l18 7 6-11v58h64V50l6 11 18-7-10-28-28-14c-4 9-32 9-36 0z" fill={colour} stroke="rgba(255,255,255,.22)" strokeWidth="1.5" />
      <path d="M42 12c4 9 32 9 36 0l6 3c-6 15-42 15-48 0z" fill="rgba(0,0,0,.28)" />
      <path d="M28 50v58h11V44zM92 50v58H81V44z" fill="rgba(0,0,0,.1)" />
      <text x="60" y="76" textAnchor="middle" fontSize="28" fontWeight="800" fill={dark ? '#fff' : '#10160f'}>{initials(name)}</text>
    </svg>
  );
};

export const KitPicker = ({ value, onChange }) => (
  <div className="swatches" role="group" aria-label="Shirt colour">
    {Object.entries(KIT_COLOURS).map(([colour, label]) => (
      <button key={colour} type="button" style={{ background: colour }} aria-label={label} aria-pressed={value === colour} onClick={() => onChange(colour)} />
    ))}
  </div>
);
