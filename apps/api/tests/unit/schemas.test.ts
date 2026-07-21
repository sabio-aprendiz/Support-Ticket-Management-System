import { describe, expect, it } from 'vitest';
import { createTicketSchema, updateTicketSchema, createCommentSchema, listTicketsQuerySchema } from '@stms/shared';

describe('shared Zod schemas', () => {
  it('accepts valid create ticket input', () => {
    const result = createTicketSchema.safeParse({
      title: 'Valid title',
      description: 'Valid description',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty title', () => {
    const result = createTicketSchema.safeParse({
      title: '',
      description: 'Valid description',
    });
    expect(result.success).toBe(false);
  });

  it('rejects title over 200 chars', () => {
    const result = createTicketSchema.safeParse({
      title: 'a'.repeat(201),
      description: 'Valid description',
    });
    expect(result.success).toBe(false);
  });

  it('rejects description over 5000 chars', () => {
    const result = createTicketSchema.safeParse({
      title: 'Valid',
      description: 'a'.repeat(5001),
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty update body', () => {
    const result = updateTicketSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it('rejects empty comment message', () => {
    const result = createCommentSchema.safeParse({ message: '' });
    expect(result.success).toBe(false);
  });

  it('rejects comment message over 2000 chars', () => {
    const result = createCommentSchema.safeParse({ message: 'a'.repeat(2001) });
    expect(result.success).toBe(false);
  });

  it('rejects invalid status filter', () => {
    const result = listTicketsQuerySchema.safeParse({ status: 'INVALID' });
    expect(result.success).toBe(false);
  });

  it('rejects page less than 1', () => {
    const result = listTicketsQuerySchema.safeParse({ page: 0 });
    expect(result.success).toBe(false);
  });

  it('rejects limit over 100', () => {
    const result = listTicketsQuerySchema.safeParse({ limit: 101 });
    expect(result.success).toBe(false);
  });
});
