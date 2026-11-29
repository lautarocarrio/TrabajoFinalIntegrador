import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Botón de retroceso global, con estilo de ícono mobile (chevron).
 * Usa el historial del navegador y cae en `fallback` si no hay historial.
 */
export default function BackButton({ fallback = '/menu' }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = () => {
    if (location.key !== 'default') {
      navigate(-1);
      return;
    }

    navigate(fallback);
  };

  return (
    <button
      className="icon-button"
      type="button"
      onClick={handleClick}
      aria-label="Volver"
      title="Volver"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <polyline points="15 18 9 12 15 6" />
      </svg>
    </button>
  );
}
