import { Link } from 'react-router-dom';
import { getSession } from '../services/session.js';

export default function MenuPage() {
  const session = getSession();
  const userId = session?.user?.id;
  const userRole = session?.user?.role;
  const profilePath = userId ? `/usuarios/${userId}` : '/login';

  const options = [
    {
      label: 'Clases',
      to: '/clases',
      icon: '▦',
      description: 'Gestión de clases',
      adminOnly: false,
    },
    {
      label: 'Reservas',
      to: '/reservas',
      icon: '▣',
      description: 'Gestión de reservas',
      adminOnly: false,
    },
    {
      label: 'Membresía',
      to: '/membresias',
      icon: '◆',
      description: 'Planes y socios',
      adminOnly: false,
    },
    {
      label: 'Mi perfil',
      to: profilePath,
      icon: '◉',
      description: userId ? `Usuario #${userId}` : 'Iniciá sesión',
      adminOnly: false,
    },
    {
      label: 'Roles',
      to: '/roles',
      icon: '⚙',
      description: 'Administración de roles',
      adminOnly: true,
    },
    {
      label: 'Reportes',
      to: '/reportes',
      icon: '◫',
      description: 'Estadísticas del sistema',
      adminOnly: true,
    },
  ];

  // Filtramos las opciones: si es admin ve todo, si es socio (user) se ocultan las exclusivas
  const visibleOptions = options.filter(
    (opt) => !opt.adminOnly || userRole === 'admin'
  );

  return (
    <section className="menu-page">
      <header className="menu-header">
        <h2 className="form-title">Menú principal</h2>
        <p className="form-subtitle">Elegí a dónde querés ir.</p>
      </header>

      <nav className="menu-grid" aria-label="Menú principal">
        {visibleOptions.map(({ label, to, icon, description }) => (
          <Link className="menu-card" to={to} key={to}>
            <span className="menu-card__icon" aria-hidden="true">
              {icon}
            </span>
            <span className="menu-card__label">{label}</span>
            <span className="menu-card__description">{description}</span>
          </Link>
        ))}
      </nav>
    </section>
  );
}