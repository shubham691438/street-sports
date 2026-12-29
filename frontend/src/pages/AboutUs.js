import { Link } from 'react-router-dom';
import { HERO_PHOTO, SECOND_BADMINTON_PHOTO, SPORTS } from '../lib/sports';

const photographers = [...new Set([HERO_PHOTO.by, SECOND_BADMINTON_PHOTO.by, ...Object.values(SPORTS).map((s) => s.by)])];

const AboutUs = () => (
  <div className="wrap page prose">
    <h1>About Street Sports</h1>
    <p className="lead">
      Local tournaments are often shared in group chats and on posters, so it's easy to miss one two streets away.
      Street Sports puts them in one place.
    </p>
    <h2>For players</h2>
    <p>Search by sport or city, see how many spots are left, and register in a minute.</p>
    <h2>For organisers</h2>
    <p>Publish an event page with dates, rules, fees and prizes, then make the draw and record scores as matches finish.</p>
    <h2>Who made it</h2>
    <p>Built by Shubham Kumar Singh and Kishan Kumar with React, Node.js, Express and MongoDB.</p>
    <p>
      Photos from Unsplash by{' '}
      {photographers.map((by, i) => (
        <span key={by}>{i > 0 && ', '}<a href={`https://unsplash.com/@${by}`}>{by}</a></span>
      ))}.
    </p>
    <Link to="/tournaments" className="btn btn-main">See tournaments</Link>
  </div>
);

export default AboutUs;
