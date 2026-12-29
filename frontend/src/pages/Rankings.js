import { useSearchParams } from 'react-router-dom';
import RankTable, { Podium } from '../components/RankTable';
import { rankingFor } from '../lib/community';
import { SPORT_NAMES, isTeamSport } from '../lib/sports';

const Rankings = () => {
  const [params, setParams] = useSearchParams();
  const sport = SPORT_NAMES.includes(params.get('sport')) ? params.get('sport') : 'Football';
  const rows = rankingFor(sport);
  return (
    <div className="wrap page">
      <h1>Rankings</h1>
      <p className="soft">Three points for a win. These are sample results.</p>
      <div className="chips" role="group" aria-label="Sport">
        {SPORT_NAMES.map((s) => <button key={s} type="button" aria-pressed={s === sport} onClick={() => setParams({ sport: s }, { replace: true })}>{s}</button>)}
      </div>
      <Podium rows={rows} />
      <section className="panel">
        <h2>{sport} {isTeamSport(sport) ? 'teams' : 'players'}</h2>
        <RankTable rows={rows} />
      </section>
    </div>
  );
};

export default Rankings;
