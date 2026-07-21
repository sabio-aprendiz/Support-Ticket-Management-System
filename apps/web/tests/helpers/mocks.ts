import type { Priority, Status } from '@stms/shared';
import type { TicketDetailResponse, TicketResponse } from '@/types/api';

export const mockAdmin = {
  id: 'a0000001-0001-4001-8001-000000000001',
  name: 'Alex Admin',
  email: 'alex.admin@stms.demo',
  role: 'ADMIN' as const,
};

export const mockAgent = {
  id: 'a0000002-0002-4002-8002-000000000002',
  name: 'Jordan Agent',
  email: 'jordan.agent@stms.demo',
  role: 'AGENT' as const,
};

export const mockCustomer = {
  id: 'c0000001-0001-4001-8001-000000000001',
  name: 'Sam Customer',
  email: 'sam.customer@stms.demo',
  role: 'CUSTOMER' as const,
};

export function createMockTicket(overrides: Partial<TicketResponse> = {}): TicketResponse {
  return {
    id: 'b0000001-0001-4001-8001-000000000001',
    title: 'Cannot access VPN',
    description: 'VPN connection fails after update.',
    priority: 'HIGH' as Priority,
    status: 'OPEN' as Status,
    assignedTo: mockAgent,
    createdBy: mockCustomer,
    createdAt: '2026-07-20T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
    ...overrides,
  };
}

export function createMockTicketDetail(
  overrides: Partial<TicketDetailResponse> = {},
): TicketDetailResponse {
  return {
    ...createMockTicket(),
    comments: [],
    ...overrides,
  };
}
