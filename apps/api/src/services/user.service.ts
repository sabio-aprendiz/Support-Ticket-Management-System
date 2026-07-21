import { Role } from '@prisma/client';
import type { CreateAgentInput, ListUsersQuery, RemoveAgentInput } from '@stms/shared';
import { ForbiddenError, NotFoundError, ValidationError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import { UserRepository } from '../repositories/index.js';
import type { AuthUser } from '../types/auth.js';
import { reassignTicketsFromAgent } from './agentTicketReassignment.service.js';
import { AuthorizationService } from './authorization.service.js';
import { createAgentAccount } from './userAccount.service.js';

function mapUserSummary(user: {
  id: string;
  name: string;
  email: string;
  role: Role;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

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
      activeOnly: true,
    });

    return {
      data: users.map(mapUserSummary),
    };
  }

  async listAgents(user: AuthUser) {
    if (!this.authz.canManageAgents(user)) {
      throw new ForbiddenError('Only admins can manage agents');
    }

    const agents = await this.userRepo.findMany({
      roles: [Role.AGENT],
      activeOnly: true,
    });

    return {
      data: agents.map(mapUserSummary),
    };
  }

  async createAgent(user: AuthUser, input: CreateAgentInput) {
    if (!this.authz.canManageAgents(user)) {
      throw new ForbiddenError('Only admins can create agents');
    }

    const agent = await createAgentAccount(input);
    return mapUserSummary(agent);
  }

  async removeAgent(user: AuthUser, agentId: string, input: RemoveAgentInput) {
    if (!this.authz.canManageAgents(user)) {
      throw new ForbiddenError('Only admins can remove agents');
    }

    if (agentId === user.id) {
      throw new ValidationError('Request validation failed', [
        { path: 'id', message: 'You cannot remove your own account' },
      ]);
    }

    const agent = await prisma.user.findUnique({
      where: { id: agentId },
      select: { id: true, role: true, isActive: true },
    });

    if (!agent || agent.role !== Role.AGENT) {
      throw new NotFoundError('Agent not found');
    }

    if (!agent.isActive) {
      throw new ValidationError('Request validation failed', [
        { path: 'id', message: 'Agent is already inactive' },
      ]);
    }

    const reassignment = await reassignTicketsFromAgent(agentId, input.reassignStrategy);

    await prisma.user.update({
      where: { id: agentId },
      data: { isActive: false },
    });

    return {
      removedAgentId: agentId,
      reassignment,
    };
  }
}
