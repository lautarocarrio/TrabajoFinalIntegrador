import { Router } from 'express';
import {
  actualizarClase,
  crearClase,
  eliminarClase,
  getClaseById,
  getClases,
  validarClase,
} from '../../mocks/clases.mock.js';
import { created, fail, notFound, ok } from '../../utils/http.js';

const router = Router();

const CAMPOS_ORDEN = ['id_clase', 'discipline_id', 'nombre', 'duracion_minutos', 'dia', 'hora', 'active'];

const enteroValido = (valor, defecto, minimo, maximo) => {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= minimo && numero <= maximo ? numero : defecto;
};

const payloadValido = (body = {}) => ({
  ...(body.discipline_id !== undefined && { discipline_id: Number(body.discipline_id) }),
  ...(body.nombre !== undefined && { nombre: String(body.nombre).trim() }),
  ...(body.descripcion !== undefined && { descripcion: String(body.descripcion).trim() }),
  ...(body.duracion_minutos !== undefined && { duracion_minutos: Number(body.duracion_minutos) }),
  ...(body.dia !== undefined && { dia: String(body.dia).trim() }),
  ...(body.hora !== undefined && { hora: String(body.hora).trim() }),
  ...(body.active !== undefined && { active: Boolean(body.active) }),
});

router.get('/', (req, res) => {
  const page = enteroValido(req.query.page, 1, 1, Number.MAX_SAFE_INTEGER);
  const limit = enteroValido(req.query.limit, 10, 1, 50);
  const sortBy = CAMPOS_ORDEN.includes(req.query.sortBy) ? req.query.sortBy : 'id_clase';
  const order = String(req.query.order ?? 'asc').toLowerCase() === 'desc' ? 'desc' : 'asc';
  const search = req.query.search ? String(req.query.search).toLowerCase() : null;
  const activeQuery = req.query.active !== undefined ? req.query.active === 'true' : null;

  let items = getClases();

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

  return ok(
    res,
    {
      items: items.slice(inicio, inicio + limit),
      page: pagina,
      limit,
      total,
      totalPages,
    },
    'Listado de clases'
  );
});

router.get('/:id', (req, res) => {
  const clase = getClaseById(req.params.id);
  if (!clase) return notFound(res, 'Clase no encontrada');

  return ok(res, clase, 'Clase encontrada');
});

router.post('/', (req, res) => {
  const payload = payloadValido(req.body);
  const errores = validarClase(payload, false);

  if (errores.length > 0) return fail(res, 'Datos de clase inválidos', 400, errores);

  return created(res, crearClase(payload), 'Clase creada correctamente');
});

router.put('/:id', (req, res) => {
  if (!getClaseById(req.params.id)) return notFound(res, 'Clase no encontrada');

  const payload = payloadValido(req.body);
  const errores = validarClase(payload, true);

  if (errores.length > 0) return fail(res, 'Datos de clase inválidos', 400, errores);

  return ok(res, actualizarClase(req.params.id, payload), 'Clase actualizada correctamente');
});

router.delete('/:id', (req, res) => {
  if (!eliminarClase(req.params.id)) return notFound(res, 'Clase no encontrada');

  return ok(res, { id_clase: Number(req.params.id) }, 'Clase eliminada correctamente');
});

export default router;