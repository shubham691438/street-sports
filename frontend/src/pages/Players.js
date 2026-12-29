import { useState } from 'react';
import Dialog from '../components/Dialog';
import Icon from '../components/Icon';
import PlayerPost from '../components/PlayerPost';
import { useAuth } from '../context/AuthContext';
import { SAMPLE_POSTS, postStore } from '../lib/community';
import { SPORT_NAMES } from '../lib/sports';
import { toast } from '../lib/store';

const KINDS = { '': 'Everyone', players: 'Teams needing players', team: 'Players needing a team' };

const Players = () => {
  const { user } = useAuth();
  const mine = postStore.useValue();
  const [kind, setKind] = useState('');
  const [sport, setSport] = useState('');
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState('');
  const own = new Set(mine.map((p) => p.id));
  const shown = [...mine, ...SAMPLE_POSTS].filter((p) => (!kind || p.kind === kind) && (!sport || p.sport === sport));

  const save = (e) => {
    e.preventDefault();
    const p = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, v.trim()]));
    if (!p.name || !p.city || !p.when || !p.note) {
      setError('Fill in every box so people know what you need.');
      return;
    }
    postStore.set((list) => [{ ...p, id: `me-${Date.now()}` }, ...list]);
    setWriting(false);
    setError('');
    setKind('');
    setSport('');
    toast('Your post is up');
  };

  return (
    <div className="wrap page">
      <div className="title-row">
        <div><h1>Find players</h1><p className="soft">Short of a player, or looking for a team? Demo posts and requests stay in your browser.</p></div>
        <button type="button" className="btn btn-main" onClick={() => setWriting(true)}><Icon name="plus" />Write a post</button>
      </div>
      <div className="filter-row">
        <div className="segment" role="group" aria-label="Kind of post">
          {Object.entries(KINDS).map(([key, label]) => <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)}>{label}</button>)}
        </div>
        <select value={sport} onChange={(e) => setSport(e.target.value)} aria-label="Sport">
          <option value="">Any sport</option>
          {SPORT_NAMES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="posts">
        {shown.map((p) => <PlayerPost key={p.id} post={p} onRemove={own.has(p.id) ? () => postStore.set((list) => list.filter((x) => x.id !== p.id)) : undefined} />)}
      </div>
      {shown.length === 0 && <div className="blank"><h2>No posts match</h2><p>Try another sport, or write the first post.</p></div>}

      {writing && (
        <Dialog title="Write a post" onClose={() => { setWriting(false); setError(''); }}>
          <form onSubmit={save} className="stack">
            <label className="field"><span>I am looking for</span><select name="kind"><option value="team">A team to join</option><option value="players">Players for my team</option></select></label>
            <label className="field"><span>Your name or team</span><input name="name" maxLength="40" defaultValue={user?.name || ''} /></label>
            <div className="two">
              <label className="field"><span>Sport</span><select name="sport">{SPORT_NAMES.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="field"><span>Level</span><select name="level"><option>Beginner</option><option>Club</option><option>Competitive</option></select></label>
              <label className="field"><span>City</span><input name="city" maxLength="40" /></label>
              <label className="field"><span>When you play</span><input name="when" maxLength="40" /></label>
            </div>
            <label className="field"><span>What you need</span><textarea name="note" rows="3" maxLength="200" /></label>
            {error && <p className="notice" role="alert">{error}</p>}
            <button className="btn btn-main">Publish post</button>
          </form>
        </Dialog>
      )}
    </div>
  );
};

export default Players;
