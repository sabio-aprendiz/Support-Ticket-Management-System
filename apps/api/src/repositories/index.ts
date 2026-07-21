import type { Priority, Prisma, Role, Status } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

const userSummarySelect = {
  id: true,
  name: true,
  email: true,
  role: true,
} as const;

export const ticketInclude = {
  createdBy: { select: userSummarySelect },
  assignedTo: { select: userSummarySelect },
} as const;

export type TicketWithRelations = Prisma.TicketGetPayload<{ include: typeof ticketInclude }>;

export interface ListTicketsFilters {
  createdById?: string;
  q?: string;
  status?: Status[];
  priority?: Priority[];
  assignedToId?: string;
  skip: number;
  take: number;
}

export class UserRepository {
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: userSummarySelect,
    });
  }

  async findMany(filters?: { roles?: Role[]; activeOnly?: boolean }) {
    return prisma.user.findMany({
      where: {
        ...(filters?.roles ? { role: { in: filters.roles } } : {}),
        ...(filters?.activeOnly !== false ? { isActive: true } : {}),
      },
      select: userSummarySelect,
      orderBy: { name: 'asc' },
    });
  }
}

export class TicketRepository {
  async create(data: {
    title: string;
    description: string;
    priority: Priority;
    createdById: string;
  }): Promise<TicketWithRelations> {
    return prisma.ticket.create({
      data,
      include: ticketInclude,
    });
  }

  async findById(id: string): Promise<TicketWithRelations | null> {
    return prisma.ticket.findUnique({
      where: { id },
      include: ticketInclude,
    });
  }

  async findByIdWithComments(id: string) {
    return prisma.ticket.findUnique({
      where: { id },
      include: {
        ...ticketInclude,
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            createdBy: { select: userSummarySelect },
          },
        },
      },
    });
  }

  async update(id: string, data: Prisma.TicketUpdateInput): Promise<TicketWithRelations> {
    return prisma.ticket.update({
      where: { id },
      data,
      include: ticketInclude,
    });
  }

  async count(filters: Omit<ListTicketsFilters, 'skip' | 'take'>): Promise<number> {
    return prisma.ticket.count({ where: this.buildWhere(filters) });
  }

  async findMany(filters: ListTicketsFilters): Promise<TicketWithRelations[]> {
    const { skip, take, ...rest } = filters;
    return prisma.ticket.findMany({
      where: this.buildWhere(rest),
      include: ticketInclude,
      orderBy: { updatedAt: 'desc' },
      skip,
      take,
    });
  }

  private buildWhere(filters: Omit<ListTicketsFilters, 'skip' | 'take'>): Prisma.TicketWhereInput {
    const where: Prisma.TicketWhereInput = {};

    if (filters.createdById) {
      where.createdById = filters.createdById;
    }

    if (filters.status?.length) {
      where.status = { in: filters.status };
    }

    if (filters.priority?.length) {
      where.priority = { in: filters.priority };
    }

    if (filters.assignedToId) {
      where.assignedToId = filters.assignedToId;
    }

    if (filters.q) {
      where.OR = [
        { title: { contains: filters.q, mode: 'insensitive' } },
        { description: { contains: filters.q, mode: 'insensitive' } },
      ];
    }

    return where;
  }
}

export class CommentRepository {
  async create(data: { ticketId: string; message: string; createdById: string }) {
    return prisma.comment.create({
      data,
      include: {
        createdBy: { select: userSummarySelect },
      },
    });
  }
}
