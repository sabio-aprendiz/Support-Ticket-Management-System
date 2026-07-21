import { Role, Status } from '@prisma/client';
import { ForbiddenError } from '../lib/errors.js';
import type { AuthUser } from '../types/auth.js';

export class AuthorizationService {
  canViewAllTickets(user: AuthUser): boolean {
    return user.role === Role.ADMIN || user.role === Role.AGENT;
  }

  canViewTicket(user: AuthUser, createdById: string): boolean {
    return this.canViewAllTickets(user) || user.id === createdById;
  }

  canUseAssignedToFilter(user: AuthUser): boolean {
    return this.canViewAllTickets(user);
  }

  canListUsers(user: AuthUser): boolean {
    return this.canViewAllTickets(user);
  }

  canManageAgents(user: AuthUser): boolean {
    return user.role === Role.ADMIN;
  }

  canUpdatePriority(user: AuthUser): boolean {
    return user.role === Role.ADMIN || user.role === Role.AGENT;
  }

  canUpdateAssignment(user: AuthUser): boolean {
    return user.role === Role.ADMIN || user.role === Role.AGENT;
  }

  canUpdateTicketFields(user: AuthUser, createdById: string): boolean {
    return this.canViewAllTickets(user) || user.id === createdById;
  }

  canChangeStatus(user: AuthUser, createdById: string, from: Status, to: Status): void {
    if (user.role === Role.ADMIN || user.role === Role.AGENT) {
      return;
    }

    if (user.id !== createdById) {
      throw new ForbiddenError('Customers may only update their own tickets');
    }

    if (from === Status.OPEN && to === Status.CANCELLED) {
      return;
    }

    throw new ForbiddenError('Customers may only cancel their own open tickets');
  }
}
