import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon';
import Palette, { useSearchKey } from './SearchPalette';
import { useAuth } from '../context/AuthContext';
import { USE_SERVER } from '../lib/api';
import { useTheme } from '../lib/store';
import logo from '../assets/icons/streetSportsLogo.png';

// The replay, rankings and player board run on sample data, so the full app leaves them out
const PAGES = [
  { to: '/tournaments', label: 'Tournaments', short: 'Events', icon: 'trophy' },
  { to: '/map', label: 'Map', icon: 'map' },
  !USE_SERVER && { to: '/replay', label: 'Match replay', short: 'Replay', icon: 'play' },
  !USE_SERVER && { to: '/rankings', label: 'Rankings', icon: 'chart' },
  !USE_SERVER && { to: '/players', label: 'Find players', icon: 'people' },
].filter(Boolean);
const MORE = [{ to: '/organise-tournament', label: 'Organise a tournament', icon: 'plus' }, { to: '/profile', label: 'My dashboard', icon: 'person' }, { to: '/about-us', label: 'About', icon: 'star' }];
const TABS = [{ to: '/', label: 'Home', icon: 'home' }, PAGES[0], PAGES[1], PAGES[2], { to: '/profile', label: 'You', icon: 'person' }].filter(Boolean);

const NavBar = () => {
  const { user, signOut } = useAuth();
  const [theme, flipTheme] = useTheme();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const { pathname } = useLocation();
  useSearchKey(useCallback(() => setSearching(true), []));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <>
      <header className="nav">
        <div className="wrap nav-row">
          <Link to="/" className="brand"><img src={logo} alt="Street Sports" /></Link>
          <nav id="menu" className={open ? 'menu menu-open' : 'menu'} aria-label="Main">
            {PAGES.map((p) => <NavLink key={p.to} to={p.to}>{p.label}</NavLink>)}
            <NavLink to="/organise-tournament" className="menu-extra">Organise a tournament</NavLink>
            {user && <button type="button" className="link-btn menu-extra" onClick={signOut}>Sign out</button>}
          </nav>
          <div className="nav-tools">
            <button type="button" className="round-btn" onClick={() => setSearching(true)} aria-label="Search" title="Search (Ctrl or ⌘ K)"><Icon name="search" /></button>
            <button type="button" className="round-btn" onClick={flipTheme} aria-label={theme === 'dark' ? 'Use light colours' : 'Use dark colours'}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /></button>
            {user ? <Link to="/profile" className="avatar" aria-label="My dashboard">{user.name[0].toUpperCase()}</Link> : <Link to="/login" className="btn btn-main btn-small">Sign in</Link>}
            <button type="button" className="round-btn menu-btn" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'list'} /></button>
          </div>
        </div>
      </header>
      <nav className="tabbar" aria-label="Quick links">
        {TABS.map((p) => <NavLink key={p.to} to={p.to} end={p.to === '/'}><Icon name={p.icon} />{p.short || p.label}</NavLink>)}
      </nav>
      {searching && <Palette pages={[...PAGES, ...MORE]} onClose={() => setSearching(false)} />}
    </>
  );
};

export default NavBar;
