import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import DrawTab from '../components/DrawTab';
import EntryPanel from '../components/EntryPanel';
import ManageTab from '../components/ManageTab';
import Photo from '../components/Photo';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { dateRange, isLive, longDate } from '../lib/format';

const Overview = ({ t }) => (
  <>
    {t.news?.length > 0 && (
      <section className="news">
        <h2>Updates</h2>
        {t.news.map((n) => <p key={n.at}><b>{longDate(n.at)}</b><br />{n.text}</p>)}
      </section>
    )}
    <dl className="facts">
      <div><dt>When</dt><dd>{dateRange(t.start, t.end)}</dd></div>
      <div><dt>Where</dt><dd>{[t.venue, t.city, t.state].filter(Boolean).join(', ')}</dd></div>
      <div><dt>Who can play</dt><dd>{t.eligibility || 'Open to everyone'}</dd></div>
    </dl>
    <h2>About the tournament</h2>
    <p>{t.about}</p>
    {t.rules.length > 0 && (
      <>
        <h2>Rules</h2>
        <ul className="rules">{t.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </>
    )}
    <h2>Organiser</h2>
    <p>
      {t.organiser.name}
      {t.organiser.email && <><br /><a href={`mailto:${t.organiser.email}`}>{t.organiser.email}</a></>}
    </p>
  </>
);

const Entries = ({ t, entry }) =>
  t.entries.length === 0 ? (
    <div className="blank">
      <h2>No entries yet</h2>
      <p>The first one could be yours.</p>
    </div>
  ) : (
    <ol className="entries">
      {t.entries.map((name) => <li key={name} className={name === entry ? 'entries-me' : undefined}>{name}{name === entry && ' (you)'}</li>)}
    </ol>
  );

const TournamentDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [t, setT] = useState(null);
  const [entry, setEntry] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [found, joined] = await Promise.all([api.get(id), user ? api.joined() : {}]);
    setT(found);
    setEntry(joined[id] || null);
  }, [id, user]);

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [load]);

  if (error) {
    return (
      <div className="wrap page blank">
        <h1>Tournament not found</h1>
        <p>It may have finished or been removed.</p>
        <Link className="btn btn-main" to="/tournaments">See all tournaments</Link>
      </div>
    );
  }
  if (!t) return <p className="wrap page">Loading tournament…</p>;

  const tabs = { overview: 'Overview', draw: 'Draw and results', entries: `Entries (${t.entries.length})`, ...(t.mine && { manage: 'Entry desk' }) };
  const tab = tabs[params.get('tab')] ? params.get('tab') : 'overview';

  return (
    <article>
      <Photo sport={t.sport} id={t.photo} width={1600} className="banner" eager>
        <div className="wrap banner-text">
          {isLive(t) && <span className="tag tag-live">Live</span>}
          <h1>{t.name}</h1>
          <p>{t.sport} in {t.city}</p>
        </div>
      </Photo>

      <nav className="tabs" aria-label="Tournament sections">
        <div className="wrap">
          {Object.entries(tabs).map(([key, label]) => (
            <button key={key} type="button" aria-current={tab === key ? 'page' : undefined} onClick={() => setParams(key === 'overview' ? {} : { tab: key }, { replace: true })}>
              {label}
            </button>
          ))}
        </div>
      </nav>

      <div className={`wrap detail detail-${tab}`}>
        <div className="detail-main">
          {tab === 'overview' && <Overview t={t} />}
          {tab === 'draw' && <DrawTab t={t} entry={entry?.name} reload={load} />}
          {tab === 'manage' && <ManageTab t={t} reload={load} />}
          {tab === 'entries' && <Entries t={t} entry={entry?.name} />}
        </div>
        <EntryPanel t={t} user={user} entry={entry} reload={load} />
      </div>
    </article>
  );
};

export default TournamentDetail;
