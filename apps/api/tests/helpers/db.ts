import { PrismaClient, Priority, Role, Status } from '@prisma/client';
import bcrypt from 'bcryptjs';

export const prisma = new PrismaClient();

const TEST_PASSWORD_HASH = bcrypt.hashSync('password123', 10);

export async function truncateTables(): Promise<void> {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE comments, tickets, users RESTART IDENTITY CASCADE');
}

export const USER_IDS = {
  ADMIN: 'a0000001-0001-4001-8001-000000000001',
  AGENT: 'a0000002-0002-4002-8002-000000000002',
  AGENT_2: 'a0000003-0003-4003-8003-000000000003',
  CUSTOMER: 'c0000001-0001-4001-8001-000000000001',
  CUSTOMER_2: 'c0000002-0002-4002-8002-000000000002',
} as const;

export async function seedUsers(): Promise<void> {
  await prisma.user.createMany({
    data: [
      {
        id: USER_IDS.ADMIN,
        name: 'Alex Admin',
        email: 'alex.admin@stms.demo',
        passwordHash: TEST_PASSWORD_HASH,
        isActive: true,
        role: Role.ADMIN,
      },
      {
        id: USER_IDS.AGENT,
        name: 'Jordan Agent',
        email: 'jordan.agent@stms.demo',
        passwordHash: TEST_PASSWORD_HASH,
        isActive: true,
        role: Role.AGENT,
      },
      {
        id: USER_IDS.AGENT_2,
        name: 'Riley Agent',
        email: 'riley.agent@stms.demo',
        passwordHash: TEST_PASSWORD_HASH,
        isActive: true,
        role: Role.AGENT,
      },
      {
        id: USER_IDS.CUSTOMER,
        name: 'Sam Customer',
        email: 'sam.customer@stms.demo',
        passwordHash: TEST_PASSWORD_HASH,
        isActive: true,
        role: Role.CUSTOMER,
      },
      {
        id: USER_IDS.CUSTOMER_2,
        name: 'Casey Customer',
        email: 'casey.customer@stms.demo',
        passwordHash: TEST_PASSWORD_HASH,
        isActive: true,
        role: Role.CUSTOMER,
      },
    ],
  });
}

export async function createTicket(overrides: {
  id?: string;
  title?: string;
  description?: string;
  priority?: Priority;
  status?: Status;
  assignedToId?: string | null;
  createdById: string;
  createdAt?: Date;
  updatedAt?: Date;
}) {
  return prisma.ticket.create({
    data: {
      id: overrides.id,
      title: overrides.title ?? 'Test ticket',
      description: overrides.description ?? 'Test description',
      priority: overrides.priority ?? Priority.MEDIUM,
      status: overrides.status ?? Status.OPEN,
      assignedToId: overrides.assignedToId ?? null,
      createdById: overrides.createdById,
      createdAt: overrides.createdAt,
      updatedAt: overrides.updatedAt,
    },
  });
}

export async function seedFixtures(): Promise<void> {
  await seedUsers();
}
