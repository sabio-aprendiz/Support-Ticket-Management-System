import { Status } from '@prisma/client';
import { describe, expect, it, beforeEach } from 'vitest';
import { withUser } from '../helpers/app.js';
import { createTicket, seedFixtures, USER_IDS } from '../helpers/db.js';

describe('GET /api/v1/tickets search (AC-3)', () => {
  beforeEach(async () => {
    await seedFixtures();
    await createTicket({
      title: 'Network outage',
      description: 'Internet is down',
      createdById: USER_IDS.CUSTOMER,
    });
    await createTicket({
      title: 'Other issue',
      description: 'VPN connection failed repeatedly',
      createdById: USER_IDS.CUSTOMER,
    });
    await createTicket({
      title: 'Casey network',
      description: 'Network card issue',
      createdById: USER_IDS.CUSTOMER_2,
    });
  });

  it('matches title case-insensitively (AC-3.1)', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/tickets?q=network').expect(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(2);
  });

  it('matches description (AC-3.2)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER).get('/api/v1/tickets?q=vpn').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].description).toContain('VPN');
  });

  it('returns empty for no match (AC-3.3)', async () => {
    const res = await withUser(USER_IDS.AGENT).get('/api/v1/tickets?q=zzznomatch').expect(200);
    expect(res.body.data).toHaveLength(0);
  });

  it('respects customer visibility (AC-3.4)', async () => {
    const res = await withUser(USER_IDS.CUSTOMER).get('/api/v1/tickets?q=network').expect(200);
    expect(res.body.data.every((t: { createdBy: { id: string } }) => t.createdBy.id === USER_IDS.CUSTOMER)).toBe(true);
    expect(res.body.data.some((t: { title: string }) => t.title === 'Casey network')).toBe(false);
  });

  it('combines search with status filter (AC-3.5)', async () => {
    await createTicket({
      title: 'Closed network issue',
      description: 'issue resolved',
      status: Status.CLOSED,
      createdById: USER_IDS.CUSTOMER,
    });

    const res = await withUser(USER_IDS.CUSTOMER)
      .get('/api/v1/tickets?q=issue&status=OPEN')
      .expect(200);

    expect(res.body.data.every((t: { status: string }) => t.status === 'OPEN')).toBe(true);
    expect(res.body.data.some((t: { title: string }) => t.title === 'Closed network issue')).toBe(false);
  });
});
