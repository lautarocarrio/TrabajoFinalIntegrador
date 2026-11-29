import { clasesIniciales } from './clases.mock.js';

export const estadosReservaMock = ['confirmada', 'cancelada', 'pendiente'];

export const usuariosMock = [
  { id_usuario: 1, nombre: 'Ana', apellido: 'García', email: 'ana@bahiagym.com' },
  { id_usuario: 2, nombre: 'Carlos', apellido: 'López', email: 'carlos@bahiagym.com' },
  { id_usuario: 3, nombre: 'Sofía', apellido: 'Martínez', email: 'sofia@bahiagym.com' },
  { id_usuario: 4, nombre: 'Juan', apellido: 'Pérez', email: 'juan@bahiagym.com' },
];

export const reservasIniciales = [
  { id_reserva: 1, usuario_id: 1, clase_id: 1, fecha_reserva: '2026-11-20', estado: 'confirmada' },
  { id_reserva: 2, usuario_id: 2, clase_id: 2, fecha_reserva: '2026-11-21', estado: 'confirmada' },
  { id_reserva: 3, usuario_id: 3, clase_id: 3, fecha_reserva: '2026-11-22', estado: 'cancelada' },
  { id_reserva: 4, usuario_id: 4, clase_id: 1, fecha_reserva: '2026-11-23', estado: 'confirmada' },
];