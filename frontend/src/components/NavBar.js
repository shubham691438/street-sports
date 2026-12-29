import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/icons/streetSportsLogo.png';

const NavBar = () => {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="nav">
      <div className="wrap nav-row">
        <Link to="/" className="brand">
          <img src={logo} alt="Street Sports" />
        </Link>
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="menu" className={open ? 'menu menu-open' : 'menu'}>
          <NavLink to="/tournaments">Tournaments</NavLink>
          <NavLink to="/organise-tournament">Organise</NavLink>
          <NavLink to="/about-us">About</NavLink>
          {user ? (
            <>
              <NavLink to="/profile">My tournaments</NavLink>
              <button type="button" className="link-btn" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-blue btn-small">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
