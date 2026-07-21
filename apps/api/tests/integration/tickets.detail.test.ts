import { describe, expect, it, beforeEach } from 'vitest';
import { withUser } from '../helpers/app.js';
import { createTicket, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('GET /api/v1/tickets/:id (AC-10)', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('returns full detail (AC-10.1)', async () => {
    const ticket = await createTicket({
      title: 'Detail ticket',
      createdById: USER_IDS.CUSTOMER,
      assignedToId: USER_IDS.AGENT,
    });

    const res = await withUser(USER_IDS.AGENT).get(`/api/v1/tickets/${ticket.id}`).expect(200);

    expect(res.body).toMatchObject({
      id: ticket.id,
      title: 'Detail ticket',
      createdBy: expect.objectContaining({ id: USER_IDS.CUSTOMER, role: 'CUSTOMER' }),
      assignedTo: expect.objectContaining({ id: USER_IDS.AGENT, role: 'AGENT' }),
      comments: expect.any(Array),
    });
  });

  it('customer can view own ticket (AC-10.2)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    await withUser(USER_IDS.CUSTOMER).get(`/api/v1/tickets/${ticket.id}`).expect(200);
  });

  it('customer forbidden on others ticket (AC-10.3)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER_2 });
    const res = await withUser(USER_IDS.CUSTOMER).get(`/api/v1/tickets/${ticket.id}`).expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('returns 400 for malformed UUID (AC-10.4)', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/tickets/not-a-uuid').expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 for missing ticket (AC-10.5)', async () => {
    const res = await withUser(USER_IDS.AGENT)
      .get('/api/v1/tickets/00000000-0000-4000-8000-000000000099')
      .expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('GET /api/v1/users (AC-7)', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('lists agents and admins for assignment', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/users?role=AGENT,ADMIN').expect(200);
    expect(res.body.data.length).toBe(3);
    expect(res.body.data.every((u: { role: string }) => u.role === 'AGENT' || u.role === 'ADMIN')).toBe(true);
  });

  it('forbids customer', async () => {
    const res = await withUser(USER_IDS.CUSTOMER).get('/api/v1/users').expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
});
