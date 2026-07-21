import bcrypt from 'bcryptjs';
import type { LoginInput, RegisterInput } from '@stms/shared';
import { UnauthorizedError } from '../lib/errors.js';
import { signToken } from '../lib/jwt.js';
import { prisma } from '../lib/prisma.js';
import { createRegisteredUser } from './userAccount.service.js';
import type { AuthUser } from '../types/auth.js';

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
} as const;

export class AuthService {
  async login(input: LoginInput): Promise<{ token: string; user: AuthUser }> {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      select: { ...USER_SELECT, passwordHash: true, isActive: true },
    });

    if (!user || !user.isActive || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const { passwordHash: _passwordHash, isActive: _isActive, ...safeUser } = user;
    return {
      token: signToken(user.id),
      user: safeUser,
    };
  }

  async register(input: RegisterInput): Promise<{ token: string; user: AuthUser }> {
    const user = await createRegisteredUser(input);
    return {
      token: signToken(user.id),
      user,
    };
  }

  async getMe(userId: string): Promise<AuthUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { ...USER_SELECT, isActive: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('Unknown user');
    }

    const { isActive: _isActive, ...safeUser } = user;
    return safeUser;
  }
}
