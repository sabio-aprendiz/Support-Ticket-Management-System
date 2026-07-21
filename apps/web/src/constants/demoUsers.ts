import type { Role } from '@stms/shared';
import type { UserSummary } from '@/types/api';

export interface DemoUser extends UserSummary {
  role: Role;
}

export const DEMO_USERS: DemoUser[] = [
  {
    id: 'a0000001-0001-4001-8001-000000000001',
    name: 'Alex Admin',
    email: 'alex.admin@stms.demo',
    role: 'ADMIN',
  },
  {
    id: 'a0000002-0002-4002-8002-000000000002',
    name: 'Jordan Agent',
    email: 'jordan.agent@stms.demo',
    role: 'AGENT',
  },
  {
    id: 'a0000003-0003-4003-8003-000000000003',
    name: 'Riley Agent',
    email: 'riley.agent@stms.demo',
    role: 'AGENT',
  },
  {
    id: 'c0000001-0001-4001-8001-000000000001',
    name: 'Sam Customer',
    email: 'sam.customer@stms.demo',
    role: 'CUSTOMER',
  },
  {
    id: 'c0000002-0002-4002-8002-000000000002',
    name: 'Casey Customer',
    email: 'casey.customer@stms.demo',
    role: 'CUSTOMER',
  },
];

export const DEFAULT_USER_ID = DEMO_USERS[0].id;
export const AUTH_STORAGE_KEY = 'stms-demo-user-id';
