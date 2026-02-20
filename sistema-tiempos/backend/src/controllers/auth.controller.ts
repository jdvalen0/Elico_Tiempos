import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import { z } from 'zod';
import prisma from '../utils/prismaClient';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    // Find user
    const user = await prisma.users.findUnique({
      where: { email },
      include: {
        user_roles: {
          include: {
            roles: true
          }
        }
      }
    });

    if (!user || !user.is_active) {
      throw createError('Invalid credentials', 401);
    }

    // Check if account is locked
    if (user.locked_until && user.locked_until > new Date()) {
      throw createError('Account is locked. Please try again later.', 423);
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      // Increment failed attempts
      const failedAttempts = user.failed_login_attempts + 1;
      const maxAttempts = 5;
      const lockDuration = 30 * 60 * 1000; // 30 minutes

      if (failedAttempts >= maxAttempts) {
        await prisma.users.update({
          where: { id: user.id },
          data: {
            failed_login_attempts: failedAttempts,
            locked_until: new Date(Date.now() + lockDuration)
          }
        });
        throw createError('Too many failed attempts. Account locked for 30 minutes.', 423);
      }

      await prisma.users.update({
        where: { id: user.id },
        data: { failed_login_attempts: failedAttempts }
      });

      throw createError('Invalid credentials', 401);
    }

    // Reset failed attempts and update last login
    await prisma.users.update({
      where: { id: user.id },
      data: {
        failed_login_attempts: 0,
        locked_until: null,
        last_login: new Date()
      }
    });

    // Generate tokens
    const roles = user.user_roles.map((ur: any) => ur.roles.name);
    const accessToken = generateAccessToken(user.id, user.email);
    const refreshToken = generateRefreshToken(user.id, user.email);

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        roles
      }
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      throw createError('Refresh token required', 401);
    }

    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) {
      throw createError('JWT refresh secret not configured', 500);
    }

    const decoded = jwt.verify(token, secret) as { userId: string; email: string };

    // Verify user still exists and is active
    const user = await prisma.users.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || !user.is_active) {
      throw createError('Invalid refresh token', 401);
    }

    const newAccessToken = generateAccessToken(user.id, user.email);

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    next(error);
  }
};

export const logout = async (_req: AuthRequest, res: Response, _next: NextFunction) => {
  try {
    // In a stateless JWT system, logout is handled client-side
    // But we can log the action for audit purposes
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    _next(error);
  }
};

export const getCurrentUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not found', 404);
    }

    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        employee_id: true,
        is_active: true,
        user_roles: {
          select: {
            roles: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });

    if (!user) {
      throw createError('User not found', 404);
    }

    res.json({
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

function generateAccessToken(userId: string, email: string): string {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '15m';

  if (!secret) {
    throw createError('JWT secret not configured', 500);
  }

  return jwt.sign({ userId, email }, secret, { expiresIn: expiresIn as any });
}

function generateRefreshToken(userId: string, email: string): string {
  const secret = process.env.JWT_REFRESH_SECRET;
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

  if (!secret) {
    throw createError('JWT refresh secret not configured', 500);
  }

  return jwt.sign({ userId, email }, secret, { expiresIn: expiresIn as any });
}
