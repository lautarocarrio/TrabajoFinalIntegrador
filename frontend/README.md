# Frontend - Bahía Gym

SPA del prototipo construida con **React + Vite + React Router**. Funciona por defecto con mocks locales (`VITE_USE_MOCKS=true`), sin necesidad de backend. También puede consumir la API Express cambiando la variable de entorno.

## Requisitos

- Node.js `^20.19.0 || >=22.12.0`
- npm >= 10

## Instalación

```bash
cd frontend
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
| `VITE_API_URL` | URL base de la API | `http://localhost:3000/api/v1` |
| `VITE_USE_MOCKS` | `true`: mocks locales; `false`: API real | `true` |

## Scripts

| Comando | Acción |
| --- | --- |
| `npm run dev` | Levanta Vite en desarrollo |
| `npm run build` | Genera build de producción |
| `npm run preview` | Sirve el build local |
| `npm run lint` | Ejecuta ESLint |
| `npm run lint:fix` | Ejecuta ESLint con autofix |

## Usuarios de prueba

| Email | Contraseña | Rol |
| --- | --- | --- |
| `demo@test.com` | `123456` | Administrador |
| `socio@test.com` | `123456` | Socio |

## Rutas

| Ruta | Acceso | Descripción |
| --- | --- | --- |
| `/login` | Público | Inicio de sesión |
| `/register` | Público | Registro simulado |
| `/recuperar-contrasena` | Público | Recuperación simulada |
| `/menu` | Autenticado | Menú principal |
| `/clases` | Autenticado | Horario semanal de clases; admin crea/edita/elimina, socio se inscribe |
| `/clases/nuevo` | Admin | Alta de clase |
| `/clases/:id` | Admin | Edición/detalle/eliminación de clase |
| `/membresias` | Autenticado | Admin: reporte/listado; Socio: estado de su membresía |
| `/membresias/nuevo` | Admin | Alta de membresía |
| `/membresias/:id` | Admin | Detalle/edición/eliminación de membresía |
| `/reservas` | Autenticado | Módulo de reservas |
| `/reservas/nuevo` | Autenticado | Alta de reserva |
| `/reservas/:id` | Autenticado | Detalle/edición de reserva |
| `/perfil` | Autenticado | Redirige al perfil del usuario logueado |
| `/usuarios/:id` | Autenticado | Perfil de usuario |
| `/roles` | Admin | Gestión de roles de usuarios |
| `/reportes` | Admin | Reportes y exportación a Excel |

## Comportamiento por rol

### Admin (`demo@test.com`)

- Ve opciones admin en menú (Roles, Reportes).
- Puede crear/editar/eliminar clases y membresías.
- Ve reporte de membresías y reportes generales exportables a Excel.
- Puede cambiar roles de usuarios.

### Socio (`socio@test.com`)

- No ve Roles/Reportes.
- Ve solo el estado de su propia membresía.
- Puede inscribirse en clases activas desde el horario.

## Estructura

```text
src/
├── components/
├── layouts/
│   ├── AppLayout.jsx
│   └── AuthLayout.jsx
├── mocks/
├── pages/
├── services/
│   ├── authService.js
│   ├── clasesService.js
│   ├── membresiasService.js
│   ├── reservasService.js
│   └── session.js
├── styles/global.css
├── App.jsx
└── main.jsx
```

## Notas de entrega

- El prototipo es navegable y mockeado; no persiste en base de datos.
- `VITE_USE_MOCKS=true` permite probar sin backend.
- Para probar contra API real: levantar backend, setear `VITE_USE_MOCKS=false` y verificar `VITE_API_URL`.
- Antes de entregar, revisar cumplimiento literal de la consigna por entidad: lista paginada con cantidad y búsqueda, detalle clickeable, export PDF/XLSX por entidad asignada.
