import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../utils/prismaClient';
import { createError } from '../middleware/errorHandler';

/**
 * Obtener todos los proyectos
 * @route GET /api/admin/projects
 */
export const getProjects = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const projects = await prisma.projects.findMany({
            include: {
                centers_cost: {
                    select: {
                        id: true,
                        name: true,
                        code: true,
                        is_active: true
                    }
                }
            },
            orderBy: {
                name: 'asc'
            }
        });

        // Mapear snake_case a camelCase para el frontend
        const mappedProjects = projects.map((p: any) => ({
            id: p.id,
            code: p.code,
            name: p.name,
            description: p.description,
            centerCostId: p.center_cost_id,
            startDate: p.start_date,
            endDate: p.end_date,
            isActive: p.is_active,
            centerCost: p.centers_cost ? {
                id: p.centers_cost.id,
                code: p.centers_cost.code,
                name: p.centers_cost.name,
                isActive: p.centers_cost.is_active
            } : null
        }));

        res.json(mappedProjects);
    } catch (error) {
        next(error);
    }
};

/**
 * Obtener todos los centros de costo
 * @route GET /api/admin/centers-cost
 */
export const getCentersCost = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const centersCost = await prisma.centers_cost.findMany({
            orderBy: {
                name: 'asc'
            }
        });

        // Mapear snake_case a camelCase para el frontend
        const mappedCenters = centersCost.map((c: any) => ({
            ...c,
            isActive: c.is_active
        }));

        res.json(mappedCenters);
    } catch (error) {
        next(error);
    }
};

/**
 * Crear un nuevo proyecto
 * @route POST /api/admin/projects
 */
export const createProject = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { code, name, description, center_cost_id, start_date, end_date } = req.body;

        if (!code || !name || !center_cost_id) {
            throw createError('Datos incompletos para crear proyecto', 400);
        }

        const project = await prisma.projects.create({
            data: {
                code,
                name,
                description,
                center_cost_id,
                start_date: start_date ? new Date(start_date) : null,
                end_date: end_date ? new Date(end_date) : null,
                is_active: true
            }
        });

        res.status(201).json(project);
    } catch (error) {
        next(error);
    }
};

/**
 * Crear un centro de costo
 * @route POST /api/admin/centers-cost
 */
export const createCenterCost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { code, name, description } = req.body;

        if (!code || !name) {
            throw createError('Datos incompletos para crear centro de costo', 400);
        }

        const centerCost = await prisma.centers_cost.create({
            data: {
                code,
                name,
                description,
                is_active: true
            }
        });

        res.status(201).json(centerCost);
    } catch (error) {
        next(error);
    }
};

/**
 * Obtener todos los usuarios con sus roles
 * @route GET /api/admin/users
 */
export const getUsers = async (_req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await prisma.users.findMany({
            include: {
                user_roles: {
                    include: {
                        roles: true
                    }
                },
                user_hierarchy_employee: {
                    include: {
                        director: {
                            select: {
                                id: true,
                                first_name: true,
                                last_name: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                last_name: 'asc'
            }
        });

        const mappedUsers = users.map((u: any) => ({
            id: u.id,
            email: u.email,
            firstName: u.first_name,
            lastName: u.last_name,
            employeeId: u.employee_id,
            isActive: u.is_active,
            roles: u.user_roles.map((ur: any) => ur.roles.name),
            director: u.user_hierarchy_employee[0]?.director ? {
                id: u.user_hierarchy_employee[0].director.id,
                name: `${u.user_hierarchy_employee[0].director.first_name} ${u.user_hierarchy_employee[0].director.last_name}`
            } : null
        }));

        res.json(mappedUsers);
    } catch (error) {
        next(error);
    }
};

/**
 * Actualizar jerarquía (Asignar director)
 * @route POST /api/admin/hierarchy
 */
export const updateHierarchy = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { employeeId, directorId } = req.body;

        if (!employeeId) {
            throw createError('ID de empleado es requerido', 400);
        }

        // Eliminar jerarquía previa (un empleado solo tiene un director en este modelo simple)
        await prisma.user_hierarchy.deleteMany({
            where: { employee_id: employeeId }
        });

        // Si se envió un directorId, crear la nueva relación
        if (directorId) {
            const hierarchy = await prisma.user_hierarchy.create({
                data: {
                    employee_id: employeeId,
                    director_id: directorId
                }
            });
            res.json(hierarchy);
        } else {
            res.json({ message: 'Jerarquía eliminada' });
        }
    } catch (error) {
        next(error);
    }
};

/**
 * Crear un nuevo usuario
 * @route POST /api/admin/users
 */
export const createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password, firstName, lastName, employeeId, roles } = req.body;

        if (!email || !password || !firstName || !lastName || !roles || !Array.isArray(roles)) {
            throw createError('Datos incompletos para crear usuario', 400);
        }

        // Verificar si el usuario ya existe
        const existingUser = await prisma.users.findUnique({
            where: { email }
        });

        if (existingUser) {
            throw createError('El email ya está registrado', 400);
        }

        // Hash de contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Crear usuario con sus roles
        const user = await prisma.users.create({
            data: {
                email,
                password_hash: passwordHash,
                first_name: firstName,
                last_name: lastName,
                employee_id: employeeId,
                is_active: true,
                user_roles: {
                    create: await Promise.all(roles.map(async (roleName: string) => {
                        const role = await prisma.roles.findUnique({
                            where: { name: roleName }
                        });
                        if (!role) {
                            throw createError(`Rol no encontrado: ${roleName}`, 400);
                        }
                        return {
                            role_id: role.id
                        };
                    }))
                }
            },
            include: {
                user_roles: {
                    include: {
                        roles: true
                    }
                }
            }
        });

        res.status(201).json({
            id: user.id,
            email: user.email,
            firstName: user.first_name,
            lastName: user.last_name,
            employeeId: user.employee_id,
            isActive: user.is_active,
            roles: user.user_roles.map((ur: any) => ur.roles.name)
        });
    } catch (error) {
        next(error);
    }
};


