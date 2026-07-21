import { Role, Status } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

const ACTIVE_TICKET_STATUSES = [Status.OPEN, Status.IN_PROGRESS] as const;

export type ReassignStrategy = 'unassign' | 'distribute';

export interface ReassignmentResult {
  strategy: ReassignStrategy;
  ticketsAffected: number;
  ticketsReassigned: number;
  ticketsUnassigned: number;
}

export async function reassignTicketsFromAgent(
  agentId: string,
  strategy: ReassignStrategy,
): Promise<ReassignmentResult> {
  const tickets = await prisma.ticket.findMany({
    where: {
      assignedToId: agentId,
      status: { in: [...ACTIVE_TICKET_STATUSES] },
    },
    orderBy: { updatedAt: 'asc' },
    select: { id: true },
  });

  if (tickets.length === 0) {
    return {
      strategy,
      ticketsAffected: 0,
      ticketsReassigned: 0,
      ticketsUnassigned: 0,
    };
  }

  if (strategy === 'unassign') {
    await prisma.ticket.updateMany({
      where: { id: { in: tickets.map((ticket) => ticket.id) } },
      data: { assignedToId: null },
    });

    return {
      strategy,
      ticketsAffected: tickets.length,
      ticketsReassigned: 0,
      ticketsUnassigned: tickets.length,
    };
  }

  const otherAgents = await prisma.user.findMany({
    where: {
      role: Role.AGENT,
      isActive: true,
      id: { not: agentId },
    },
    orderBy: { name: 'asc' },
    select: { id: true },
  });

  if (otherAgents.length === 0) {
    await prisma.ticket.updateMany({
      where: { id: { in: tickets.map((ticket) => ticket.id) } },
      data: { assignedToId: null },
    });

    return {
      strategy,
      ticketsAffected: tickets.length,
      ticketsReassigned: 0,
      ticketsUnassigned: tickets.length,
    };
  }

  await prisma.$transaction(
    tickets.map((ticket, index) =>
      prisma.ticket.update({
        where: { id: ticket.id },
        data: { assignedToId: otherAgents[index % otherAgents.length].id },
      }),
    ),
  );

  return {
    strategy,
    ticketsAffected: tickets.length,
    ticketsReassigned: tickets.length,
    ticketsUnassigned: 0,
  };
}
