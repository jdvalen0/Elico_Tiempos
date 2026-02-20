import { Router } from 'express';
import { getUsers, getUserById } from '../controllers/users.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

export const usersRoutes = Router();

usersRoutes.use(authenticate);
usersRoutes.get('/', authorize('ADMINISTRADOR', 'DIRECTOR'), getUsers);
usersRoutes.get('/:id', authorize('ADMINISTRADOR', 'DIRECTOR'), getUserById);
