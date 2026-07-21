import { describe, expect, it, beforeEach } from 'vitest';
import { withUser } from '../helpers/app.js';
import { createTicket, prisma, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('POST /api/v1/tickets/:id/comments (AC-9)', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('agent adds comment (AC-9.1)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.AGENT)
      .post(`/api/v1/tickets/${ticket.id}/comments`)
      .send({ message: 'Looking into this' })
      .expect(201);

    expect(res.body).toMatchObject({
      message: 'Looking into this',
      createdBy: { id: USER_IDS.AGENT },
    });
    expect(res.body.id).toBeDefined();
    expect(res.body.createdAt).toBeDefined();
  });

  it('customer comments on own ticket (AC-9.2)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.CUSTOMER)
      .post(`/api/v1/tickets/${ticket.id}/comments`)
      .send({ message: 'More details' })
      .expect(201);

    expect(res.body.createdBy.id).toBe(USER_IDS.CUSTOMER);
  });

  it('customer forbidden on others ticket (AC-9.3)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER_2 });
    const res = await withUser(USER_IDS.CUSTOMER)
      .post(`/api/v1/tickets/${ticket.id}/comments`)
      .send({ message: 'Nope' })
      .expect(403);

    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('comments ordered ascending on detail (AC-9.4)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    await prisma.comment.createMany({
      data: [
        {
          ticketId: ticket.id,
          message: 'First',
          createdById: USER_IDS.AGENT,
          createdAt: new Date('2024-01-01'),
        },
        {
          ticketId: ticket.id,
          message: 'Second',
          createdById: USER_IDS.CUSTOMER,
          createdAt: new Date('2024-01-02'),
        },
      ],
    });

    const res = await withUser(USER_IDS.CUSTOMER).get(`/api/v1/tickets/${ticket.id}`).expect(200);
    expect(res.body.comments.map((c: { message: string }) => c.message)).toEqual(['First', 'Second']);
  });

  it('rejects empty message (AC-9.5)', async () => {
    const ticket = await createTicket({ createdById: USER_IDS.CUSTOMER });
    const res = await withUser(USER_IDS.CUSTOMER)
      .post(`/api/v1/tickets/${ticket.id}/comments`)
      .send({ message: '' })
      .expect(400);

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
