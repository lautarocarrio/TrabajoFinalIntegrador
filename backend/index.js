import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

import rolesRoutes from './src/modules/roles/roles.routes.js';
app.use('/api/v1/roles', rolesRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));