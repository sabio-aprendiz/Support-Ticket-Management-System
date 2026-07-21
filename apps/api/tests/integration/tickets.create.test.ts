import { describe, expect, it, beforeEach } from 'vitest';
import request from 'supertest';
import { app, withUser } from '../helpers/app.js';
import { seedFixtures, USER_IDS } from '../helpers/db.js';

describe('POST /api/v1/tickets (AC-1)', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('creates ticket with defaults (AC-1.1)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER)
      .post('/api/v1/tickets')
      .send({ title: 'New issue', description: 'Something broke' })
      .expect(201);

    expect(res.body).toMatchObject({
      title: 'New issue',
      description: 'Something broke',
      status: 'OPEN',
      priority: 'MEDIUM',
      assignedTo: null,
      createdBy: { id: USER_IDS.CUSTOMER },
    });
    expect(res.body.id).toBeDefined();
    expect(res.body.createdAt).toBeDefined();
    expect(res.body.updatedAt).toBeDefined();
  });

  it('creates ticket with custom priority (AC-1.2)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER)
      .post('/api/v1/tickets')
      .send({ title: 'Urgent', description: 'Help', priority: 'HIGH' })
      .expect(201);

    expect(res.body.priority).toBe('HIGH');
  });

  it('rejects empty title (AC-1.3)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER)
      .post('/api/v1/tickets')
      .send({ title: '', description: 'Body' })
      .expect(400);

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: 'title' })]),
    );
  });

  it('rejects title over 200 chars (AC-1.4)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER)
      .post('/api/v1/tickets')
      .send({ title: 'a'.repeat(201), description: 'Body' })
      .expect(400);

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects missing description (AC-1.5)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER)
      .post('/api/v1/tickets')
      .send({ title: 'Title only' })
      .expect(400);

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 401 without auth (AC-1.6)', async () => {
    const res = await request(app)
      .post('/api/v1/tickets')
      .send({ title: 'Test', description: 'Body' })
      .expect(401);

    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
});
