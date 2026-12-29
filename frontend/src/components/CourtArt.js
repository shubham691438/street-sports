import { surfaceFor } from '../lib/sports';

// Playing-surface markings, drawn on a 320 x 180 canvas.
const LINES = {
  Badminton: (
    <>
      <rect x="40" y="25" width="240" height="130" />
      <path d="M40 37h240M40 143h240M55 25v130M265 25v130M122 25v130M198 25v130M40 90h82M198 90h82" />
      <path d="M160 14v152" strokeDasharray="4 4" />
    </>
  ),
  Basketball: (
    <>
      <rect x="25" y="18" width="270" height="144" />
      <path d="M160 18v144M25 63h58v54H25M295 63h-58v54h58M25 32h28a62 62 0 0 1 0 116H25M295 32h-28a62 62 0 0 0 0 116h28" />
      <circle cx="160" cy="90" r="20" />
      <circle cx="83" cy="90" r="20" />
      <circle cx="237" cy="90" r="20" />
    </>
  ),
  Football: (
    <>
      <rect x="25" y="16" width="270" height="148" />
      <path d="M160 16v148M25 48h44v84H25M295 48h-44v84h44M25 70h16v40H25M295 70h-16v40h16" />
      <circle cx="160" cy="90" r="28" />
      <circle cx="160" cy="90" r="2" fill="#fff" />
      <path d="M69 76a18 18 0 0 1 0 28M251 76a18 18 0 0 0 0 28" />
    </>
  ),
  Cricket: (
    <>
      <ellipse cx="160" cy="90" rx="138" ry="76" />
      <ellipse cx="160" cy="90" rx="82" ry="46" strokeDasharray="5 5" />
      <rect x="112" y="77" width="96" height="26" fill="#d9c08c" stroke="none" />
      <path d="M124 74v32M196 74v32M118 84v12M202 84v12" />
    </>
  ),
  Volleyball: (
    <>
      <rect x="40" y="28" width="240" height="124" />
      <path d="M120 28v124M200 28v124" />
      <path d="M160 14v152" strokeWidth="3" />
    </>
  ),
  Kabaddi: (
    <>
      <rect x="35" y="25" width="250" height="130" />
      <path d="M160 25v130M112 25v130M208 25v130M90 25v130M230 25v130M35 42h250M35 138h250" />
    </>
  ),
  'Table Tennis': (
    <>
      <rect x="55" y="35" width="210" height="110" />
      <path d="M55 90h210" strokeWidth="1" />
      <path d="M160 24v132" strokeWidth="3" />
    </>
  ),
  Chess: (
    <g stroke="none" fill="#fff" opacity="0.75">
      {Array.from({ length: 32 }, (_, i) => {
        const row = Math.floor(i / 4);
        return <rect key={i} x={88 + (i % 4) * 36 + (row % 2) * 18} y={18 + row * 18} width="18" height="18" />;
      })}
    </g>
  ),
};

const CourtArt = ({ sport, className = '', children }) => (
  <div className={`court ${className}`} style={{ '--surface': surfaceFor(sport) }}>
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#fff" strokeWidth="2" opacity="0.85">
        {LINES[sport] || <path d="M25 18h270v144H25zM160 18v144" />}
      </g>
    </svg>
    {children}
  </div>
);

export default CourtArt;
