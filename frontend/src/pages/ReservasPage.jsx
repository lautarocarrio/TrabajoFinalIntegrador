import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Message from '../components/Message.jsx';
import { estadosReservaMock } from '../mocks/reservas.mock.js';
import { reservasService } from '../services/reservasService.js';
import { getSession } from '../services/session.js';

const listaVacia = { items: [], page: 1, limit: 10, total: 0, totalPages: 1 };

export default function ReservasPage() {
  const navigate = useNavigate();
  const session = getSession();
  const userId = session?.user?.id ?? '';
  const isAdmin = session?.user?.role === 'admin';

  // Si es socio, filtramos automáticamente por su propio usuario_id
  const [filtros, setFiltros] = useState({
    page: 1,
    limit: 10,
    estado: '',
    usuario_id: isAdmin ? '' : String(userId),
    clase_id: '',
    sortBy: 'id_reserva',
    order: 'asc',
  });

  const [lista, setLista] = useState(listaVacia);
  const [usuarios, setUsuarios] = useState([]);
  const [clases, setClases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { page, limit, estado, usuario_id, clase_id, sortBy, order } = filtros;

  useEffect(() => {
    let activo = true;

    if (isAdmin) {
      reservasService
        .getUsuarios()
        .then((response) => {
          if (activo && response.ok) setUsuarios(response.body.data);
        })
        .catch(() => {});
    }

    reservasService
      .getClases()
      .then((response) => {
        if (activo && response.ok) {
          const data = response.body.data;
          setClases(Array.isArray(data) ? data : data.items ?? []);
        }
      })
      .catch(() => {});

    return () => {
      activo = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    let activo = true;

    reservasService
      .list({ page, limit, estado, usuario_id, clase_id, sortBy, order })
      .then((response) => {
        if (!activo) return;
        if (!response.ok) {
          setError(response.body);
          return;
        }
        setLista(response.body.data);
      })
      .catch(() => {
        if (activo) setError({ message: 'No se pudo obtener el listado de reservas.' });
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => {
      activo = false;
    };
  }, [page, limit, estado, usuario_id, clase_id, sortBy, order]);

  const handleChange = ({ target: { name, value } }) => {
    setFiltros((actuales) => ({ ...actuales, [name]: value, page: 1 }));
    setLoading(true);
    setError(null);
  };

  const irAPagina = (paginaNueva) => {
    setFiltros((actuales) => ({ ...actuales, page: paginaNueva }));
    setLoading(true);
    setError(null);
  };

  const badgeEstado = (est) => {
    if (est === 'confirmada') return 'activa';
    if (est === 'cancelada') return 'vencida';
    return 'pendiente';
  };

  return (
    <section className="list-page">
      <header className="list-header">
        <div>
          <h2 className="form-title">{isAdmin ? 'Reservas' : 'Mis Reservas'}</h2>
          <p className="form-subtitle">
            {isAdmin
              ? 'Administración general de reservas de clases.'
              : 'Consultá tus turnos reservados o elegí una clase disponible.'}
          </p>
        </div>
        <div className="header-actions">
          <Link className="button button--small button--outline" to="/menu">
            Volver al menú
          </Link>
          <Link className="button button--small" to="/reservas/nuevo">
            {isAdmin ? 'Nueva reserva' : 'Reservar clase'}
          </Link>
        </div>
      </header>

      <div className="filter-bar">
        <label className="form-group">
          <span className="form-label">Estado</span>
          <select className="form-input" name="estado" value={filtros.estado} onChange={handleChange}>
            <option value="">Todos</option>
            {estadosReservaMock.map((est) => (
              <option key={est} value={est}>
                {est}
              </option>
            ))}
          </select>
        </label>

        {isAdmin && (
          <label className="form-group">
            <span className="form-label">Socio</span>
            <select
              className="form-input"
              name="usuario_id"
              value={filtros.usuario_id}
              onChange={handleChange}
            >
              <option value="">Todos</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id_usuario} value={usuario.id_usuario}>
                  {usuario.nombre} {usuario.apellido}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="form-group">
          <span className="form-label">Clase</span>
          <select
            className="form-input"
            name="clase_id"
            value={filtros.clase_id}
            onChange={handleChange}
          >
            <option value="">Todas</option>
            {clases.map((clase) => (
              <option key={clase.id_clase} value={clase.id_clase}>
                {clase.nombre}
              </option>
            ))}
          </select>
        </label>

        <label className="form-group">
          <span className="form-label">Ordenar por</span>
          <select className="form-input" name="sortBy" value={filtros.sortBy} onChange={handleChange}>
            <option value="id_reserva">ID</option>
            {isAdmin && <option value="usuario_id">Socio</option>}
            <option value="clase_id">Clase</option>
            <option value="fecha_reserva">Fecha</option>
            <option value="estado">Estado</option>
          </select>
        </label>

        <label className="form-group">
          <span className="form-label">Dirección</span>
          <select className="form-input" name="order" value={filtros.order} onChange={handleChange}>
            <option value="asc">Ascendente</option>
            <option value="desc">Descendente</option>
          </select>
        </label>

        <label className="form-group">
          <span className="form-label">Por página</span>
          <select className="form-input" name="limit" value={filtros.limit} onChange={handleChange}>
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
          </select>
        </label>
      </div>

      <Message type="error" payload={error} />

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              {isAdmin && <th>Socio</th>}
              <th>Clase</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lista.items.map((item) => (
              <tr
                key={item.id_reserva}
                className="data-row"
                onClick={() => navigate(`/reservas/${item.id_reserva}`)}
              >
                <td>{item.id_reserva}</td>
                {isAdmin && (
                  <td>
                    {item.usuario
                      ? `${item.usuario.nombre} ${item.usuario.apellido}`
                      : `Socio #${item.usuario_id}`}
                  </td>
                )}
                <td>{item.clase ? item.clase.nombre : `Clase #${item.clase_id}`}</td>
                <td>{item.fecha_reserva}</td>
                <td>
                  <span className={`badge badge--${badgeEstado(item.estado)}`}>{item.estado}</span>
                </td>
                <td>
                  <Link
                    to={`/reservas/${item.id_reserva}`}
                    onClick={(event) => event.stopPropagation()}
                  >
                    {isAdmin ? 'Ver' : 'Gestionar'}
                  </Link>
                </td>
              </tr>
            ))}
            {lista.items.length === 0 && !loading && (
              <tr>
                <td colSpan={isAdmin ? '6' : '5'} className="table-empty">
                  No hay reservas para los filtros seleccionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="pagination">
        <span>
          Página {lista.page} de {lista.totalPages} · {lista.total} registros
        </span>
        <div className="pagination__actions">
          <button
            className="button button--small button--outline"
            type="button"
            disabled={lista.page <= 1 || loading}
            onClick={() => irAPagina(lista.page - 1)}
          >
            Anterior
          </button>
          <button
            className="button button--small button--outline"
            type="button"
            disabled={lista.page >= lista.totalPages || loading}
            onClick={() => irAPagina(lista.page + 1)}
          >
            Siguiente
          </button>
        </div>
      </footer>

      {loading && <p className="loading">Cargando reservas…</p>}
    </section>
  );
}