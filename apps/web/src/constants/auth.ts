import type { Role } from '@stms/shared';

export const TOKEN_STORAGE_KEY = 'stms-auth-token';
export const DEMO_PASSWORD = 'password123';

export interface DemoAccount {
  name: string;
  email: string;
  role: Role;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { name: 'Alex Admin', email: 'alex.admin@stms.demo', role: 'ADMIN' },
  { name: 'Jordan Agent', email: 'jordan.agent@stms.demo', role: 'AGENT' },
  { name: 'Riley Agent', email: 'riley.agent@stms.demo', role: 'AGENT' },
  { name: 'Sam Customer', email: 'sam.customer@stms.demo', role: 'CUSTOMER' },
  { name: 'Casey Customer', email: 'casey.customer@stms.demo', role: 'CUSTOMER' },
];
