export const Status = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  CANCELLED: 'CANCELLED',
} as const;

export type Status = (typeof Status)[keyof typeof Status];

export const STATUSES = Object.values(Status);

export const TERMINAL_STATUSES: Status[] = [Status.CLOSED, Status.CANCELLED];
