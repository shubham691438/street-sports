import { Link } from 'react-router-dom';
import CourtArt from './CourtArt';
import { day, money, month, spotsLeft } from '../lib/format';

export const Spots = ({ tournament }) => {
  const left = spotsLeft(tournament);
  if (left === 0) return <span className="spots spots-full">Full</span>;
  return <span className={left <= 5 ? 'spots spots-few' : 'spots'}>{left === 1 ? '1 spot left' : `${left} spots left`}</span>;
};

const TournamentCard = ({ tournament: t, joined, preview }) => {
  const body = (
    <>
      <CourtArt sport={t.sport}>
        <div className="date-tab">
          <strong>{t.start ? day(t.start) : '--'}</strong>
          <span>{t.start ? month(t.start) : 'Date'}</span>
        </div>
        {joined && <span className="joined-tag">You're in</span>}
      </CourtArt>
      <div className="card-body">
        <p className="card-sport">{t.sport}</p>
        <h3>{t.name || 'Your tournament name'}</h3>
        <p className="card-place">{[t.venue, t.city].filter(Boolean).join(', ') || 'Venue and city'}</p>
        <div className="card-foot">
          <span className="fee">{money(t.fee)}</span>
          <Spots tournament={t} />
        </div>
      </div>
    </>
  );
  return preview ? (
    <div className="card">{body}</div>
  ) : (
    <Link className="card" to={`/tournaments/${t.id}`}>
      {body}
    </Link>
  );
};

export default TournamentCard;
