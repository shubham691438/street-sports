import { lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './Layout';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Tournaments from './pages/Tournaments';
import TournamentDetail from './pages/TournamentDetail';
import OrganiseTournament from './pages/OrganiseTournament';
import Profile from './pages/Profile';
import SignIn from './pages/SignIn';
import AboutUs from './pages/AboutUs';
import NotFound from './pages/NotFound';
import { USE_SERVER } from './lib/api';

const Replay = lazy(() => import('./pages/Replay'));
const Rankings = lazy(() => import('./pages/Rankings'));
const Players = lazy(() => import('./pages/Players'));

const RequireUser = ({ children }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  return user ? children : <Navigate to="/login" replace state={{ from: pathname }} />;
};

const App = () => (
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="tournaments" element={<Tournaments />} />
      <Route path="tournaments/:id" element={<TournamentDetail />} />
      <Route path="map" element={<Tournaments map />} />
      {!USE_SERVER && <Route path="replay" element={<Replay />} />}
      {!USE_SERVER && <Route path="rankings" element={<Rankings />} />}
      {!USE_SERVER && <Route path="players" element={<Players />} />}
      <Route path="organise-tournament" element={<RequireUser><OrganiseTournament /></RequireUser>} />
      <Route path="profile" element={<RequireUser><Profile /></RequireUser>} />
      <Route path="login" element={<SignIn />} />
      <Route path="signup" element={<SignIn startWithSignup />} />
      <Route path="about-us" element={<AboutUs />} />
      <Route path="learn" element={<Navigate to="/tournaments" replace />} />
      <Route path="sports-news" element={<Navigate to="/tournaments" replace />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

export default App;
