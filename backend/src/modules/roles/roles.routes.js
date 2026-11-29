import express from 'express';
const router = express.Router();

// Mock de Roles
const rolesMock = [
    { id: 1, nombre: "Administrador", descripcion: "Control total del sistema", estado: "Activo" },
    { id: 2, nombre: "Profesor", descripcion: "Dicta clases y consulta alumnos", estado: "Activo" },
    { id: 3, nombre: "Usuario", descripcion: "Socio del gimnasio", estado: "Activo" }
];

// 1. GET: Listado con paginado y búsqueda
router.get('/', (req, res) => {
    const { page = 1, limit = 10, search = '' } = req.query;
    let filtered = rolesMock.filter(r => r.nombre.toLowerCase().includes(search.toLowerCase()));
    const startIndex = (page - 1) * limit;
    const results = filtered.slice(startIndex, startIndex + parseInt(limit));

    res.status(200).json({
        msg: "ok",
        code: 200,
        data: results,
        meta: { total: filtered.length, page, limit }
    });
});

// 2. GET por ID (Visualización)
router.get('/:id', (req, res) => {
    const rol = rolesMock.find(r => r.id === parseInt(req.params.id));
    if (!rol) return res.status(404).json({ msg: "Rol no encontrado", code: 404 });
    res.status(200).json({ msg: "ok", code: 200, data: rol });
});

// 3. POST (Alta)
router.post('/', (req, res) => {
    const nuevoRol = { id: rolesMock.length + 1, ...req.body };
    rolesMock.push(nuevoRol);
    res.status(201).json({ msg: "Rol creado", code: 201, data: nuevoRol });
});

// 4. PUT (Modificación)
router.put('/:id', (req, res) => {
    const index = rolesMock.findIndex(r => r.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ msg: "Rol no encontrado", code: 404 });
    rolesMock[index] = { ...rolesMock[index], ...req.body };
    res.status(200).json({ msg: "Rol actualizado", code: 200, data: rolesMock[index] });
});

// 5. DELETE (Baja)
router.delete('/:id', (req, res) => {
    const index = rolesMock.findIndex(r => r.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ msg: "Rol no encontrado", code: 404 });
    rolesMock.splice(index, 1);
    res.status(200).json({ msg: "Rol eliminado", code: 200 });
});

// 6. GET (Reporte)
router.get('/reportes/general', (req, res) => {
    const reporteMock = [
        { id_reporte: 1, tipo: "Uso de clases", detalle: "Pilates: 15 inscriptos" },
        { id_reporte: 2, tipo: "Membresías", detalle: "Activas: 45, Inactivas: 5" },
        { id_reporte: 3, tipo: "Asistencias", detalle: "Total mes: 120" }
    ];
    res.status(200).json({ msg: "Reporte generado", code: 200, data: reporteMock });
});

export default router;