import { Link } from 'react-router-dom';
import { USE_SERVER } from '../lib/api';

const Footer = () => (
  <footer className="footer">
    <div className="wrap footer-row">
      <p>
        {USE_SERVER
          ? 'Street Sports helps players and organisers find each other.'
          : 'This is a working demo. The events are samples, and anything you add stays in your browser.'}
      </p>
      <nav aria-label="Footer">
        <Link to="/tournaments">Tournaments</Link>
        <Link to="/organise-tournament">Organise</Link>
        <Link to="/about-us">About</Link>
      </nav>
    </div>
  </footer>
);

export default Footer;
