import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { prisma } from '../lib/prisma.js';

interface JwtPayload {
  userId: string;
  iat: number;
  exp: number;
}

export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('No token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    let payload: JwtPayload;

    try {
      payload = jwt.verify(
        token,
        process.env.JWT_SECRET ?? ''
      ) as JwtPayload;
    } catch {
      throw new AppError('Invalid or expired token.', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, nom: true, role: true },
    });

    if (!user) throw new AppError('User not found.', 401);

    req.user = user;
    next();
  }
);

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) throw new AppError('Not authenticated.', 401);
  if (req.user.role !== 'ADMIN') throw new AppError('Admin access required.', 403);
  next();
};
