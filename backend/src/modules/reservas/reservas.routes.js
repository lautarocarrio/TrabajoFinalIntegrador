import { Router } from 'express';
import {
  ESTADOS_RESERVA,
  actualizarReserva,
  crearReserva,
  eliminarReserva,
  getReservaById,
  getReservas,
  validarReserva,
} from '../../mocks/reservas.mock.js';
import { mockUsuarios } from '../../mocks/usuarios.mock.js';
import { created, fail, notFound, ok } from '../../utils/http.js';

const router = Router();

const CAMPOS_ORDEN = ['id_reserva', 'usuario_id', 'clase_id', 'fecha_reserva', 'estado'];

const enteroValido = (valor, defecto, minimo, maximo) => {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= minimo && numero <= maximo ? numero : defecto;
};

const payloadValido = (body = {}) => {
  const out = {};
  if (body.usuario_id !== undefined && body.usuario_id !== '') out.usuario_id = Number(body.usuario_id);
  if (body.clase_id !== undefined && body.clase_id !== '') out.clase_id = Number(body.clase_id);
  if (body.fecha_reserva !== undefined && body.fecha_reserva !== '') out.fecha_reserva = String(body.fecha_reserva);
  if (body.estado !== undefined && body.estado !== '') out.estado = String(body.estado).trim().toLowerCase();
  return out;
};

// Opciones para el formulario (join simulado con USUARIOS).
router.get('/usuarios', (_req, res) => ok(res, mockUsuarios, 'Usuarios disponibles'));

router.get('/', (req, res) => {
  const page = enteroValido(req.query.page, 1, 1, Number.MAX_SAFE_INTEGER);
  const limit = enteroValido(req.query.limit, 10, 1, 50);
  const sortBy = CAMPOS_ORDEN.includes(req.query.sortBy) ? req.query.sortBy : 'id_reserva';
  const order = String(req.query.order ?? 'asc').toLowerCase() === 'desc' ? 'desc' : 'asc';
  const estado = req.query.estado ? String(req.query.estado).toLowerCase() : null;
  const usuarioId = req.query.usuario_id ? Number(req.query.usuario_id) : null;
  const claseId = req.query.clase_id ? Number(req.query.clase_id) : null;

  let items = getReservas();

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

  return ok(
    res,
    {
      items: items.slice(inicio, inicio + limit),
      page: pagina,
      limit,
      total,
      totalPages,
    },
    'Listado de reservas'
  );
});

router.get('/:id', (req, res) => {
  const reserva = getReservaById(req.params.id);
  if (!reserva) return notFound(res, 'Reserva no encontrada');

  return ok(res, reserva, 'Reserva encontrada');
});

router.post('/', (req, res) => {
  const payload = payloadValido(req.body);
  const errores = validarReserva(payload, false);

  if (errores.length > 0) return fail(res, 'Datos de reserva inválidos', 400, errores);

  return created(res, crearReserva(payload), 'Reserva creada correctamente');
});

router.put('/:id', (req, res) => {
  if (!getReservaById(req.params.id)) return notFound(res, 'Reserva no encontrada');

  const payload = payloadValido(req.body);
  const errores = validarReserva(payload, true);

  if (errores.length > 0) return fail(res, 'Datos de reserva inválidos', 400, errores);

  return ok(res, actualizarReserva(req.params.id, payload), 'Reserva actualizada correctamente');
});

router.delete('/:id', (req, res) => {
  if (!eliminarReserva(req.params.id)) return notFound(res, 'Reserva no encontrada');

  return ok(res, { id_reserva: Number(req.params.id) }, 'Reserva eliminada correctamente');
});

export { ESTADOS_RESERVA };
export default router;