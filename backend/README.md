# Backend - Bahía Gym

API REST mock construida con **Express**. No hay base de datos: los datos se manejan en memoria y las respuestas están pensadas para ser reemplazadas por consultas reales sin cambiar el frontend.

## Requisitos

- Node.js `^20.19.0 || >=22.12.0`
- npm >= 10

## Instalación

```bash
cd backend
npm install
# Windows PowerShell
Copy-Item sample.env .env
# macOS / Linux
# cp sample.env .env
```

## Variables de entorno

Archivo: `sample.env` (copiar a `.env`, que está ignorado por Git).

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto del servidor Express | `3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `CORS_ORIGIN` | Origen permitido por CORS | `http://localhost:5173` |

## Scripts

| Comando | Acción |
| --- | --- |
| `npm run dev` | Inicia el servidor con recarga automática (`node --watch`) |
| `npm start` | Inicia el servidor |
| `npm run lint` | Ejecuta ESLint |
| `npm run lint:fix` | Ejecuta ESLint con autofix |

## Ejecución

```bash
npm run dev
```

Base URL local: `http://localhost:3000/api/v1`

## Formato de respuesta

La mayoría de endpoints usan:

```json
{
  "success": true,
  "message": "Mensaje",
  "data": {},
  "errors": []
}
```

> Nota: `backend/src/modules/usuarios` y `backend/src/modules/roles` tienen formato legacy (`msg`, `code`, `data`, `meta`). Conviene unificarlos a `success/message/data/errors`.

## Endpoints montados en `server.js`

### Health

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/v1/health` | Verifica que la API está activa |

### Auth

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/api/v1/auth/login` | Login simulado |
| POST | `/api/v1/auth/register` | Registro simulado |
| POST | `/api/v1/auth/forgot-password` | Recuperación simulada |

Usuario de prueba:

```json
{
  "email": "demo@test.com",
  "password": "123456"
}
```

### Clases

Campos: `id_clase`, `discipline_id`, `nombre`, `descripcion`, `duracion_minutos`, `dia`, `hora`, `active`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/v1/clases` | Listado paginado/filtrado/ordenado |
| GET | `/api/v1/clases/:id` | Detalle por ID |
| POST | `/api/v1/clases` | Alta |
| PUT | `/api/v1/clases/:id` | Modificación |
| DELETE | `/api/v1/clases/:id` | Baja |

Query params de listado: `page`, `limit`, `search`, `active`, `sortBy`, `order`.

### Membresías

Campos DER: `id_membresia`, `usuario_id`, `fecha_inicio`, `fecha_fin`, `estado`. Incluye `usuario` por join simulado.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/v1/membresias` | Listado paginado/filtrado/ordenado |
| GET | `/api/v1/membresias/usuarios` | Usuarios disponibles para formulario |
| GET | `/api/v1/membresias/:id` | Detalle por ID |
| POST | `/api/v1/membresias` | Alta |
| PUT | `/api/v1/membresias/:id` | Modificación |
| DELETE | `/api/v1/membresias/:id` | Baja |

Query params de listado: `page`, `limit`, `estado`, `usuario_id`, `fechaDesde`, `fechaHasta`, `sortBy`, `order`.

### Reservas

Campos: `id_reserva`, `usuario_id`, `clase_id`, `fecha_reserva`, `estado`. Incluye joins simulados.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/v1/reservas` | Listado paginado/filtrado/ordenado |
| GET | `/api/v1/reservas/usuarios` | Usuarios disponibles para formulario |
| GET | `/api/v1/reservas/:id` | Detalle por ID |
| POST | `/api/v1/reservas` | Alta |
| PUT | `/api/v1/reservas/:id` | Modificación |
| DELETE | `/api/v1/reservas/:id` | Baja |

Query params de listado: `page`, `limit`, `estado`, `usuario_id`, `clase_id`, `sortBy`, `order`.

## Endpoints existentes pero no montados

Existen archivos de rutas, pero no están registrados en `backend/src/server.js`:

- `src/modules/usuarios/usuarios.routes.js`
- `src/modules/roles/roles.routes.js`

Si se necesitan para la entrega, montarlos en `server.js`, por ejemplo:

```js
import usuariosRoutes from './modules/usuarios/usuarios.routes.js';
import rolesRoutes from './modules/roles/roles.routes.js';

app.use('/api/v1/usuarios', usuariosRoutes);
app.use('/api/v1/roles', rolesRoutes);
```

## Estructura

```text
src/
├── config/env.js
├── mocks/
├── modules/
│   ├── auth/auth.routes.js
│   ├── clases/clases.routes.js
│   ├── membresias/membresias.routes.js
│   ├── reservas/reservas.routes.js
│   ├── roles/roles.routes.js        # existe, no montado
│   └── usuarios/usuarios.routes.js  # existe, no montado
├── utils/http.js
└── server.js
```

## CORS / Deploy

- En local, `CORS_ORIGIN=http://localhost:5173`.
- En producción, configurar `CORS_ORIGIN` con la URL pública del frontend.
- Documentar la URL del backend deployado en el README raíz.

## Postman

Usar la colección del repositorio: [`../postman_collection.json`](../postman_collection.json).
