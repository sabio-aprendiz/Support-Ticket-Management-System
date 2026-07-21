import { Status, type Status as StatusType } from '../enums/status.js';

export const ALLOWED_TRANSITIONS: Record<StatusType, StatusType[]> = {
  [Status.OPEN]: [Status.IN_PROGRESS, Status.CANCELLED],
  [Status.IN_PROGRESS]: [Status.RESOLVED, Status.CANCELLED],
  [Status.RESOLVED]: [Status.CLOSED],
  [Status.CLOSED]: [],
  [Status.CANCELLED]: [],
};

export function getAllowedTransitions(from: StatusType): StatusType[] {
  return ALLOWED_TRANSITIONS[from] ?? [];
}

export function isValidTransition(from: StatusType, to: StatusType): boolean {
  return getAllowedTransitions(from).includes(to);
}
