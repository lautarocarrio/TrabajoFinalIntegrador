import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getSession } from '../services/session.js';
import { membresiasService } from '../services/membresiasService.js';

const formatearFecha = (valor) => {
  if (!valor) return '-';
  const [anio, mes, dia] = String(valor).split('-');
  if (!anio || !mes || !dia) return String(valor);
  return `${dia}/${mes}/${anio}`;
};

export default function PerfilPage() {
  const { id } = useParams();
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [membresia, setMembresia] = useState(null);

  const usuarioSesion = getSession()?.user;
  const rolSesion = String(usuarioSesion?.role ?? usuarioSesion?.rol ?? '').toLowerCase();
  const esAdmin = rolSesion === 'admin';

  const usuario = usuarioSesion
    ? {
        nombre: usuarioSesion.name || 'Usuario Registrado',
        email: usuarioSesion.email || 'Sin email',
        rol: esAdmin ? 'Administrador' : 'Socio',
      }
    : {
        nombre: 'Usuario',
        email: 'Sin email',
        rol: 'Socio',
      };

  useEffect(() => {
    const userId = usuarioSesion?.id;
    if (!userId) return undefined;
    let activo = true;
    membresiasService
      .list({ page: 1, limit: 50, usuario_id: userId, sortBy: 'fecha_inicio', order: 'desc' })
      .then((response) => {
        if (!activo || !response.ok) return;
        const items = response.body.data.items || [];
        const propia =
          items.find((m) => m.estado === 'activa') ??
          [...items].sort((a, b) => String(b.fecha_inicio).localeCompare(String(a.fecha_inicio)))[0];
        setMembresia(propia || null);
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [usuarioSesion?.id]);

  const historialMock = [
    { id: 1, clase: 'Pilates', fecha: '2026-11-25', profesor: 'Ana Paula', estado: 'Presente' },
    { id: 2, clase: 'Cross Training', fecha: '2026-11-27', profesor: 'Lautaro', estado: 'Ausente' },
  ];

  const inicial = (usuario.nombre || 'U').trim().charAt(0).toUpperCase();

  return (
    <section className="list-page">
      <header className="list-header">
        <div>
          <h2 className="form-title">Mi perfil</h2>
          <p className="form-subtitle">Información de tu cuenta.</p>
        </div>
      </header>

      <div className="profile-layout">
        <aside className="profile-card">
          <div className="profile-card__avatar" aria-hidden="true">
            {inicial}
          </div>
          <h3 className="profile-card__name">{usuario.nombre}</h3>
          <p className="profile-card__email">{usuario.email}</p>
          <span className={`badge ${esAdmin ? 'badge--pendiente' : 'badge--activa'}`}>{usuario.rol}</span>
        </aside>

        <div className="profile-main">
          <div className="profile-section">
            <h3 className="profile-section__title">Datos personales</h3>
            <dl className="profile-details">
              <div>
                <dt>ID de usuario</dt>
                <dd>#{id}</dd>
              </div>
              <div>
                <dt>Nombre</dt>
                <dd>{usuario.nombre}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{usuario.email}</dd>
              </div>
              <div>
                <dt>Rol</dt>
                <dd>{usuario.rol}</dd>
              </div>
              <div>
                <dt>Membresía</dt>
                <dd>
                  {membresia ? (
                    <span className={`badge badge--${membresia.estado}`}>{membresia.estado}</span>
                  ) : (
                    <span className="badge badge--neutro">Sin membresía</span>
                  )}
                </dd>
              </div>
              {membresia && (
                <div>
                  <dt>Vencimiento</dt>
                  <dd>{formatearFecha(membresia.fecha_fin)}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="profile-section">
            <div className="profile-section__head">
              <h3 className="profile-section__title">Historial de clases</h3>
              <button
                className="button button--small button--outline"
                type="button"
                onClick={() => setMostrarHistorial((v) => !v)}
              >
                {mostrarHistorial ? 'Ocultar' : 'Ver historial'}
              </button>
            </div>

            {mostrarHistorial && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Clase</th>
                      <th>Fecha</th>
                      <th>Profesor</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historialMock.map((item) => (
                      <tr key={item.id}>
                        <td>{item.clase}</td>
                        <td>{formatearFecha(item.fecha)}</td>
                        <td>{item.profesor}</td>
                        <td>
                          <span className={`badge ${item.estado === 'Presente' ? 'badge--activa' : 'badge--vencida'}`}>
                            {item.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}