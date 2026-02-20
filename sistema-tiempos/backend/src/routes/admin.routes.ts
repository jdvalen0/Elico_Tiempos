import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import {
    getProjects,
    getCentersCost,
    createProject,
    createCenterCost,
    getUsers,
    createUser,
    updateHierarchy
} from '../controllers/admin.controller';

export const adminRoutes = Router();

adminRoutes.use(authenticate);

// Rutas de lectura: Permitidas para todos los roles autenticados (necesario para reportar)
adminRoutes.get('/projects', authorize('ADMINISTRADOR', 'PROFESIONAL', 'DIRECTOR', 'CONTABILIDAD'), getProjects);
adminRoutes.get('/centers-cost', authorize('ADMINISTRADOR', 'PROFESIONAL', 'DIRECTOR', 'CONTABILIDAD'), getCentersCost);
adminRoutes.get('/users', authorize('ADMINISTRADOR'), getUsers);

// Rutas de escritura: Solo ADMINISTRADOR
adminRoutes.post('/projects', authorize('ADMINISTRADOR'), createProject);
adminRoutes.post('/centers-cost', authorize('ADMINISTRADOR'), createCenterCost);
adminRoutes.post('/users', authorize('ADMINISTRADOR'), createUser);
adminRoutes.post('/hierarchy', authorize('ADMINISTRADOR'), updateHierarchy);



// TODO: Implementar el resto de rutas de administración (Usuarios, Roles, etc.)
