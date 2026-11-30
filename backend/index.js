import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());


import usuariosRoutes from './src/modules/usuarios/usuarios.routes.js';
import rolesRoutes from './src/modules/roles/roles.routes.js';

app.use('/api/v1/roles', rolesRoutes);
app.use('/api/v1/usuarios', usuariosRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));