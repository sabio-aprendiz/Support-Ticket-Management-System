import { describe, expect, it, beforeEach } from 'vitest';
import request from 'supertest';
import { app, withUser } from '../helpers/app.js';
import { seedFixtures, USER_IDS } from '../helpers/db.js';

describe('Auth', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('logs in with valid credentials and returns a token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'sam.customer@stms.demo', password: 'password123' })
      .expect(200);

    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({
      id: USER_IDS.CUSTOMER,
      email: 'sam.customer@stms.demo',
      role: 'CUSTOMER',
    });
  });

  it('returns 401 for invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'sam.customer@stms.demo', password: 'wrong-password' })
      .expect(401);

    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns current user for bearer token', async () => {
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alex.admin@stms.demo', password: 'password123' })
      .expect(200);

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200);

    expect(res.body).toMatchObject({
      id: USER_IDS.ADMIN,
      email: 'alex.admin@stms.demo',
      role: 'ADMIN',
    });
  });

  it('still accepts X-User-Id for integration tests', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/tickets').expect(200);
    expect(res.body.data).toEqual(expect.any(Array));
  });
});
