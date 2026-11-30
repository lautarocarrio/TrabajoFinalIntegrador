import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Message from '../components/Message.jsx';
import { authService } from '../services/authService.js';
import { getCurrentUserId, isAdmin } from '../services/session.js';

const ROLES = [
  { value: 'admin', label: 'Administrador' },
  { value: 'user', label: 'Socio' },
];

export default function RolesPage() {
  const admin = isAdmin();
  const myId = getCurrentUserId();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.listUsers();
      if (!res.ok) throw new Error(res.body?.message || 'No se pudieron cargar los usuarios.');
      setUsuarios(res.body.data || []);
    } catch (e) {
      setError({ message: e.message || 'No se pudieron cargar los usuarios.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!admin) return;
    Promise.resolve().then(cargar);
  }, [admin]);

  const handleRoleChange = async (id, role) => {
    setSavingId(id);
    setError(null);
    setSuccess(null);
    try {
      const res = await authService.updateRole(id, role);
      if (!res.ok) {
        setError(res.body);
        return;
      }
      setUsuarios((prev) => prev.map((u) => (Number(u.id) === Number(id) ? { ...u, role } : u)));
      setSuccess({ message: 'Rol actualizado correctamente.' });
    } catch {
      setError({ message: 'No se pudo actualizar el rol.' });
    } finally {
      setSavingId(null);
    }
  };

  if (!admin) return <Navigate to="/menu" replace />;

  return (
    <section className="list-page">
      <header className="list-header">
        <div>
          <h2 className="form-title">Roles</h2>
          <p className="form-subtitle">Administrá los roles de los usuarios del sistema.</p>
        </div>
        <div className="header-actions">
          <Link className="button button--small button--outline" to="/menu">
            Volver al menú
          </Link>
        </div>
      </header>

      <Message type="error" payload={error} />
      <Message type="success" payload={success} />

      {loading ? (
        <p className="loading">Cargando usuarios…</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      className="form-input form-input--compact"
                      value={u.role}
                      disabled={savingId === u.id || Number(u.id) === Number(myId)}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      aria-label={`Rol de ${u.name}`}
                    >
                      {ROLES.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                    {Number(u.id) === Number(myId) && (
                      <span className="field-hint">Tu usuario</span>
                    )}
                  </td>
                </tr>
              ))}
              {usuarios.length === 0 && (
                <tr>
                  <td colSpan="4" className="table-empty">
                    No hay usuarios registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}