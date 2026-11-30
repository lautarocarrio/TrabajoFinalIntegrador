import { useNavigate } from 'react-router-dom';
import { clearSession } from '../services/session.js';

/** Cierra la sesión simulada y vuelve al login. */
export default function LogoutButton() {
  const navigate = useNavigate();

  const handleClick = () => {
    clearSession();
    navigate('/login', { replace: true });
  };

  return (
    <button
      className="icon-button"
      type="button"
      onClick={handleClick}
      aria-label="Cerrar sesión"
      title="Cerrar sesión"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </svg>
    </button>
  );
}
