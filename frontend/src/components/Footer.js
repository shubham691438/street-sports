import { Link } from 'react-router-dom';
import { USE_SERVER } from '../lib/api';
import logo from '../assets/icons/streetSportsLogo.png';

const Footer = () => (
  <footer className="footer">
    <div className="wrap footer-row">
      <div>
        <img src={logo} alt="Street Sports" />
        <p>
          {USE_SERVER
            ? 'Street Sports helps players and organisers find each other.'
            : 'This is a working demo. Events and scores are samples, and anything you add stays in your browser.'}
        </p>
      </div>
      <nav aria-label="For players">
        <h2>Play</h2>
        <Link to="/tournaments">All tournaments</Link>
        <Link to="/tournaments?open=1">Open for entries</Link>
        <Link to="/tournaments?fee=free">Free to enter</Link>
        <Link to="/map">Map</Link>
      </nav>
      {!USE_SERVER && (
        <nav aria-label="Community">
          <h2>Follow</h2>
          <Link to="/replay">Match replay</Link>
          <Link to="/rankings">Rankings</Link>
          <Link to="/players">Find players</Link>
        </nav>
      )}
      <nav aria-label="For organisers">
        <h2>Organise</h2>
        <Link to="/organise-tournament">Create a tournament</Link>
        <Link to="/profile">My dashboard</Link>
        <Link to="/about-us">About</Link>
      </nav>
    </div>
  </footer>
);

export default Footer;
