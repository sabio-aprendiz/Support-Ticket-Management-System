import { Priority, Role, Status } from '@prisma/client';
import type { CreateTicketInput, ListTicketsQuery, UpdateTicketInput } from '@stms/shared';
import { ForbiddenError, NotFoundError, ValidationError } from '../lib/errors.js';
import { buildPaginationMeta, getSkip } from '../lib/pagination.js';
import {
  TicketRepository,
  type TicketWithRelations,
  UserRepository,
} from '../repositories/index.js';
import type { AuthUser } from '../types/auth.js';
import { AuthorizationService } from './authorization.service.js';
import { TicketStatusService } from './ticketStatus.service.js';

function mapUserSummary(user: { id: string; name: string; email: string; role: Role }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function mapTicketResponse(ticket: TicketWithRelations) {
  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.status,
    assignedTo: ticket.assignedTo ? mapUserSummary(ticket.assignedTo) : null,
    createdBy: mapUserSummary(ticket.createdBy),
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
  };
}

export class TicketService {
  constructor(
    private readonly ticketRepo = new TicketRepository(),
    private readonly userRepo = new UserRepository(),
    private readonly authz = new AuthorizationService(),
    private readonly statusService = new TicketStatusService(),
  ) {}

  async create(user: AuthUser, input: CreateTicketInput) {
    const ticket = await this.ticketRepo.create({
      title: input.title,
      description: input.description,
      priority: (input.priority as Priority | undefined) ?? Priority.MEDIUM,
      createdById: user.id,
    });

    return mapTicketResponse(ticket);
  }

  async list(user: AuthUser, query: ListTicketsQuery) {
    if (query.assignedTo && !this.authz.canUseAssignedToFilter(user)) {
      throw new ForbiddenError('Customers cannot filter by assignee');
    }

    const filters = {
      createdById: this.authz.canViewAllTickets(user) ? undefined : user.id,
      q: query.q,
      status: query.status as Status[] | undefined,
      priority: query.priority as Priority[] | undefined,
      assignedToId: query.assignedTo,
      skip: getSkip(query.page, query.limit),
      take: query.limit,
    };

    const [tickets, total] = await Promise.all([
      this.ticketRepo.findMany(filters),
      this.ticketRepo.count(filters),
    ]);

    return {
      data: tickets.map(mapTicketResponse),
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getById(user: AuthUser, id: string) {
    const ticket = await this.ticketRepo.findByIdWithComments(id);
    if (!ticket) {
      throw new NotFoundError('Ticket not found');
    }

    if (!this.authz.canViewTicket(user, ticket.createdById)) {
      throw new ForbiddenError('You do not have permission to view this ticket');
    }

    return {
      ...mapTicketResponse(ticket),
      comments: ticket.comments.map((comment) => ({
        id: comment.id,
        message: comment.message,
        createdBy: mapUserSummary(comment.createdBy),
        createdAt: comment.createdAt.toISOString(),
      })),
    };
  }

  async update(user: AuthUser, id: string, input: UpdateTicketInput) {
    const ticket = await this.ticketRepo.findById(id);
    if (!ticket) {
      throw new NotFoundError('Ticket not found');
    }

    if (!this.authz.canUpdateTicketFields(user, ticket.createdById)) {
      throw new ForbiddenError('You do not have permission to update this ticket');
    }

    const updateData: {
      title?: string;
      description?: string;
      priority?: Priority;
      status?: typeof ticket.status;
      assignedToId?: string | null;
    } = {};

    if (input.title !== undefined) {
      updateData.title = input.title;
    }

    if (input.description !== undefined) {
      updateData.description = input.description;
    }

    if (input.priority !== undefined) {
      if (!this.authz.canUpdatePriority(user)) {
        throw new ForbiddenError('Customers cannot change ticket priority');
      }
      updateData.priority = input.priority as Priority;
    }

    if (input.assignedTo !== undefined) {
      if (!this.authz.canUpdateAssignment(user)) {
        throw new ForbiddenError('Customers cannot assign tickets');
      }

      if (input.assignedTo === null) {
        updateData.assignedToId = null;
      } else {
        const assignee = await this.userRepo.findById(input.assignedTo);
        if (!assignee) {
          throw new ValidationError('Request validation failed', [
            { path: 'assignedTo', message: 'Assignee user not found' },
          ]);
        }
        if (assignee.role !== Role.ADMIN && assignee.role !== Role.AGENT) {
          throw new ValidationError('Request validation failed', [
            { path: 'assignedTo', message: 'Assignee must be an agent or admin' },
          ]);
        }
        updateData.assignedToId = input.assignedTo;
      }
    }

    if (input.status !== undefined) {
      const requestedStatus = input.status as typeof ticket.status;
      this.authz.canChangeStatus(user, ticket.createdById, ticket.status, requestedStatus);
      this.statusService.validateTransition(ticket.status, requestedStatus);
      updateData.status = requestedStatus;
    }

    const updated = await this.ticketRepo.update(id, updateData);
    return mapTicketResponse(updated);
  }
}
