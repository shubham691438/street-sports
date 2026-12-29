import Icon from './Icon';
import { askedStore } from '../lib/community';
import { toast } from '../lib/store';

const PlayerPost = ({ post: p, onRemove }) => {
  const asked = askedStore.useValue().includes(p.id);
  const ask = () => {
    askedStore.set((list) => (asked ? list.filter((i) => i !== p.id) : [...list, p.id]));
    toast(asked ? 'Request withdrawn' : `Request saved for ${p.name}`);
  };
  return (
    <article className="panel post">
      <div className="post-top">
        <span className="avatar avatar-soft">{p.name[0].toUpperCase()}</span>
        <div><h3>{p.name}</h3><p className="soft">{p.kind === 'team' ? 'Looking for a team' : 'Needs players'}</p></div>
      </div>
      <p>{p.note}</p>
      <ul className="facts-row">
        <li><Icon name="ball" size={18} />{p.sport}</li>
        <li><Icon name="pin" size={18} />{p.city}</li>
        <li><Icon name="calendar" size={18} />{p.when}</li>
        <li><Icon name="star" size={18} />{p.level}</li>
      </ul>
      {onRemove ? <button type="button" className="btn btn-line" onClick={onRemove}>Remove my post</button> : (
        <button type="button" className={asked ? 'btn btn-line' : 'btn btn-main'} aria-pressed={asked} onClick={ask}>{asked ? 'Withdraw request' : p.kind === 'team' ? 'Invite to play' : 'Ask to join'}</button>
      )}
    </article>
  );
};

export default PlayerPost;
