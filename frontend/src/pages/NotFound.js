import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="wrap page blank">
    <h1>Out of bounds</h1>
    <p>There's no page at this address.</p>
    <Link className="btn btn-main" to="/tournaments">See all tournaments</Link>
  </div>
);

export default NotFound;
