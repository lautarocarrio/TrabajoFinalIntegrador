import { useParams } from 'react-router-dom';
<<<<<<< HEAD
import { useState } from 'react';
=======
import { useState, useEffect } from 'react';
import { getSession } from '../services/session.js';
>>>>>>> 3469067d3acac1c7d1c3c9f1db93edc9b0bd27f6

export default function PerfilPage() {
  const { id } = useParams();
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const session = getSession();
    
    // Si el usuario logueado es el mismo que estamos viendo, mostramos sus datos
    // Si no, mostramos un mock por defecto
    if (session && session.user) {
      setUsuario({
        nombre: session.user.name || "Usuario Registrado",
        email: session.user.email || "Sin email",
        rol: session.user.rol || "Socio", // Si el login no guarda el rol, ponemos "Socio"
        membresia: "Activa"
      });
    } else {
      // Si no hay sesión, mostramos datos de prueba
      setUsuario({
        nombre: "Jeremías Atala",
        email: "jeremias@gmail.com",
        rol: "Administrador",
        membresia: "Activa"
      });
    }
  }, [id]);

  if (!usuario) return <p>Cargando perfil...</p>;

  // Mock del historial de clases
  const historialMock = [
    { id: 1, clase: "Pilates", fecha: "2026-11-25", profesor: "Ana Paula", estado: "Presente" },
    { id: 2, clase: "Cross Training", fecha: "2026-11-27", profesor: "Lautaro", estado: "Ausente" }
  ];

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Mi Perfil</h1>
      <p>Información del usuario #{id}</p>

      <div style={{ marginTop: '20px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h3>Datos Personales</h3>
        <p><strong>Nombre:</strong> {usuario.nombre}</p>
        <p><strong>Email:</strong> {usuario.email}</p>
        <p><strong>Rol:</strong> {usuario.rol}</p>
        <p><strong>Membresía:</strong> {usuario.membresia}</p>
      </div>

      <div style={{ marginTop: '20px' }}>
        <button 
          onClick={() => setMostrarHistorial(!mostrarHistorial)}
          style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          {mostrarHistorial ? "Ocultar Historial" : "Ver mi historial de clases"}
        </button>
      </div>

      {mostrarHistorial && (
        <div style={{ marginTop: '20px', padding: '20px', border: '2px solid #059669', borderRadius: '8px' }}>
          <h3>Historial de Clases</h3>
          <table border="1" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f3f4f6' }}>
                <th style={{ padding: '8px' }}>Clase</th>
                <th style={{ padding: '8px' }}>Fecha</th>
                <th style={{ padding: '8px' }}>Profesor</th>
                <th style={{ padding: '8px' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {historialMock.map((item) => (
                <tr key={item.id}>
                  <td style={{ padding: '8px' }}>{item.clase}</td>
                  <td style={{ padding: '8px' }}>{item.fecha}</td>
                  <td style={{ padding: '8px' }}>{item.profesor}</td>
                  <td style={{ padding: '8px' }}>{item.estado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}