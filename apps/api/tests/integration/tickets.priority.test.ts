import { describe, expect, it, beforeEach } from 'vitest';
import { withUser } from '../helpers/app.js';
import { createTicket, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('PATCH /api/v1/tickets/:id priority (AC-8)', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('agent sets critical (AC-8.1)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ priority: 'CRITICAL' })
      .expect(200);

    expect(res.body.priority).toBe('CRITICAL');
  });

  it('admin sets low (AC-8.2)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.ADMIN)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ priority: 'LOW' })
      .expect(200);

    expect(res.body.priority).toBe('LOW');
  });

  it('forbids customer priority change (AC-8.3)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.CUSTOMER)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ priority: 'HIGH' })
      .expect(403);

    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('rejects invalid priority (AC-8.4)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ priority: 'URGENT' })
      .expect(400);

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
