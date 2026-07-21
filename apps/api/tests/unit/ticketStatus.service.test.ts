import { describe, expect, it } from 'vitest';
import { Status } from '@prisma/client';
import { TicketStatusService } from '../../src/services/ticketStatus.service.js';
import { InvalidStatusTransitionError } from '../../src/lib/errors.js';

describe('TicketStatusService', () => {
  const service = new TicketStatusService();

  const validTransitions: Array<[Status, Status]> = [
    [Status.OPEN, Status.IN_PROGRESS],
    [Status.OPEN, Status.CANCELLED],
    [Status.IN_PROGRESS, Status.RESOLVED],
    [Status.IN_PROGRESS, Status.CANCELLED],
    [Status.RESOLVED, Status.CLOSED],
  ];

  it.each(validTransitions)('allows %s -> %s', (from, to) => {
    expect(() => service.validateTransition(from, to)).not.toThrow();
  });

  const invalidTransitions: Array<[Status, Status]> = [
    [Status.OPEN, Status.RESOLVED],
    [Status.OPEN, Status.CLOSED],
    [Status.IN_PROGRESS, Status.OPEN],
    [Status.CLOSED, Status.OPEN],
    [Status.CANCELLED, Status.IN_PROGRESS],
  ];

  it.each(invalidTransitions)('rejects %s -> %s', (from, to) => {
    expect(() => service.validateTransition(from, to)).toThrow(InvalidStatusTransitionError);
  });

  it('allows same status (no-op)', () => {
    expect(() => service.validateTransition(Status.OPEN, Status.OPEN)).not.toThrow();
  });
});
