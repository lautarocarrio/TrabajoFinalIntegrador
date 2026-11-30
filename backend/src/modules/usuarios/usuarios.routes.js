import { Router } from 'express';
import { created, fail, notFound, ok } from '../../utils/http.js';

const router = Router();

let usuarios = [
  { id: 1, nombre: 'Jeremías', apellido: 'Atala', email: 'jeremias@gmail.com', rol: 'Administrador', activo: true },
  { id: 2, nombre: 'Ana Paula', apellido: 'Schechtel', email: 'ana@gmail.com', rol: 'Profesor', activo: true },
  { id: 3, nombre: 'Lautaro', apellido: 'Carrio', email: 'lauti@gmail.com', rol: 'Usuario', activo: false },
];
let nextId = 4;

const toInt = (v, d, min, max) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : d;
};

router.get('/', (req, res) => {
  const page = toInt(req.query.page, 1, 1, 100000);
  const limit = toInt(req.query.limit, 10, 1, 100);
  const search = String(req.query.search ?? '').toLowerCase().trim();
  let items = usuarios.filter(
    (u) =>
      !search ||
      u.nombre.toLowerCase().includes(search) ||
      u.apellido.toLowerCase().includes(search) ||
      u.email.toLowerCase().includes(search),
  );
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pagina = Math.min(page, totalPages);
  const start = (pagina - 1) * limit;
  return ok(res, { items: items.slice(start, start + limit), page: pagina, limit, total, totalPages }, 'Listado de usuarios');
});

router.get('/:id', (req, res) => {
  const user = usuarios.find((u) => u.id === Number(req.params.id));
  if (!user) return notFound(res, 'Usuario no encontrado');
  return ok(res, user, 'Usuario encontrado');
});

router.post('/', (req, res) => {
  const { nombre, apellido, email, rol, activo } = req.body ?? {};
  if (!nombre || !email) return fail(res, 'Datos inválidos', 400, ['nombre y email son obligatorios.']);
  const user = {
    id: nextId++,
    nombre: String(nombre).trim(),
    apellido: String(apellido ?? '').trim(),
    email: String(email).trim().toLowerCase(),
    rol: String(rol ?? 'Usuario').trim(),
    activo: activo !== undefined ? Boolean(activo) : true,
  };
  usuarios.push(user);
  return created(res, user, 'Usuario creado');
});

router.put('/:id', (req, res) => {
  const idx = usuarios.findIndex((u) => u.id === Number(req.params.id));
  if (idx === -1) return notFound(res, 'Usuario no encontrado');
  const actual = usuarios[idx];
  const body = req.body ?? {};
  const updated = {
    ...actual,
    ...(body.nombre !== undefined && { nombre: String(body.nombre).trim() }),
    ...(body.apellido !== undefined && { apellido: String(body.apellido).trim() }),
    ...(body.email !== undefined && { email: String(body.email).trim().toLowerCase() }),
    ...(body.rol !== undefined && { rol: String(body.rol).trim() }),
    ...(body.activo !== undefined && { activo: Boolean(body.activo) }),
  };
  usuarios[idx] = updated;
  return ok(res, updated, 'Usuario actualizado');
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!usuarios.some((u) => u.id === id)) return notFound(res, 'Usuario no encontrado');
  usuarios = usuarios.filter((u) => u.id !== id);
  return ok(res, { id }, 'Usuario eliminado');
});

export default router;
