/**
 * MOCK en memoria de CLASES.
 * Responde al DER: id_clase, discipline_id, nombre, descripcion, duracion_minutos, active.
 */

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const filas = [
  { id_clase: 1, discipline_id: 1, nombre: 'Cross Training Inicial', descripcion: 'Clase de alta intensidad para principiantes.', duracion_minutos: 60, dia: 'Lunes', hora: '08:00', active: true },
  { id_clase: 2, discipline_id: 2, nombre: 'Pilates Reformer', descripcion: 'Trabajo de postura y flexibilidad en aparatos.', duracion_minutos: 50, dia: 'Martes', hora: '09:00', active: true },
  { id_clase: 3, discipline_id: 3, nombre: 'Functional Training', descripcion: 'Entrenamiento funcional enfocado en movimiento global.', duracion_minutos: 45, dia: 'Miércoles', hora: '18:00', active: true },
  { id_clase: 4, discipline_id: 4, nombre: 'Indoor Cycling (Spinning)', descripcion: 'Entrenamiento aeróbico sobre bicicleta fija.', duracion_minutos: 45, dia: 'Jueves', hora: '19:00', active: false },
  { id_clase: 5, discipline_id: 1, nombre: 'Cross Training Avanzado', descripcion: 'Alta intensidad para alumnos con experiencia.', duracion_minutos: 60, dia: 'Viernes', hora: '07:30', active: true },
  { id_clase: 6, discipline_id: 3, nombre: 'Funcional Express', descripcion: 'Rutina corta de cuerpo completo.', duracion_minutos: 30, dia: 'Sábado', hora: '10:00', active: true },
];

let nextId = Math.max(...filas.map((fila) => fila.id_clase)) + 1;

export const getClases = () => [...filas];

export const getClaseById = (id) => filas.find((item) => item.id_clase === Number(id)) || null;

export const crearClase = (payload) => {
  const fila = { id_clase: nextId++, ...payload };
  filas.push(fila);
  return fila;
};

export const actualizarClase = (id, payload) => {
  const fila = filas.find((item) => item.id_clase === Number(id));
  if (!fila) return null;
  Object.assign(fila, payload);
  return fila;
};

export const eliminarClase = (id) => {
  const indice = filas.findIndex((item) => item.id_clase === Number(id));
  if (indice === -1) return false;
  filas.splice(indice, 1);
  return true;
};

export const validarClase = (payload = {}, parcial = false) => {
  const { nombre, duracion_minutos, active, dia, hora } = payload;
  const errores = [];
  const obligatorio = !parcial;

  if (obligatorio && !nombre) errores.push('El nombre de la clase es obligatorio.');
  if (obligatorio && !duracion_minutos) errores.push('La duración en minutos es obligatoria.');
  if (obligatorio && !dia) errores.push('El día es obligatorio.');
  if (obligatorio && !hora) errores.push('La hora es obligatoria.');

  if (duracion_minutos !== undefined && (isNaN(duracion_minutos) || Number(duracion_minutos) <= 0)) {
    errores.push('duracion_minutos debe ser un número mayor a 0.');
  }
  if (active !== undefined && typeof active !== 'boolean') {
    errores.push('active debe ser un valor booleano (true/false).');
  }
  if (dia !== undefined && dia !== '' && !DIAS.includes(dia)) {
    errores.push('El día no es válido.');
  }
  if (hora !== undefined && hora !== '' && !/^\d{2}:\d{2}$/.test(String(hora))) {
    errores.push('La hora debe tener formato HH:MM.');
  }

  return errores;
};