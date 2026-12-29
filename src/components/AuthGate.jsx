import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Protects all application routes.
 * - Shows a calm celestial loading screen while initial session restoration runs
 *   so protected content never flashes briefly before auth resolves.
 * - Redirects unauthenticated visitors to /auth while preserving the original
 *   destination in router state.
 */
export default function AuthGate({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="auth-shell">
        <div className="starfield starfield-far" aria-hidden="true" />
        <div className="starfield starfield-near" aria-hidden="true" />
        <div className="cosmic-nebula" aria-hidden="true" />
        <div
          className="auth-loading-state"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <span className="celestial-spinner" aria-hidden="true">
            <span className="spinner-ring" />
            <span className="spinner-core">✦</span>
          </span>
          <p className="auth-loading-title">Checking your celestial session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return children;
}
