import { Response, NextFunction } from 'express';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prismaClient';

export const getUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const userRoles = req.user.roles;

    let where: any = {};

    // Directores solo ven su equipo
    if (userRoles.includes('DIRECTOR') && !userRoles.includes('ADMINISTRADOR')) {
      const teamMembers = await prisma.user_hierarchy.findMany({
        where: { director_id: req.user.id },
        select: { employee_id: true }
      });
      const teamIds = teamMembers.map((t: any) => t.employee_id);
      teamIds.push(req.user.id);
      where.id = { in: teamIds };
    }

    const users = await prisma.users.findMany({
      where,
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        employee_id: true,
        is_active: true,
        user_roles: {
          include: {
            roles: true
          }
        }
      }
    });

    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not authenticated', 401);
    }

    const { id } = req.params;

    const user = await prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        employee_id: true,
        is_active: true,
        user_roles: {
          include: {
            roles: true
          }
        }
      }
    });

    if (!user) {
      throw createError('User not found', 404);
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
};
