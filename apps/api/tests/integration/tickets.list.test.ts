import { Priority, Status } from '@prisma/client';
import { describe, expect, it, beforeEach } from 'vitest';
import { withUser } from '../helpers/app.js';
import { createTicket, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('GET /api/v1/tickets (AC-2)', () => {
  beforeEach(async () => {
    await seedFixtures();
    await createTicket({
      title: 'Sam ticket 1',
      createdById: USER_IDS.CUSTOMER,
      status: Status.OPEN,
    });
    await createTicket({
      title: 'Sam ticket 2',
      createdById: USER_IDS.CUSTOMER,
      status: Status.IN_PROGRESS,
    });
    await createTicket({
      title: 'Casey ticket',
      createdById: USER_IDS.CUSTOMER_2,
      status: Status.OPEN,
    });
  });

  it('customer sees only own tickets (AC-2.1)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER).get('/api/v1/tickets').expect(200);

    expect(res.body.data).toHaveLength(2);
    expect(res.body.data.every((t: { createdBy: { id: string } }) => t.createdBy.id === USER_IDS.CUSTOMER)).toBe(true);
  });

  it('agent sees all tickets (AC-2.2)', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/tickets').expect(200);
    expect(res.body.data).toHaveLength(3);
  });

  it('admin sees all tickets (AC-2.3)', async () => {
    const res = await withUser(USER_IDS.ADMIN).get('/api/v1/tickets').expect(200);
    expect(res.body.data).toHaveLength(3);
  });

  it('paginates results (AC-2.4)', async () => {
    for (let i = 0; i < 20; i += 1) {
      await createTicket({
        title: `Extra ${i}`,
        createdById: USER_IDS.CUSTOMER,
      });
    }

    const res = await withUser(USER_IDS.CUSTOMER)
      .get('/api/v1/tickets?page=1&limit=20')
      .expect(200);

    expect(res.body.data).toHaveLength(20);
    expect(res.body.meta).toEqual({
      page: 1,
      limit: 20,
      total: 22,
      totalPages: 2,
    });
  });

  it('sorts by updatedAt descending (AC-2.5)', async () => {
    const older = await createTicket({
      title: 'Older',
      createdById: USER_IDS.CUSTOMER,
      updatedAt: new Date('2020-01-01'),
    });
    const newer = await createTicket({
      title: 'Newer',
      createdById: USER_IDS.CUSTOMER,
      updatedAt: new Date('2025-01-01'),
    });

    const res = await withUser(USER_IDS.CUSTOMER).get('/api/v1/tickets').expect(200);
    const ids = res.body.data.map((t: { id: string }) => t.id);
    expect(ids.indexOf(newer.id)).toBeLessThan(ids.indexOf(older.id));
  });
});
