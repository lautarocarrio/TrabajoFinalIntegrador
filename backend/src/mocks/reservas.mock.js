/**
 * MOCK en memoria de RESERVAS.
 * Responde al DER: id_reserva, usuario_id, clase_id, fecha_reserva, estado.
 * Incluye joins simulados con USUARIOS y CLASES.
 */
import { existeUsuario, getUsuarioResumen } from './usuarios.mock.js';
import { getClaseById } from './clases.mock.js';

const ESTADOS_RESERVA = ['confirmada', 'cancelada', 'pendiente'];

const filas = [
  { id_reserva: 1, usuario_id: 1, clase_id: 1, fecha_reserva: '2026-11-20', estado: 'confirmada' },
  { id_reserva: 2, usuario_id: 2, clase_id: 2, fecha_reserva: '2026-11-21', estado: 'confirmada' },
  { id_reserva: 3, usuario_id: 3, clase_id: 3, fecha_reserva: '2026-11-22', estado: 'cancelada' },
  { id_reserva: 4, usuario_id: 4, clase_id: 1, fecha_reserva: '2026-11-23', estado: 'confirmada' },
];

let nextId = Math.max(...filas.map((fila) => fila.id_reserva)) + 1;

const conJoin = (fila) => ({
  ...fila,
  usuario: getUsuarioResumen(fila.usuario_id),
  clase: getClaseById(fila.clase_id),
});

export const getReservas = () => filas.map(conJoin);

export const getReservaById = (id) => {
  const fila = filas.find((item) => item.id_reserva === Number(id));
  return fila ? conJoin(fila) : null;
};

export const crearReserva = (payload) => {
  const fila = { id_reserva: nextId++, ...payload };
  filas.push(fila);
  return conJoin(fila);
};

export const actualizarReserva = (id, payload) => {
  const fila = filas.find((item) => item.id_reserva === Number(id));
  if (!fila) return null;
  Object.assign(fila, payload);
  return conJoin(fila);
};

export const eliminarReserva = (id) => {
  const indice = filas.findIndex((item) => item.id_reserva === Number(id));
  if (indice === -1) return false;
  filas.splice(indice, 1);
  return true;
};

export const validarReserva = (payload = {}, parcial = false) => {
  const { usuario_id, clase_id, fecha_reserva, estado } = payload;
  const errores = [];
  const obligatorio = !parcial;

  if (obligatorio && (usuario_id === undefined || usuario_id === null)) {
    errores.push('usuario_id es obligatorio.');
  }
  if (obligatorio && (clase_id === undefined || clase_id === null)) {
    errores.push('clase_id es obligatorio.');
  }
  if (obligatorio && !fecha_reserva) {
    errores.push('fecha_reserva es obligatoria.');
  }

  if (usuario_id !== undefined && usuario_id !== null && !existeUsuario(usuario_id)) {
    errores.push('usuario_id no corresponde a un usuario existente.');
  }
  if (clase_id !== undefined && clase_id !== null && !getClaseById(clase_id)) {
    errores.push('clase_id no corresponde a una clase existente.');
  }
  if (fecha_reserva !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(fecha_reserva))) {
    errores.push('fecha_reserva debe tener formato YYYY-MM-DD.');
  }
  if (estado !== undefined && !ESTADOS_RESERVA.includes(estado)) {
    errores.push(`estado debe ser uno de: ${ESTADOS_RESERVA.join(', ')}.`);
  }

  return errores;
};

export { ESTADOS_RESERVA };