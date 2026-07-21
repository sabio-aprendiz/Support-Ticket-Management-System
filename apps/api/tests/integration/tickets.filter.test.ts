import { Status } from '@prisma/client';
import { describe, expect, it, beforeEach } from 'vitest';
import { withUser } from '../helpers/app.js';
import { createTicket, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('GET /api/v1/tickets filter (AC-4)', () => {
  beforeEach(async () => {
    await seedFixtures();
    await createTicket({ title: 'Open 1', status: Status.OPEN, createdById: USER_IDS.CUSTOMER });
    await createTicket({ title: 'Open 2', status: Status.OPEN, createdById: USER_IDS.CUSTOMER_2 });
    await createTicket({ title: 'In progress', status: Status.IN_PROGRESS, createdById: USER_IDS.CUSTOMER });
    await createTicket({ title: 'Closed', status: Status.CLOSED, createdById: USER_IDS.CUSTOMER });
  });

  it('filters single status (AC-4.1)', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/tickets?status=OPEN').expect(200);
    expect(res.body.data.every((t: { status: string }) => t.status === 'OPEN')).toBe(true);
    expect(res.body.data).toHaveLength(2);
  });

  it('filters multiple statuses (AC-4.2)', async () => {
    const res = await withUser(USER_IDS.AGENT)
      .get('/api/v1/tickets?status=OPEN,IN_PROGRESS')
      .expect(200);

    expect(res.body.data).toHaveLength(3);
  });

  it('rejects invalid status (AC-4.3)', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/tickets?status=INVALID').expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('customer filter respects visibility (AC-4.4)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER).get('/api/v1/tickets?status=OPEN').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].createdBy.id).toBe(USER_IDS.CUSTOMER);
  });
});
