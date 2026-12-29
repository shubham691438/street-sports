import { Link } from 'react-router-dom';
import MatchReplay from '../components/MatchReplay';

const Replay = () => (
  <div className="wrap page">
    <div className="title-row">
      <div>
        <h1>Match replay</h1>
        <p className="soft">Riverside Cup semi-final, a made-up match for this demo.</p>
      </div>
      <Link className="btn btn-line" to="/tournaments/riverside-cup?tab=draw">See the full draw</Link>
    </div>
    <MatchReplay />
  </div>
);

export default Replay;
