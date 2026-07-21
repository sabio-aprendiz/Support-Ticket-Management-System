import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.header('X-User-Id');

    if (!userId) {
      throw new UnauthorizedError('Missing X-User-Id header');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      throw new UnauthorizedError('Unknown user');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
