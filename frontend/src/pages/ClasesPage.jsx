import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Message from '../components/Message.jsx';
import { clasesService } from '../services/clasesService.js';
import { getSession } from '../services/session.js';

const filtrosIniciales = {
  page: 1,
  limit: 10,
  search: '',
  active: '',
  sortBy: 'id_clase',
  order: 'asc',
};

const listaVacia = { items: [], page: 1, limit: 10, total: 0, totalPages: 1 };

export default function ClasesPage() {
  const navigate = useNavigate();
  const isAdmin = getSession()?.user?.role === 'admin';

  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [lista, setLista] = useState(listaVacia);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { page, limit, search, active, sortBy, order } = filtros;

  useEffect(() => {
    let activo = true;

    clasesService
      .list({ page, limit, search, active, sortBy, order })
      .then((response) => {
        if (!activo) return;
        if (!response.ok) {
          setError(response.body);
          return;
        }
        setLista(response.body.data);
      })
      .catch(() => {
        if (activo) setError({ message: 'No se pudo obtener el listado de clases.' });
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => {
      activo = false;
    };
  }, [page, limit, search, active, sortBy, order]);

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

  return (
    <section className="list-page">
      <header className="list-header">
        <div>
          <h2 className="form-title">Clases</h2>
          <p className="form-subtitle">
            {isAdmin
              ? 'Administración de clases del gimnasio con filtros y búsqueda.'
              : 'Consultá las clases disponibles en el gimnasio.'}
          </p>
        </div>
        <div className="header-actions">
          <Link className="button button--small button--outline" to="/menu">
            Volver al menú
          </Link>
          {isAdmin && (
            <Link className="button button--small" to="/clases/nuevo">
              Nueva clase
            </Link>
          )}
        </div>
      </header>

      <div className="filter-bar">
        <label className="form-group">
          <span className="form-label">Buscar</span>
          <input
            className="form-input"
            type="text"
            name="search"
            placeholder="Nombre o descripción..."
            value={filtros.search}
            onChange={handleChange}
          />
        </label>

        <label className="form-group">
          <span className="form-label">Estado</span>
          <select className="form-input" name="active" value={filtros.active} onChange={handleChange}>
            <option value="">Todas</option>
            <option value="true">Activas</option>
            <option value="false">Inactivas</option>
          </select>
        </label>

        <label className="form-group">
          <span className="form-label">Ordenar por</span>
          <select className="form-input" name="sortBy" value={filtros.sortBy} onChange={handleChange}>
            <option value="id_clase">ID</option>
            <option value="nombre">Nombre</option>
            <option value="duracion_minutos">Duración</option>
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
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Duración (min)</th>
              <th>Estado</th>
              {isAdmin && <th></th>}
            </tr>
          </thead>
          <tbody>
            {lista.items.map((item) => (
              <tr
                key={item.id_clase}
                className={isAdmin ? 'data-row' : undefined}
                onClick={isAdmin ? () => navigate(`/clases/${item.id_clase}`) : undefined}
              >
                <td>{item.id_clase}</td>
                <td>{item.nombre}</td>
                <td>{item.descripcion}</td>
                <td>{item.duracion_minutos} min</td>
                <td>
                  <span className={`badge badge--${item.active ? 'activa' : 'vencida'}`}>
                    {item.active ? 'Activa' : 'Inactiva'}
                  </span>
                </td>
                {isAdmin && (
                  <td>
                    <Link
                      to={`/clases/${item.id_clase}`}
                      onClick={(event) => event.stopPropagation()}
                    >
                      Ver
                    </Link>
                  </td>
                )}
              </tr>
            ))}
            {lista.items.length === 0 && !loading && (
              <tr>
                <td colSpan={isAdmin ? '6' : '5'} className="table-empty">
                  No hay clases para los filtros seleccionados.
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

      {loading && <p className="loading">Cargando clases…</p>}
    </section>
  );
}