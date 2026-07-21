import { describe, expect, it, beforeEach } from 'vitest';
import { withUser } from '../helpers/app.js';
import { createTicket, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('PATCH /api/v1/tickets/:id assignment (AC-7)', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('assigns to agent (AC-7.1)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.ADMIN)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ assignedTo: USER_IDS.AGENT })
      .expect(200);

    expect(res.body.assignedTo.id).toBe(USER_IDS.AGENT);
  });

  it('reassigns ticket (AC-7.2)', async () => {
    const ticket = await createTicket({
      createdById: USER_IDS.CUSTOMER,
      assignedToId: USER_IDS.AGENT,
    });
    const res = await withUser(USER_IDS.ADMIN)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ assignedTo: USER_IDS.AGENT_2 })
      .expect(200);

    expect(res.body.assignedTo.id).toBe(USER_IDS.AGENT_2);
  });

  it('unassigns ticket (AC-7.3)', async () => {
    const ticket = await createTicket({
      createdById: USER_IDS.CUSTOMER,
      assignedToId: USER_IDS.AGENT,
    });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ assignedTo: null })
      .expect(200);

    expect(res.body.assignedTo).toBeNull();
  });

  it('forbids customer assignment (AC-7.4)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.CUSTOMER)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ assignedTo: USER_IDS.AGENT })
      .expect(403);

    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('rejects assigning to customer (AC-7.5)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.AGENT)
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ assignedTo: USER_IDS.CUSTOMER_2 })
      .expect(400);

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'assignedTo' }),
      ]),
    );
  });
});
