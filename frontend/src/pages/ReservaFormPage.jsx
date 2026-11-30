import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Message from '../components/Message.jsx';
import { estadosReservaMock } from '../mocks/reservas.mock.js';
import { reservasService } from '../services/reservasService.js';
import { getSession } from '../services/session.js';

export default function ReservaFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const esNuevo = !id;

  const session = getSession();
  const currentUserId = session?.user?.id ?? '';
  const isAdmin = session?.user?.role === 'admin';

  const [form, setForm] = useState({
    usuario_id: isAdmin ? '' : String(currentUserId),
    clase_id: '',
    fecha_reserva: '',
    estado: 'confirmada',
  });

  const [usuarios, setUsuarios] = useState([]);
  const [clases, setClases] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(!esNuevo);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

    if (esNuevo) {
      return () => {
        activo = false;
      };
    }

    reservasService
      .getById(id)
      .then((response) => {
        if (!activo) return;
        if (!response.ok) {
          setError(response.body);
          setLoading(false);
          return;
        }

        const { usuario_id, clase_id, fecha_reserva, estado } = response.body.data;

        // Si un socio intenta entrar por URL a la reserva de otra persona, lo redirigimos
        if (!isAdmin && Number(usuario_id) !== Number(currentUserId)) {
          navigate('/reservas', { replace: true });
          return;
        }

        setForm({
          usuario_id: String(usuario_id),
          clase_id: String(clase_id),
          fecha_reserva,
          estado,
        });
        setLoading(false);
      })
      .catch(() => {
        if (activo) {
          setError({ message: 'No se pudo cargar la reserva.' });
          setLoading(false);
        }
      });

    return () => {
      activo = false;
    };
  }, [id, esNuevo, isAdmin, currentUserId, navigate]);

  const handleChange = ({ target: { name, value } }) => {
    setForm((actual) => ({ ...actual, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);

    const payload = isAdmin
      ? form
      : { ...form, usuario_id: String(currentUserId) };

    try {
      const response = esNuevo
        ? await reservasService.create(payload)
        : await reservasService.update(id, payload);

      if (!response.ok) {
        setError(response.body);
        return;
      }

      setSuccess({ message: response.body.message });
      if (esNuevo) navigate(`/reservas/${response.body.data.id_reserva}`);
    } catch {
      setError({ message: 'No se pudo guardar la reserva.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('¿Eliminar esta reserva?')) return;

    setError(null);
    setDeleting(true);

    try {
      const response = await reservasService.remove(id);
      if (!response.ok) {
        setError(response.body);
        return;
      }
      navigate('/reservas');
    } catch {
      setError({ message: 'No se pudo eliminar la reserva.' });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <p className="loading">Cargando reserva…</p>;

  return (
    <section className="form-page">
      <header className="list-header">
        <div>
          <h2 className="form-title">
            {esNuevo ? (isAdmin ? 'Nueva reserva' : 'Reservar clase') : `Reserva #${id}`}
          </h2>
          <p className="form-subtitle">
            {esNuevo
              ? isAdmin
                ? 'Asigná una clase a un socio.'
                : 'Elegí una de las clases disponibles y la fecha.'
              : isAdmin
              ? 'Visualizá, editá o eliminá el registro.'
              : 'Podés cambiar la fecha o cancelar tu reserva.'}
          </p>
        </div>
        <div className="header-actions">
          <Link className="button button--small button--outline" to="/menu">
            Volver al menú
          </Link>
          <Link className="button button--small button--outline" to="/reservas">
            Volver al listado
          </Link>
        </div>
      </header>

      <Message type="error" payload={error} />
      <Message type="success" payload={success} />

      <form className="form" onSubmit={handleSubmit}>
        {isAdmin && (
          <div className="form-group">
            <label className="form-label" htmlFor="usuario_id">
              Socio
            </label>
            <select
              className="form-input"
              id="usuario_id"
              name="usuario_id"
              value={form.usuario_id}
              onChange={handleChange}
              required
            >
              <option value="">Seleccionar socio</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id_usuario} value={usuario.id_usuario}>
                  {usuario.nombre} {usuario.apellido} · {usuario.email}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="clase_id">
            Clase disponible
          </label>
          <select
            className="form-input"
            id="clase_id"
            name="clase_id"
            value={form.clase_id}
            onChange={handleChange}
            disabled={!isAdmin && !esNuevo}
            required
          >
            <option value="">Seleccionar clase</option>
            {clases.map((clase) => (
              <option key={clase.id_clase} value={clase.id_clase}>
                {clase.nombre} ({clase.duracion_minutos} min)
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="fecha_reserva">
              Fecha de reserva
            </label>
            <input
              className="form-input"
              id="fecha_reserva"
              name="fecha_reserva"
              type="date"
              value={form.fecha_reserva}
              onChange={handleChange}
              required
            />
          </div>

          {(isAdmin || !esNuevo) && (
            <div className="form-group">
              <label className="form-label" htmlFor="estado">
                Estado
              </label>
              <select
                className="form-input"
                id="estado"
                name="estado"
                value={form.estado}
                onChange={handleChange}
                required
              >
                {estadosReservaMock
                  .filter((est) => isAdmin || est !== 'pendiente')
                  .map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button className="button" type="submit" disabled={saving}>
            {saving
              ? 'Guardando…'
              : esNuevo
              ? isAdmin
                ? 'Crear reserva'
                : 'Confirmar reserva'
              : 'Guardar cambios'}
          </button>
          {!esNuevo && isAdmin && (
            <button
              className="button button--danger"
              type="button"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? 'Eliminando…' : 'Eliminar'}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}