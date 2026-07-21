import type { Role } from '@prisma/client';
import type { ListUsersQuery } from '@stms/shared';
import { ForbiddenError } from '../lib/errors.js';
import { UserRepository } from '../repositories/index.js';
import type { AuthUser } from '../types/auth.js';
import { AuthorizationService } from './authorization.service.js';

export class UserService {
  constructor(
    private readonly userRepo = new UserRepository(),
    private readonly authz = new AuthorizationService(),
  ) {}

  async list(user: AuthUser, query: ListUsersQuery) {
    if (!this.authz.canListUsers(user)) {
      throw new ForbiddenError('Customers cannot list users');
    }

    const users = await this.userRepo.findMany({
      roles: query.role as Role[] | undefined,
    });

    return {
      data: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
      })),
    };
  }
}
