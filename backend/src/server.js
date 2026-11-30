import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import authRoutes from './modules/auth/auth.routes.js';
import clasesRoutes from './modules/clases/clases.routes.js';
import reservasRoutes from './modules/reservas/reservas.routes.js';
import membresiasRoutes from './modules/membresias/membresias.routes.js';
import usuariosRoutes from './modules/usuarios/usuarios.routes.js';
import rolesRoutes from './modules/roles/roles.routes.js';
import { fail, notFound, ok } from './utils/http.js';

const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.get('/api/v1/health', (_req, res) => ok(res, { status: 'ok' }, 'API mock activa'));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/clases', clasesRoutes);
app.use('/api/v1/reservas', reservasRoutes);
app.use('/api/v1/membresias', membresiasRoutes);
app.use('/api/v1/usuarios', usuariosRoutes);
app.use('/api/v1/roles', rolesRoutes);

app.use((_req, res) => notFound(res, 'Ruta no encontrada'));

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return fail(res, 'JSON inválido', 400, ['Revisá el cuerpo de la petición.']);
  }

  console.error(err);
  return fail(res, 'Error interno del servidor', 500);
});

app.listen(env.port, () => {
  console.log(`Backend mock corriendo en http://localhost:${env.port}`);
});
