/**
 * MOCK en memoria de CLASES.
 * Responde al DER: id_clase, discipline_id, nombre, descripcion, duracion_minutos, active.
 */

const filas = [
  { id_clase: 1, discipline_id: 1, nombre: 'Cross Training Inicial', descripcion: 'Clase de alta intensidad para principiantes.', duracion_minutos: 60, active: true },
  { id_clase: 2, discipline_id: 2, nombre: 'Pilates Reformer', descripcion: 'Trabajo de postura y flexibilidad en aparatos.', duracion_minutos: 50, active: true },
  { id_clase: 3, discipline_id: 3, nombre: 'Functional Training', descripcion: 'Entrenamiento funcional enfocado en movimiento global.', duracion_minutos: 45, active: true },
  { id_clase: 4, discipline_id: 4, nombre: 'Indoor Cycling (Spinning)', descripcion: 'Entrenamiento aeróbico sobre bicicleta fija.', duracion_minutos: 45, active: false },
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
  const { nombre, descripcion, duracion_minutos, active } = payload;
  const errores = [];
  const obligatorio = !parcial;

  if (obligatorio && !nombre) errores.push('El nombre de la clase es obligatorio.');
  if (obligatorio && !duracion_minutos) errores.push('La duración en minutos es obligatoria.');

  if (duracion_minutos !== undefined && (isNaN(duracion_minutos) || Number(duracion_minutos) <= 0)) {
    errores.push('duracion_minutos debe ser un número mayor a 0.');
  }
  if (active !== undefined && typeof active !== 'boolean') {
    errores.push('active debe ser un valor booleano (true/false).');
  }

  return errores;
};