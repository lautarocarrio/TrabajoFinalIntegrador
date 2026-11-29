import express from 'express';
const router = express.Router();

const usuariosMock = [
    { id: 1, nombre: "Jeremías", apellido: "Atala", email: "jeremias@gmail.com", rol: "Administrador", activo: true },
    { id: 2, nombre: "Ana Paula", apellido: "Schechtel", email: "ana@gmail.com", rol: "Profesor", activo: true },
    { id: 3, nombre: "Lautaro", apellido: "Carrio", email: "lauti@gmail.com", rol: "Usuario", activo: false }
];

// Listado con paginado y búsqueda
router.get('/', (req, res) => {
    const { page = 1, limit = 10, search = '' } = req.query;
    let filtered = usuariosMock.filter(u => u.nombre.toLowerCase().includes(search.toLowerCase()));
    const startIndex = (page - 1) * limit;
    const results = filtered.slice(startIndex, startIndex + parseInt(limit));
    
    res.status(200).json({ 
        msg: "ok", 
        code: 200, 
        data: results, 
        meta: { total: filtered.length, page, limit } 
    });
});

// Visualización por ID
router.get('/:id', (req, res) => {
    const user = usuariosMock.find(u => u.id === parseInt(req.params.id));
    if (!user) return res.status(404).json({ msg: "Usuario no encontrado", code: 404 });
    res.status(200).json({ msg: "ok", code: 200, data: user });
});

// POST (Alta)
router.post('/', (req, res) => {
    const nuevoUser = { id: usuariosMock.length + 1, ...req.body };
    usuariosMock.push(nuevoUser);
    res.status(201).json({ msg: "Usuario creado", code: 201, data: nuevoUser });
});

// PUT (Modificación)
router.put('/:id', (req, res) => {
    const index = usuariosMock.findIndex(u => u.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ msg: "Usuario no encontrado", code: 404 });
    usuariosMock[index] = { ...usuariosMock[index], ...req.body };
    res.status(200).json({ msg: "Usuario actualizado", code: 200, data: usuariosMock[index] });
});

// DELETE (Baja)
router.delete('/:id', (req, res) => {
    const index = usuariosMock.findIndex(u => u.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ msg: "Usuario no encontrado", code: 404 });
    usuariosMock.splice(index, 1);
    res.status(200).json({ msg: "Usuario eliminado", code: 200 });
});

export default router;