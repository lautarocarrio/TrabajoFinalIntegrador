export const disciplinasMock = [
  { id_disciplina: 1, nombre: 'Cross Training' },
  { id_disciplina: 2, nombre: 'Pilates' },
  { id_disciplina: 3, nombre: 'Funcional' },
  { id_disciplina: 4, nombre: 'Spinning' },
];

export const clasesIniciales = [
  {
    id_clase: 1,
    discipline_id: 1,
    nombre: 'Cross Training Inicial',
    descripcion: 'Clase de alta intensidad para principiantes.',
    duracion_minutos: 60,
    active: true,
  },
  {
    id_clase: 2,
    discipline_id: 2,
    nombre: 'Pilates Reformer',
    descripcion: 'Trabajo de postura y flexibilidad en aparatos.',
    duracion_minutos: 50,
    active: true,
  },
  {
    id_clase: 3,
    discipline_id: 3,
    nombre: 'Functional Training',
    descripcion: 'Entrenamiento funcional enfocado en movimiento global.',
    duracion_minutos: 45,
    active: true,
  },
  {
    id_clase: 4,
    discipline_id: 4,
    nombre: 'Indoor Cycling (Spinning)',
    descripcion: 'Entrenamiento aeróbico sobre bicicleta fija.',
    duracion_minutos: 45,
    active: false,
  },
];