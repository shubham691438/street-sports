import { Link } from 'react-router-dom';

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
    <p>Publish an event page with dates, rules, fees and prizes, and see how many people have entered.</p>
    <h2>Who made it</h2>
    <p>Built by Shubham Kumar Singh and Kishan Kumar with React, Node.js, Express and MongoDB.</p>
    <Link to="/tournaments" className="btn btn-ink">See tournaments</Link>
  </div>
);

export default AboutUs;
