import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Message from '../components/Message.jsx';
import { clasesService } from '../services/clasesService.js';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const formularioVacio = {
  discipline_id: '',
  nombre: '',
  descripcion: '',
  duracion_minutos: '60',
  dia: 'Lunes',
  hora: '08:00',
  active: true,
};

export default function ClaseFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const esNuevo = !id;

  const [form, setForm] = useState(formularioVacio);
  const [disciplinas, setDisciplinas] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(!esNuevo);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let activo = true;

    clasesService
      .getDisciplinas()
      .then((response) => {
        if (activo && response.ok) setDisciplinas(response.body.data);
      })
      .catch(() => {});

    if (esNuevo) {
      return () => {
        activo = false;
      };
    }

    clasesService
      .getById(id)
      .then((response) => {
        if (!activo) return;
        if (!response.ok) {
          setError(response.body);
          setLoading(false);
          return;
        }

        const { discipline_id, nombre, descripcion, duracion_minutos, dia, hora, active } = response.body.data;
        setForm({
          discipline_id: discipline_id ? String(discipline_id) : '',
          nombre: nombre ?? '',
          descripcion: descripcion ?? '',
          duracion_minutos: duracion_minutos ? String(duracion_minutos) : '60',
          dia: dia ?? 'Lunes',
          hora: hora ?? '08:00',
          active: Boolean(active),
        });
        setLoading(false);
      })
      .catch(() => {
        if (activo) {
          setError({ message: 'No se pudo cargar la clase.' });
          setLoading(false);
        }
      });

    return () => {
      activo = false;
    };
  }, [id, esNuevo]);

  const handleChange = ({ target: { name, value, type, checked } }) => {
    setForm((actual) => ({
      ...actual,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);

    try {
      const payload = {
        ...form,
        discipline_id: form.discipline_id ? Number(form.discipline_id) : null,
        duracion_minutos: Number(form.duracion_minutos),
      };

      const response = esNuevo
        ? await clasesService.create(payload)
        : await clasesService.update(id, payload);

      if (!response.ok) {
        setError(response.body);
        return;
      }

      setSuccess({ message: response.body.message });
      if (esNuevo) navigate(`/clases/${response.body.data.id_clase}`);
    } catch {
      setError({ message: 'No se pudo guardar la clase.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('¿Eliminar esta clase?')) return;

    setError(null);
    setDeleting(true);

    try {
      const response = await clasesService.remove(id);
      if (!response.ok) {
        setError(response.body);
        return;
      }
      navigate('/clases');
    } catch {
      setError({ message: 'No se pudo eliminar la clase.' });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <p className="loading">Cargando clase…</p>;

  return (
    <section className="form-page">
      <header className="list-header">
        <div>
          <h2 className="form-title">{esNuevo ? 'Nueva clase' : `Clase #${id}`}</h2>
          <p className="form-subtitle">
            {esNuevo
              ? 'Completá los datos para dar de alta una clase.'
              : 'Visualizá, editá o eliminá el registro.'}
          </p>
        </div>
        <div className="header-actions">
          <Link className="button button--small button--outline" to="/menu">
            Volver al menú
          </Link>
          <Link className="button button--small button--outline" to="/clases">
            Volver al listado
          </Link>
        </div>
      </header>

      <Message type="error" payload={error} />
      <Message type="success" payload={success} />

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="nombre">
            Nombre de la clase
          </label>
          <input
            className="form-input"
            id="nombre"
            name="nombre"
            type="text"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej: Cross Training Inicial"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="discipline_id">
            Disciplina
          </label>
          <select
            className="form-input"
            id="discipline_id"
            name="discipline_id"
            value={form.discipline_id}
            onChange={handleChange}
          >
            <option value="">Seleccionar disciplina</option>
            {disciplinas.map((disc) => (
              <option key={disc.id_disciplina} value={disc.id_disciplina}>
                {disc.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="descripcion">
            Descripción
          </label>
          <textarea
            className="form-input"
            id="descripcion"
            name="descripcion"
            rows="3"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Detalles de la clase..."
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="dia">
              Día
            </label>
            <select className="form-input" id="dia" name="dia" value={form.dia} onChange={handleChange} required>
              {DIAS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="hora">
              Hora
            </label>
            <input
              className="form-input"
              id="hora"
              name="hora"
              type="time"
              value={form.hora}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="duracion_minutos">
              Duración (minutos)
            </label>
            <input
              className="form-input"
              id="duracion_minutos"
              name="duracion_minutos"
              type="number"
              min="5"
              step="5"
              value={form.duracion_minutos}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.8rem' }}>
            <input
              type="checkbox"
              id="active"
              name="active"
              checked={form.active}
              onChange={handleChange}
            />
            <label htmlFor="active" className="form-label" style={{ marginBottom: 0 }}>
              Clase activa
            </label>
          </div>
        </div>

        <div className="form-actions">
          <button className="button" type="submit" disabled={saving}>
            {saving ? 'Guardando…' : esNuevo ? 'Crear clase' : 'Guardar cambios'}
          </button>
          {!esNuevo && (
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