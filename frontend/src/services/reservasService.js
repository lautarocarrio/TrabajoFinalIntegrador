import { estadosReservaMock, reservasIniciales, usuariosMock } from '../mocks/reservas.mock.js';
import { clasesIniciales } from '../mocks/clases.mock.js';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1';
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const envelope = (success, status, message, data = null, errors = []) => ({
  ok: success,
  status,
  body: { success, message, data, errors },
});

let filas = reservasIniciales.map((fila) => ({ ...fila }));
let nextId = Math.max(...filas.map((fila) => fila.id_reserva)) + 1;

const conJoin = (fila) => ({
  ...fila,
  usuario: usuariosMock.find((item) => item.id_usuario === fila.usuario_id) ?? null,
  clase: clasesIniciales.find((item) => item.id_clase === fila.clase_id) ?? null,
});

const queryString = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
};

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return { ok: response.ok, status: response.status, body: await response.json() };
};

const validar = (payload = {}, parcial = false) => {
  const { usuario_id, clase_id, fecha_reserva, estado } = payload;
  const errores = [];

  if (!parcial && !usuario_id) errores.push('usuario_id es obligatorio.');
  if (!parcial && !clase_id) errores.push('clase_id es obligatorio.');
  if (!parcial && !fecha_reserva) errores.push('fecha_reserva es obligatoria.');

  if (usuario_id && !usuariosMock.some((item) => item.id_usuario === Number(usuario_id))) {
    errores.push('usuario_id no corresponde a un usuario existente.');
  }
  if (clase_id && !clasesIniciales.some((item) => item.id_clase === Number(clase_id))) {
    errores.push('clase_id no corresponde a una clase existente.');
  }
  if (fecha_reserva && !/^\d{4}-\d{2}-\d{2}$/.test(String(fecha_reserva))) {
    errores.push('fecha_reserva debe tener formato YYYY-MM-DD.');
  }
  if (estado && !estadosReservaMock.includes(estado)) {
    errores.push(`estado debe ser uno de: ${estadosReservaMock.join(', ')}.`);
  }

  return errores;
};

const normalizar = (payload = {}) => {
  const out = {};
  if (payload.usuario_id !== undefined && payload.usuario_id !== '') out.usuario_id = Number(payload.usuario_id);
  if (payload.clase_id !== undefined && payload.clase_id !== '') out.clase_id = Number(payload.clase_id);
  if (payload.fecha_reserva !== undefined && payload.fecha_reserva !== '') out.fecha_reserva = String(payload.fecha_reserva);
  if (payload.estado !== undefined && payload.estado !== '') out.estado = String(payload.estado).trim().toLowerCase();
  return out;
};

const mockList = async (params = {}) => {
  await wait(250);
  const page = Number(params.page) || 1;
  const limit = Number(params.limit) || 10;
  const sortBy = params.sortBy || 'id_reserva';
  const order = params.order || 'asc';
  const estado = params.estado ? String(params.estado).toLowerCase() : null;
  const usuarioId = params.usuario_id ? Number(params.usuario_id) : null;
  const claseId = params.clase_id ? Number(params.clase_id) : null;

  let items = filas.map(conJoin);

  if (estado) items = items.filter((item) => item.estado === estado);
  if (usuarioId !== null) items = items.filter((item) => item.usuario_id === usuarioId);
  if (claseId !== null) items = items.filter((item) => item.clase_id === claseId);

  items.sort((a, b) => {
    if (a[sortBy] === b[sortBy]) return 0;
    const resultado = a[sortBy] < b[sortBy] ? -1 : 1;
    return order === 'asc' ? resultado : -resultado;
  });

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pagina = Math.min(page, totalPages);
  const inicio = (pagina - 1) * limit;

  return envelope(true, 200, 'Listado de reservas', {
    items: items.slice(inicio, inicio + limit),
    page: pagina,
    limit,
    total,
    totalPages,
  });
};

const mockGetById = async (id) => {
  await wait(200);
  const fila = filas.find((item) => item.id_reserva === Number(id));
  return fila
    ? envelope(true, 200, 'Reserva encontrada', conJoin(fila))
    : envelope(false, 404, 'Reserva no encontrada');
};

const mockCreate = async (payload) => {
  await wait(300);
  const datos = normalizar(payload);
  const errores = validar(datos, false);
  if (errores.length > 0) return envelope(false, 400, 'Datos de reserva inválidos', null, errores);

  const fila = { id_reserva: nextId++, ...datos };
  filas = [...filas, fila];
  return envelope(true, 201, 'Reserva creada correctamente', conJoin(fila));
};

const mockUpdate = async (id, payload) => {
  await wait(300);
  const indice = filas.findIndex((item) => item.id_reserva === Number(id));
  if (indice === -1) return envelope(false, 404, 'Reserva no encontrada');

  const datos = normalizar(payload);
  const errores = validar(datos, true);
  if (errores.length > 0) return envelope(false, 400, 'Datos de reserva inválidos', null, errores);

  const fila = { ...filas[indice], ...datos };
  filas = filas.map((item, i) => (i === indice ? fila : item));
  return envelope(true, 200, 'Reserva actualizada correctamente', conJoin(fila));
};

const mockRemove = async (id) => {
  await wait(250);
  const existe = filas.some((item) => item.id_reserva === Number(id));
  if (!existe) return envelope(false, 404, 'Reserva no encontrada');

  filas = filas.filter((item) => item.id_reserva !== Number(id));
  return envelope(true, 200, 'Reserva eliminada correctamente', { id_reserva: Number(id) });
};

export const reservasService = {
  list: (params) => (USE_MOCKS ? mockList(params) : request(`/reservas${queryString(params)}`)),
  getById: (id) => (USE_MOCKS ? mockGetById(id) : request(`/reservas/${id}`)),
  create: (payload) =>
    USE_MOCKS
      ? mockCreate(payload)
      : request('/reservas', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    USE_MOCKS
      ? mockUpdate(id, payload)
      : request(`/reservas/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => (USE_MOCKS ? mockRemove(id) : request(`/reservas/${id}`, { method: 'DELETE' })),
  getUsuarios: () =>
    USE_MOCKS
      ? Promise.resolve(envelope(true, 200, 'Usuarios disponibles', usuariosMock))
      : request('/reservas/usuarios'),
  getClases: () =>
    USE_MOCKS
      ? Promise.resolve(envelope(true, 200, 'Clases disponibles', clasesIniciales))
      : request('/clases'),
};
