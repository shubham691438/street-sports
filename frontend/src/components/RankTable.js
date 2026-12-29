const Spark = ({ line }) => {
  const top = line[line.length - 1] || 1;
  const points = line.map((v, i) => `${((i / (line.length - 1)) * 96 + 2).toFixed(1)},${(26 - (v / top) * 22).toFixed(1)}`).join(' ');
  return <svg className="spark" viewBox="0 0 100 28" aria-hidden="true"><polyline points={points} /></svg>;
};

const Moved = ({ by }) => {
  if (by === 0) return <span className="moved">Same</span>;
  return <span className={by > 0 ? 'moved moved-up' : 'moved moved-down'}>{by > 0 ? `Up ${by}` : `Down ${-by}`}</span>;
};

export const Form = ({ results }) => (
  <span className="form" role="img" aria-label={results.map((r) => (r ? 'won' : 'lost')).join(', ')}>
    {results.map((r, i) => <i key={i} className={r ? 'win' : ''}>{r ? 'W' : 'L'}</i>)}
  </span>
);

export const Podium = ({ rows }) => (
  <ol className="podium">
    {rows.slice(0, 3).map((r) => (
      <li key={r.name} className={`place-${r.rank}`}>
        <span className="avatar avatar-soft">{r.name[0]}</span>
        <b>{r.name}</b>
        <span>{r.points} points</span>
        <strong>{r.rank}</strong>
      </li>
    ))}
  </ol>
);

const RankTable = ({ rows }) => (
  <div className="table-scroll">
    <table className="ranks">
      <thead><tr><th>Rank</th><th>Name</th><th>Change</th><th>Played</th><th>Won</th><th>Win rate</th><th>Last five</th><th>Season</th><th>Points</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name}>
            <td><b>{r.rank}</b></td><td><b>{r.name}</b></td><td><Moved by={r.moved} /></td><td>{r.played}</td><td>{r.won}</td>
            <td>{Math.round((r.won / r.played) * 100)}%</td><td><Form results={r.form} /></td><td><Spark line={r.line} /></td><td><b>{r.points}</b></td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default RankTable;
