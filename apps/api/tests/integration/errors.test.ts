import { describe, expect, it, beforeEach } from 'vitest';
import request from 'supertest';
import { app, withUser } from '../helpers/app.js';
import { createTicket, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('Error handling (AC-11)', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('returns 404 for missing ticket on GET (AC-11.1)', async () => {
    const res = await withUser(USER_IDS.AGENT)
      .get('/api/v1/tickets/00000000-0000-4000-8000-000000000099')
      .expect(404);

    expect(res.body.error).toMatchObject({ code: 'NOT_FOUND', message: expect.any(String) });
  });

  it('returns 404 for missing ticket on PATCH (AC-11.1)', async () => {
    const res = await withUser(USER_IDS.AGENT)
      .patch('/api/v1/tickets/00000000-0000-4000-8000-000000000099')
      .send({ title: 'Nope' })
      .expect(404);

    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 400 for malformed UUID (AC-11.2)', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/tickets/bad-id').expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 401 without header (AC-11.3)', async () => {
    const res = await request(app).get('/api/v1/tickets').expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 401 for unknown user (AC-11.4)', async () => {
    const res = await withUser('00000000-0000-4000-8000-000000000099')
      .get('/api/v1/tickets')
      .expect(401);

    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 403 for customer on others ticket (AC-11.5)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER_2 });
    const res = await withUser(USER_IDS.CUSTOMER).get(`/api/v1/tickets/${ticket.id}`).expect(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('error responses have consistent shape (AC-11.6)', async () => {
    const responses = await Promise.all([
      request(app).get('/api/v1/tickets'),
      withUser(USER_IDS.AGENT).get('/api/v1/tickets/not-a-uuid'),
      withUser(USER_IDS.AGENT).get('/api/v1/tickets/00000000-0000-4000-8000-000000000099'),
    ]);

    for (const res of responses) {
      expect(res.body.error).toBeDefined();
      expect(res.body.error.code).toEqual(expect.any(String));
      expect(res.body.error.message).toEqual(expect.any(String));
    }
  });
});
