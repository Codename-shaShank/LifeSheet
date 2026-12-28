import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import WakeNote from './WakeNote.jsx';

function FullScreenLoader() {
  return (
    <div className="fullscreen-center" aria-busy="true">
      <div className="loader-stack">
        <span className="brand">LifeSheet</span>
        <WakeNote waiting />
      </div>
    </div>
  );
}

/**
 * Every app page. Logged out → /login, remembering where they were heading.
 * While the session check is still running, only browsers that were signed in last time wait for
 * it; everyone else goes to /login straight away (and comes back if the check finds a session).
 */
export function RequireAuth({ children }) {
  const { status, user, hint } = useAuth();
  const location = useLocation();
  const toLogin = <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;

  if (status === 'loading') return hint ? <FullScreenLoader /> : toLogin;
  if (!user) return toLogin;
  return children;
}

/** Login/signup: shown at once, never blocked on the session check; once a user exists, send them on. */
export function PublicOnly({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user) return <Navigate to={location.state?.from ?? '/prep'} replace />;
  return children;
}
