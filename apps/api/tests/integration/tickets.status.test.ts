import { Status } from '@prisma/client';
import { describe, expect, it, beforeEach } from 'vitest';
import { withUser } from '../helpers/app.js';
import { createTicket, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('PATCH /api/v1/tickets/:id status (AC-5, AC-6)', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  async function createOpenTicket(createdById = USER_IDS.CUSTOMER) {
    return createTicket({ title: 'Status test', createdById, status: Status.OPEN });
  }

  it('OPEN -> IN_PROGRESS (AC-5.1)', async () => {
    const ticket = await createOpenTicket();
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'IN_PROGRESS' })
      .expect(200);

    expect(res.body.status).toBe('IN_PROGRESS');
  });

  it('IN_PROGRESS -> RESOLVED (AC-5.2)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER, status: Status.IN_PROGRESS });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'RESOLVED' })
      .expect(200);

    expect(res.body.status).toBe('RESOLVED');
  });

  it('RESOLVED -> CLOSED (AC-5.3)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER, status: Status.RESOLVED });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'CLOSED' })
      .expect(200);

    expect(res.body.status).toBe('CLOSED');
  });

  it('OPEN -> CANCELLED by agent (AC-5.4)', async () => {
    const ticket = await createOpenTicket();
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'CANCELLED' })
      .expect(200);

    expect(res.body.status).toBe('CANCELLED');
  });

  it('IN_PROGRESS -> CANCELLED (AC-5.5)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER, status: Status.IN_PROGRESS });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'CANCELLED' })
      .expect(200);

    expect(res.body.status).toBe('CANCELLED');
  });

  it('customer cancels own open ticket (AC-5.6)', async () => {
    const ticket = await createOpenTicket();
    const res = await withUser(USER_IDS.CUSTOMER)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'CANCELLED' })
      .expect(200);

    expect(res.body.status).toBe('CANCELLED');
  });

  it('rejects OPEN -> RESOLVED (AC-6.1)', async () => {
    const ticket = await createOpenTicket();
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'RESOLVED' })
      .expect(422);

    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
    expect(res.body.error.details.allowedTransitions).toEqual(['IN_PROGRESS', 'CANCELLED']);
  });

  it('rejects OPEN -> CLOSED (AC-6.2)', async () => {
    const ticket = await createOpenTicket();
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'CLOSED' })
      .expect(422);

    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('rejects IN_PROGRESS -> OPEN (AC-6.3)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER, status: Status.IN_PROGRESS });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'OPEN' })
      .expect(422);

    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('rejects CLOSED -> OPEN (AC-6.4)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER, status: Status.CLOSED });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'OPEN' })
      .expect(422);

    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('rejects CANCELLED -> IN_PROGRESS (AC-6.5)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER, status: Status.CANCELLED });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'IN_PROGRESS' })
      .expect(422);

    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('customer cannot OPEN -> IN_PROGRESS (AC-6.6)', async () => {
    const ticket = await createOpenTicket();
    const res = await withUser(USER_IDS.CUSTOMER)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ status: 'IN_PROGRESS' })
      .expect(403);

    expect(res.body.error.code).toBe('FORBIDDEN');
  });
});
