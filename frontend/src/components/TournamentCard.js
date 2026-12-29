import { Link } from 'react-router-dom';
import Photo from './Photo';
import SaveButton from './SaveButton';
import { isLive, money, prizeTotal, shortDates, spotsLeft } from '../lib/format';

export const Spots = ({ tournament: t }) => {
  if (isLive(t)) return <span className="spots spots-live">Being played now</span>;
  if (t.draw) return <span className="spots spots-full">Entries closed</span>;
  const left = spotsLeft(t);
  if (left === 0) return <span className="spots spots-full">Full</span>;
  return <span className={left <= 5 ? 'spots spots-few' : 'spots'}>{left === 1 ? '1 spot left' : `${left} spots left`}</span>;
};

const TournamentCard = ({ tournament: t, joined, preview }) => {
  const name = t.name || 'Your tournament name';
  const prize = prizeTotal(t);
  return (
    <article className="card">
      <Photo sport={t.sport} id={t.photo}>
        {isLive(t) && <span className="tag tag-live">Live</span>}
        {joined && <span className="tag">You're in</span>}
      </Photo>
      {!preview && <SaveButton id={t.id} name={name} />}
      <div className="card-body">
        <p className="card-date">{t.start ? shortDates(t.start, t.end) : 'Date'}</p>
        <h3>{preview ? name : <Link to={`/tournaments/${t.id}`}>{name}</Link>}</h3>
        <p>{[t.venue, t.city].filter(Boolean).join(', ') || 'Venue and city'}</p>
        <p className="card-prize">{prize > 0 ? `${t.sport}, ${money(prize)} in prizes` : t.sport}</p>
        <div className="card-foot">
          <span className="fee">{money(t.fee)}</span>
          <Spots tournament={t} />
        </div>
      </div>
    </article>
  );
};

export default TournamentCard;
