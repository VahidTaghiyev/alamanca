import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export function RequireAuth({ children, adminOnly = true }) {
  const { isAuthed, isAdmin, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div style={{ padding: 48, textAlign: 'center', font: 'var(--type-meta)', color: 'var(--ink-700)' }}>
        …
      </div>
    );
  }

  if (!isAuthed) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
