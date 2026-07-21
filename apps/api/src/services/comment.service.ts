import { ForbiddenError, NotFoundError } from '../lib/errors.js';
import { CommentRepository, TicketRepository } from '../repositories/index.js';
import type { AuthUser } from '../types/auth.js';
import { AuthorizationService } from './authorization.service.js';

function mapUserSummary(user: { id: string; name: string; email: string; role: string }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export class CommentService {
  constructor(
    private readonly commentRepo = new CommentRepository(),
    private readonly ticketRepo = new TicketRepository(),
    private readonly authz = new AuthorizationService(),
  ) {}

  async create(user: AuthUser, ticketId: string, message: string) {
    const ticket = await this.ticketRepo.findById(ticketId);
    if (!ticket) {
      throw new NotFoundError('Ticket not found');
    }

    if (!this.authz.canViewTicket(user, ticket.createdById)) {
      throw new ForbiddenError('You do not have permission to comment on this ticket');
    }

    const comment = await this.commentRepo.create({
      ticketId,
      message,
      createdById: user.id,
    });

    return {
      id: comment.id,
      message: comment.message,
      createdBy: mapUserSummary(comment.createdBy),
      createdAt: comment.createdAt.toISOString(),
    };
  }
}
