import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Photo from '../components/Photo';
import { useAuth } from '../context/AuthContext';
import { USE_SERVER, login, signup } from '../lib/api';

const SignIn = ({ startWithSignup = false }) => {
  const { user, signIn } = useAuth();
  const { state } = useLocation();
  const [creating, setCreating] = useState(startWithSignup);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={state?.from || '/profile'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const { name = '', email, password } = Object.fromEntries(new FormData(e.currentTarget));
    if (!USE_SERVER) {
      signIn({ name: name.trim() || 'Guest' });
      return;
    }
    setBusy(true);
    setError('');
    try {
      const account = creating ? await signup({ name, email, password }) : await login(email, password);
      signIn({ id: account.user_id, name: account.name, email: account.email, token: account.token });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="signin">
      <Photo sport="Football" width={1000} eager />
      <form onSubmit={submit} className="signin-form">
        {USE_SERVER ? (
          <>
            <h1>{creating ? 'Create an account' : 'Sign in'}</h1>
            {creating && <label className="field"><span>Name</span><input name="name" required autoComplete="name" /></label>}
            <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
            <label className="field">
              <span>Password</span>
              <input name="password" type="password" required minLength="8" autoComplete={creating ? 'new-password' : 'current-password'} />
            </label>
          </>
        ) : (
          <>
            <h1>Try it as a player</h1>
            <p>This is a demo, so there's no account or password. Pick a name and you can register for events and organise your own.</p>
            <label className="field"><span>Your name</span><input name="name" placeholder="Guest" maxLength="30" autoComplete="given-name" /></label>
          </>
        )}
        {error && <p className="notice" role="alert">{error}</p>}
        <button className="btn btn-main" disabled={busy}>{USE_SERVER && creating ? 'Create account' : USE_SERVER ? 'Sign in' : 'Continue'}</button>
        {USE_SERVER && (
          <button type="button" className="link-btn" onClick={() => setCreating(!creating)}>
            {creating ? 'I already have an account' : 'Create an account'}
          </button>
        )}
      </form>
    </div>
  );
};

export default SignIn;
