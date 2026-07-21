import { describe, expect, it } from 'vitest';
import { ALLOWED_TRANSITIONS, Status, TERMINAL_STATUSES } from './index.js';

describe('ALLOWED_TRANSITIONS', () => {
  it('defines transitions for all non-terminal statuses', () => {
    const nonTerminal = Object.values(Status).filter((s) => !TERMINAL_STATUSES.includes(s));
    for (const status of nonTerminal) {
      expect(ALLOWED_TRANSITIONS[status]).toBeDefined();
      expect(ALLOWED_TRANSITIONS[status].length).toBeGreaterThan(0);
    }
  });

  it('has no outgoing transitions from terminal statuses', () => {
    expect(ALLOWED_TRANSITIONS[Status.CLOSED]).toEqual([]);
    expect(ALLOWED_TRANSITIONS[Status.CANCELLED]).toEqual([]);
  });
});
