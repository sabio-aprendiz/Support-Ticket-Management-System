import { getAllowedTransitions, isValidTransition } from '@stms/shared';
import type { Status as SharedStatus } from '@stms/shared';
import type { Status } from '@prisma/client';
import { InvalidStatusTransitionError } from '../lib/errors.js';

export class TicketStatusService {
  validateTransition(currentStatus: Status, requestedStatus: Status): void {
    if (currentStatus === requestedStatus) {
      return;
    }

    if (!isValidTransition(currentStatus as SharedStatus, requestedStatus as SharedStatus)) {
      const allowed = getAllowedTransitions(currentStatus as SharedStatus);
      throw new InvalidStatusTransitionError(
        `Cannot transition from ${currentStatus} to ${requestedStatus}`,
        {
          currentStatus,
          requestedStatus,
          allowedTransitions: allowed,
        },
      );
    }
  }
}
