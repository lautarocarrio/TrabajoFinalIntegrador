import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Message from '../components/Message.jsx';
import { diasSemana } from '../mocks/clases.mock.js';
import { clasesService } from '../services/clasesService.js';
import { reservasService } from '../services/reservasService.js';
import { getSession, isAdmin } from '../services/session.js';

const fechaHoy = () => new Date().toISOString().slice(0, 10);

export default function ClasesPage() {
  const navigate = useNavigate();
  const session = getSession();
  const admin = isAdmin();
  const userId = session?.user?.id;

  const [clases, setClases] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(null);

  const cargar = async (activo = { current: true }) => {
    setLoading(true);
    setError(null);
    try {
      const [clasesRes, reservasRes] = await Promise.all([
        clasesService.list({ page: 1, limit: 100, sortBy: 'hora', order: 'asc' }),
        userId
          ? reservasService.list({ page: 1, limit: 100, usuario_id: userId })
          : Promise.resolve({ ok: true, body: { data: { items: [] } } }),
      ]);
      if (!activo.current) return;
      if (!clasesRes.ok) throw new Error(clasesRes.body?.message || 'No se pudieron cargar las clases.');
      setClases(clasesRes.body.data.items || []);
      if (reservasRes.ok) setReservas(reservasRes.body.data.items || []);
    } catch (e) {
      if (activo.current) setError({ message: e.message || 'No se pudo cargar el horario.' });
    } finally {
      if (activo.current) setLoading(false);
    }
  };

  useEffect(() => {
    const activo = { current: true };
    Promise.resolve().then(() => cargar(activo));
    return () => {
      activo.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const inscriptoEn = (claseId) =>
    reservas.some(
      (r) => Number(r.clase_id) === Number(claseId) && Number(r.usuario_id) === Number(userId) && r.estado !== 'cancelada',
    );

  const handleInscribirse = async (clase) => {
    if (!userId) return;
    setBusy(clase.id_clase);
    setError(null);
    setFeedback(null);
    try {
      const response = await reservasService.create({
        usuario_id: userId,
        clase_id: clase.id_clase,
        fecha_reserva: fechaHoy(),
        estado: 'confirmada',
      });
      if (!response.ok) {
        setError(response.body);
        return;
      }
      setFeedback({ message: `Te inscribiste en ${clase.nombre}.` });
      await cargar();
    } catch {
      setError({ message: 'No se pudo completar la inscripción.' });
    } finally {
      setBusy(null);
    }
  };

  const handleEliminar = async (clase) => {
    if (!window.confirm(`¿Eliminar la clase "${clase.nombre}"?`)) return;
    setBusy(clase.id_clase);
    setError(null);
    setFeedback(null);
    try {
      const response = await clasesService.remove(clase.id_clase);
      if (!response.ok) {
        setError(response.body);
        return;
      }
      setFeedback({ message: 'Clase eliminada correctamente.' });
      await cargar();
    } catch {
      setError({ message: 'No se pudo eliminar la clase.' });
    } finally {
      setBusy(null);
    }
  };

  const clasesVisibles = admin ? clases : clases.filter((c) => c.active);

  return (
    <section className="list-page">
      <header className="list-header">
        <div>
          <h2 className="form-title">Clases</h2>
          <p className="form-subtitle">
            {admin ? 'Administrá el horario semanal de clases.' : 'Horario semanal. Inscribite en las clases disponibles.'}
          </p>
        </div>
        <div className="header-actions">
          <Link className="button button--small button--outline" to="/menu">
            Volver al menú
          </Link>
          {admin && (
            <Link className="button button--small" to="/clases/nuevo">
              Nueva clase
            </Link>
          )}
        </div>
      </header>

      <Message type="error" payload={error} />
      <Message type="success" payload={feedback} />

      {loading ? (
        <p className="loading">Cargando horario…</p>
      ) : (
        <div className="schedule-grid" aria-label="Horario semanal">
          {diasSemana.map((dia) => {
            const delDia = clasesVisibles
              .filter((c) => c.dia === dia)
              .sort((a, b) => String(a.hora || '').localeCompare(String(b.hora || '')));
            return (
              <section className="schedule-day" key={dia}>
                <h3 className="schedule-day__title">{dia}</h3>
                {delDia.length === 0 ? (
                  <p className="schedule-day__empty">Sin clases</p>
                ) : (
                  delDia.map((clase) => {
                    const yaInscripto = inscriptoEn(clase.id_clase);
                    return (
                      <article className={`schedule-card ${!clase.active ? 'schedule-card--inactive' : ''}`} key={clase.id_clase}>
                        <div className="schedule-card__time">{clase.hora || '--:--'}</div>
                        <div className="schedule-card__name">{clase.nombre}</div>
                        <div className="schedule-card__meta">{clase.duracion_minutos} min</div>
                        {admin && !clase.active && <span className="badge badge--vencida">Inactiva</span>}

                        <div className="schedule-card__actions">
                          {admin ? (
                            <>
                              <button
                                className="button button--small button--outline"
                                type="button"
                                onClick={() => navigate(`/clases/${clase.id_clase}`)}
                              >
                                Editar
                              </button>
                              <button
                                className="button button--small button--danger"
                                type="button"
                                disabled={busy === clase.id_clase}
                                onClick={() => handleEliminar(clase)}
                              >
                                {busy === clase.id_clase ? '...' : 'Borrar'}
                              </button>
                            </>
                          ) : (
                            <button
                              className="button button--small"
                              type="button"
                              disabled={yaInscripto || busy === clase.id_clase}
                              onClick={() => handleInscribirse(clase)}
                            >
                              {yaInscripto ? 'Inscripto' : busy === clase.id_clase ? '...' : 'Inscribirme'}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}