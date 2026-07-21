import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../lib/errors.js';
import { verifyToken } from '../lib/jwt.js';
import { prisma } from '../lib/prisma.js';

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    let userId: string | undefined;

    const authHeader = req.header('Authorization');
    if (authHeader?.startsWith('Bearer ')) {
      userId = verifyToken(authHeader.slice(7));
    } else {
      userId = req.header('X-User-Id') ?? undefined;
    }

    if (!userId) {
      throw new UnauthorizedError('Authentication required');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('Unknown user');
    }

    const { isActive: _isActive, ...safeUser } = user;
    req.user = safeUser;
    next();
  } catch (error) {
    next(error);
  }
}
