import { describe, expect, it, beforeEach } from 'vitest';
import request from 'supertest';
import { Role, Status } from '@prisma/client';
import { app, withUser } from '../helpers/app.js';
import { createTicket, prisma, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('User management', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('registers a customer account', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'New Customer',
        email: 'new.customer@stms.demo',
        password: 'password123',
        role: 'CUSTOMER',
      })
      .expect(201);

    expect(res.body.user).toMatchObject({
      name: 'New Customer',
      email: 'new.customer@stms.demo',
      role: 'CUSTOMER',
    });
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('rejects duplicate registration email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Duplicate',
        email: 'sam.customer@stms.demo',
        password: 'password123',
        role: 'CUSTOMER',
      })
      .expect(409);

    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('allows admin to create an agent', async () => {
    const res = await withUser(USER_IDS.ADMIN)
      .post('/api/v1/users/agents')
      .send({
        name: 'Taylor Agent',
        email: 'taylor.agent@stms.demo',
        password: 'password123',
      })
      .expect(201);

    expect(res.body).toMatchObject({
      name: 'Taylor Agent',
      email: 'taylor.agent@stms.demo',
      role: 'AGENT',
    });
  });

  it('distributes open tickets when removing an agent by default', async () => {
    await createTicket({
      createdById: USER_IDS.CUSTOMER,
      assignedToId: USER_IDS.AGENT,
      status: Status.OPEN,
      title: 'Needs reassignment',
    });

    const res = await withUser(USER_IDS.ADMIN)
      .delete(`/api/v1/users/agents/${USER_IDS.AGENT}`)
      .send({ reassignStrategy: 'distribute' })
      .expect(200);

    expect(res.body.reassignment).toMatchObject({
      strategy: 'distribute',
      ticketsAffected: 1,
      ticketsReassigned: 1,
      ticketsUnassigned: 0,
    });

    const removedAgent = await prisma.user.findUnique({ where: { id: USER_IDS.AGENT } });
    expect(removedAgent?.isActive).toBe(false);

    const ticket = await prisma.ticket.findFirst({
      where: { title: 'Needs reassignment' },
    });
    expect(ticket?.assignedToId).toBe(USER_IDS.AGENT_2);
  });

  it('unassigns open tickets when admin chooses unassign strategy', async () => {
    await createTicket({
      createdById: USER_IDS.CUSTOMER,
      assignedToId: USER_IDS.AGENT_2,
      status: Status.IN_PROGRESS,
      title: 'Manual reassignment ticket',
    });

    const res = await withUser(USER_IDS.ADMIN)
      .delete(`/api/v1/users/agents/${USER_IDS.AGENT_2}`)
      .send({ reassignStrategy: 'unassign' })
      .expect(200);

    expect(res.body.reassignment).toMatchObject({
      strategy: 'unassign',
      ticketsAffected: 1,
      ticketsReassigned: 0,
      ticketsUnassigned: 1,
    });

    const ticket = await prisma.ticket.findFirst({
      where: { title: 'Manual reassignment ticket' },
    });
    expect(ticket?.assignedToId).toBeNull();
  });

  it('forbids non-admin agent management', async () => {
    await withUser(USER_IDS.AGENT).get('/api/v1/users/agents').expect(403);
  });
});
