import { clasesIniciales, disciplinasMock } from '../mocks/clases.mock.js';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1';
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const envelope = (success, status, message, data = null, errors = []) => ({
  ok: success,
  status,
  body: { success, message, data, errors },
});

let filas = clasesIniciales.map((fila) => ({ ...fila }));
let nextId = Math.max(...filas.map((fila) => fila.id_clase)) + 1;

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

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const validar = (payload = {}, parcial = false) => {
  const { nombre, duracion_minutos, active, dia, hora } = payload;
  const errores = [];

  if (!parcial && !nombre) errores.push('El nombre de la clase es obligatorio.');
  if (!parcial && !duracion_minutos) errores.push('La duración en minutos es obligatoria.');
  if (!parcial && !dia) errores.push('El día es obligatorio.');
  if (!parcial && !hora) errores.push('La hora es obligatoria.');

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

const normalizar = (payload = {}) => ({
  ...(payload.discipline_id !== undefined && { discipline_id: Number(payload.discipline_id) }),
  ...(payload.nombre !== undefined && { nombre: String(payload.nombre).trim() }),
  ...(payload.descripcion !== undefined && { descripcion: String(payload.descripcion).trim() }),
  ...(payload.duracion_minutos !== undefined && { duracion_minutos: Number(payload.duracion_minutos) }),
  ...(payload.dia !== undefined && { dia: String(payload.dia).trim() }),
  ...(payload.hora !== undefined && { hora: String(payload.hora).trim() }),
  ...(payload.active !== undefined && { active: Boolean(payload.active) }),
});

const mockList = async (params = {}) => {
  await wait(250);
  const page = Number(params.page) || 1;
  const limit = Number(params.limit) || 10;
  const sortBy = params.sortBy || 'id_clase';
  const order = params.order || 'asc';
  const search = params.search ? String(params.search).toLowerCase() : null;
  const activeQuery = params.active !== undefined && params.active !== '' ? params.active === 'true' : null;

  let items = [...filas];

  if (search) {
    items = items.filter(
      (item) =>
        item.nombre.toLowerCase().includes(search) ||
        item.descripcion.toLowerCase().includes(search)
    );
  }
  if (activeQuery !== null) {
    items = items.filter((item) => item.active === activeQuery);
  }

  items.sort((a, b) => {
    if (a[sortBy] === b[sortBy]) return 0;
    const resultado = a[sortBy] < b[sortBy] ? -1 : 1;
    return order === 'asc' ? resultado : -resultado;
  });

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pagina = Math.min(page, totalPages);
  const inicio = (pagina - 1) * limit;

  return envelope(true, 200, 'Listado de clases', {
    items: items.slice(inicio, inicio + limit),
    page: pagina,
    limit,
    total,
    totalPages,
  });
};

const mockGetById = async (id) => {
  await wait(200);
  const fila = filas.find((item) => item.id_clase === Number(id));
  return fila
    ? envelope(true, 200, 'Clase encontrada', fila)
    : envelope(false, 404, 'Clase no encontrada');
};

const mockCreate = async (payload) => {
  await wait(300);
  const datos = normalizar(payload);
  const errores = validar(datos, false);
  if (errores.length > 0) return envelope(false, 400, 'Datos de clase inválidos', null, errores);

  const fila = { id_clase: nextId++, ...datos };
  filas = [...filas, fila];
  return envelope(true, 201, 'Clase creada correctamente', fila);
};

const mockUpdate = async (id, payload) => {
  await wait(300);
  const indice = filas.findIndex((item) => item.id_clase === Number(id));
  if (indice === -1) return envelope(false, 404, 'Clase no encontrada');

  const datos = normalizar(payload);
  const errores = validar(datos, true);
  if (errores.length > 0) return envelope(false, 400, 'Datos de clase inválidos', null, errores);

  const fila = { ...filas[indice], ...datos };
  filas = filas.map((item, i) => (i === indice ? fila : item));
  return envelope(true, 200, 'Clase actualizada correctamente', fila);
};

const mockRemove = async (id) => {
  await wait(250);
  const existe = filas.some((item) => item.id_clase === Number(id));
  if (!existe) return envelope(false, 404, 'Clase no encontrada');

  filas = filas.filter((item) => item.id_clase !== Number(id));
  return envelope(true, 200, 'Clase eliminada correctamente', { id_clase: Number(id) });
};

export const clasesService = {
  list: (params) => (USE_MOCKS ? mockList(params) : request(`/clases${queryString(params)}`)),
  getById: (id) => (USE_MOCKS ? mockGetById(id) : request(`/clases/${id}`)),
  create: (payload) =>
    USE_MOCKS
      ? mockCreate(payload)
      : request('/clases', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    USE_MOCKS
      ? mockUpdate(id, payload)
      : request(`/clases/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => (USE_MOCKS ? mockRemove(id) : request(`/clases/${id}`, { method: 'DELETE' })),
  getDisciplinas: () =>
    USE_MOCKS
      ? Promise.resolve(envelope(true, 200, 'Disciplinas disponibles', disciplinasMock))
      : request('/clases/disciplinas'),
};