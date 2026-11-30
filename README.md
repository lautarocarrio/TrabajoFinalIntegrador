# Trabajo Final Integrador - Bahía Gym

Prototipo navegable (mock) para la cursada. El sistema simula login/registro, navegación por pantallas y consumo de API sin generar movimientos reales en base de datos. Los mocks mantienen una estructura de respuesta compatible para poder reemplazarse por consultas reales sin cambiar el frontend.

## Estructura del repositorio

```text
.
├── backend/                  # API REST con Express (mock)
├── frontend/                 # SPA con React + Vite
├── postman_collection.json   # Colección Postman completa
├── postman_roles.json        # Colección Postman legacy de roles
├── postman_usuarios.json     # Colección Postman legacy de usuarios
└── README.md
```

Cada carpeta `backend/` y `frontend/` es un proyecto Node independiente, con su propio `package.json`, `package-lock.json`, ESLint, `sample.env` y `README.md`.

## Requisitos

- Node.js `^20.19.0 || >=22.12.0`
- npm >= 10

## Puesta en marcha local

### Backend

```bash
cd backend
npm install
# Windows PowerShell
Copy-Item sample.env .env
# macOS / Linux
# cp sample.env .env
npm run dev
```

API: `http://localhost:3000/api/v1`

### Frontend

```bash
cd frontend
npm install
# Windows PowerShell
Copy-Item sample.env .env
# macOS / Linux
# cp sample.env .env
npm run dev
```

App: `http://localhost:5173`

## Variables de entorno

### Backend (`backend/sample.env`)

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto del servidor Express | `3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `CORS_ORIGIN` | Origen permitido por CORS | `http://localhost:5173` |

### Frontend (`frontend/sample.env`)

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `VITE_API_URL` | URL base de la API | `http://localhost:3000/api/v1` |
| `VITE_USE_MOCKS` | `true`: mocks locales en frontend; `false`: consume API real | `true` |

## Usuarios de prueba

| Email | Contraseña | Rol | Uso |
| --- | --- | --- | --- |
| `demo@test.com` | `123456` | Administrador | Acceso completo, roles, reportes, ABM |
| `socio@test.com` | `123456` | Socio | Acceso limitado, ve su membresía y se inscribe a clases |

## Funcionalidades actuales

### Globales

- Login, registro y recuperación de contraseña simulados.
- Sesión simulada en `localStorage`.
- Menú principal con accesos según rol.
- Header con botón volver, acceso a perfil y logout.
- Perfil de usuario con estilo del sistema.
- Lint con ESLint en frontend y backend.

### Módulos

- **Membresías**: listado con paginado/filtros/orden, detalle, alta, edición y baja. Admin ve reporte; socio ve solo el estado de su propia membresía.
- **Clases**: horario semanal tipo almanaque. Admin crea/edita/elimina clases; socio se inscribe. El formulario incluye día y hora.
- **Reservas**: módulo con páginas/servicio/rutas mock existentes en el repo (revisar alcance final por alumno).
- **Roles**: pantalla admin para modificar rol de usuarios (admin/socio). Además existe ruta backend mock de entidad Roles.
- **Reportes**: pantalla admin con indicadores y exportación a Excel (`.xls`).

## API mock

Base URL: `http://localhost:3000/api/v1`

Formato de respuesta unificado en la mayoría de endpoints:

```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "errors": []
}
```

> Nota: algunos módulos legacy (`/usuarios`, `/roles`) usan un formato anterior (`msg/code/data/meta`). Conviene unificarlos antes de la entrega final.

### Endpoints principales

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/health` | Healthcheck |
| POST | `/auth/login` | Login simulado |
| POST | `/auth/register` | Registro simulado |
| POST | `/auth/forgot-password` | Recuperación simulada |
| GET | `/clases` | Listado paginado/filtrado de clases |
| GET | `/clases/:id` | Detalle de clase |
| POST | `/clases` | Alta de clase |
| PUT | `/clases/:id` | Modificación de clase |
| DELETE | `/clases/:id` | Baja de clase |
| GET | `/membresias` | Listado paginado/filtrado de membresías |
| GET | `/membresias/usuarios` | Usuarios para formulario/join |
| GET | `/membresias/:id` | Detalle de membresía |
| POST | `/membresias` | Alta de membresía |
| PUT | `/membresias/:id` | Modificación de membresía |
| DELETE | `/membresias/:id` | Baja de membresía |
| GET | `/reservas` | Listado paginado/filtrado de reservas |
| GET | `/reservas/usuarios` | Usuarios para formulario/join |
| GET | `/reservas/:id` | Detalle de reserva |
| POST | `/reservas` | Alta de reserva |
| PUT | `/reservas/:id` | Modificación de reserva |
| DELETE | `/reservas/:id` | Baja de reserva |

Rutas presentes en módulos pero no montadas por defecto en `server.js`:

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET/POST/PUT/DELETE | `/usuarios` | CRUD mock de usuarios (formato legacy) |
| GET/POST/PUT/DELETE | `/roles` | CRUD mock de roles (formato legacy) |
| GET | `/roles/reportes/general` | Reporte mock legacy |

## Postman

Se incluye una colección completa en [`postman_collection.json`](postman_collection.json).

- Variable `baseUrl`: `http://localhost:3000/api/v1`
- Incluye requests de Auth, Clases, Membresías, Reservas, Roles y Usuarios.
- Las requests de Roles/Usuarios pueden devolver 404 si esas rutas no están montadas en `backend/src/server.js`.

## Manejo de ramas

| Rama | Uso |
| --- | --- |
| `main` / `master` | Producción |
| `develop` | Desarrollo e integración |
| `feature/*` o rama por alumno | Trabajo individual |

## Deploy

Pendiente. Al deployar:

- Backend: configurar `PORT`, `NODE_ENV=production` y `CORS_ORIGIN` con el dominio del frontend.
- Frontend: configurar `VITE_API_URL` apuntando al backend deployado y `VITE_USE_MOCKS=false` si se desea consumir API real.
- Documentar URLs públicas en este README.

## Entregables pendientes / a verificar

- [ ] Deploy frontend y backend conectados.
- [ ] Exportar DER a imagen/PDF (actualmente está en Mermaid en este README).
- [ ] Actualizar colección Postman si se montan/unifican rutas legacy.
- [ ] Verificar cumplimiento literal por alumno: lista paginada + búsqueda + cantidad, detalle clickeable, export PDF/XLSX por entidad, CRUD backend.
- [ ] Asegurar trazabilidad individual en Git (ramas/commits por alumno).
- [ ] Documentar acceso a tablero de tickets.

## DER

El DER actual se encuentra en la sección siguiente del README. Para entrega, se recomienda exportarlo también como imagen o PDF.

```mermaid
erDiagram
    USUARIOS {
        int id_usuario PK
        string nombre
        string apellido
        string email UK
        string password
        string telefono
        string rol
        boolean activo
    }

    MEMBRESIAS {
        int id_membresia PK
        int usuario_id FK
        date fecha_inicio
        date fecha_fin
        string estado
    }

    DISCIPLINAS {
        int id_disciplina PK
        string nombre
        string descripcion
    }

    CLASES {
        int id_clase PK
        int disciplina_id FK
        string nombre
        string descripcion
        int duracion_minutos
        boolean activa
    }

    SESIONES {
        int id_sesion PK
        int clase_id FK
        int profesor_id FK
        datetime fecha_hora_inicio
        datetime fecha_hora_fin
        int cupo_maximo
        string estado
    }

    RESERVAS {
        int id_reserva PK
        int usuario_id FK
        int sesion_id FK
        datetime fecha_reserva
        string estado
    }

    ASISTENCIAS {
        int id_asistencia PK
        int reserva_id FK
        datetime fecha_registro
        boolean presente
    }

    USUARIOS ||--o{ MEMBRESIAS : tiene
    DISCIPLINAS ||--o{ CLASES : contiene
    CLASES ||--o{ SESIONES : programa
    USUARIOS ||--o{ SESIONES : dicta
    USUARIOS ||--o{ RESERVAS : realiza
    SESIONES ||--o{ RESERVAS : recibe
    RESERVAS ||--o| ASISTENCIAS : genera
```
