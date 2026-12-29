import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import { useToast } from './lib/store';

const Layout = () => {
  const { pathname } = useLocation();
  const message = useToast();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <NavBar />
      <main id="main">
        <Suspense fallback={<p className="wrap page">Loading…</p>}><Outlet /></Suspense>
      </main>
      <Footer />
      <div className="toast" role="status">{message && <p>{message}</p>}</div>
    </>
  );
};

export default Layout;
