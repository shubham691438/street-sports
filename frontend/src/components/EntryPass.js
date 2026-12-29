import qrcode from 'qrcode-generator';
import { Kit } from './Kit';
import { shortDates } from '../lib/format';

const QR = ({ text }) => {
  const code = qrcode(0, 'M');
  code.addData(text);
  code.make();
  const n = code.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) if (code.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return (
    <svg className="qr" viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label="QR code that opens this tournament" shapeRendering="crispEdges">
      <path d={d} />
    </svg>
  );
};

const EntryPass = ({ t, entry, url = `${window.location.origin}/tournaments/${t.id}` }) => (
  <div className="pass">
    <div className="pass-top">
      <Kit colour={entry.kit} name={entry.name} size={64} />
      <div>
        <p>You're registered</p>
        <p className="pass-name">{entry.name}</p>
      </div>
    </div>
    <div className="pass-bottom">
      <dl>
        <div><dt>Date</dt><dd>{shortDates(t.start, t.end)}</dd></div>
        <div><dt>Venue</dt><dd>{t.venue}</dd></div>
        {entry.squad?.length > 0 && <div><dt>Squad</dt><dd>{entry.squad.length} {entry.squad.length === 1 ? 'player' : 'players'}</dd></div>}
      </dl>
      <QR text={url} />
    </div>
  </div>
);

export default EntryPass;
