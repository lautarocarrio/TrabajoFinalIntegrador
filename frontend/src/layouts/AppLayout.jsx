import { Link, Outlet } from 'react-router-dom';
import BackButton from '../components/BackButton.jsx';
import LogoutButton from '../components/LogoutButton.jsx';
import { getCurrentUserId } from '../services/session.js';

export default function AppLayout() {
  const userId = getCurrentUserId();
  const profilePath = userId ? `/usuarios/${userId}` : '/login';

  return (
    <div className="app-shell">
      <header className="app-header">
        <BackButton />

        <Link className="app-header__brand" to="/menu">
          <span className="auth-logo" aria-hidden="true">
            TF
          </span>
          <span>Trabajo Final Integrador</span>
        </Link>

        <div className="header-actions">
          <Link className="icon-button" to={profilePath} aria-label="Mi perfil" title="Mi perfil">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </Link>
          <LogoutButton />
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="auth-footer">Prototipo sin base de datos · respuestas simuladas</footer>
    </div>
  );
}
