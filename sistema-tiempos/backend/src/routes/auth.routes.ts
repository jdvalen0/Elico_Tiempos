import { Router } from 'express';
import { login, refreshToken, logout, getCurrentUser } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

export const authRoutes = Router();

authRoutes.post('/login', login);
authRoutes.post('/refresh', refreshToken);
authRoutes.post('/logout', authenticate, logout);
authRoutes.get('/me', authenticate, getCurrentUser);
