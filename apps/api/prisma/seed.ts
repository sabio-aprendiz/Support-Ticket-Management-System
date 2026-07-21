import { PrismaClient, Priority, Role, Status } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'password123';

const users = [
  {
    id: 'a0000001-0001-4001-8001-000000000001',
    name: 'Alex Admin',
    email: 'alex.admin@stms.demo',
    role: Role.ADMIN,
  },
  {
    id: 'a0000002-0002-4002-8002-000000000002',
    name: 'Jordan Agent',
    email: 'jordan.agent@stms.demo',
    role: Role.AGENT,
  },
  {
    id: 'a0000003-0003-4003-8003-000000000003',
    name: 'Riley Agent',
    email: 'riley.agent@stms.demo',
    role: Role.AGENT,
  },
  {
    id: 'c0000001-0001-4001-8001-000000000001',
    name: 'Sam Customer',
    email: 'sam.customer@stms.demo',
    role: Role.CUSTOMER,
  },
  {
    id: 'c0000002-0002-4002-8002-000000000002',
    name: 'Casey Customer',
    email: 'casey.customer@stms.demo',
    role: Role.CUSTOMER,
  },
];

const tickets = [
  {
    id: 'b0000001-0001-4001-8001-000000000001',
    title: 'Cannot access VPN',
    description:
      'VPN connection fails with error code 809 after Windows update. Need remote access for work.',
    priority: Priority.HIGH,
    status: Status.OPEN,
    assignedToId: 'a0000002-0002-4002-8002-000000000002',
    createdById: 'c0000001-0001-4001-8001-000000000001',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
  },
  {
    id: 'b0000002-0002-4002-8002-000000000002',
    title: 'Billing discrepancy on invoice #4521',
    description: 'Charged twice for the monthly subscription. Please review and issue a credit.',
    priority: Priority.MEDIUM,
    status: Status.IN_PROGRESS,
    assignedToId: 'a0000003-0003-4003-8003-000000000003',
    createdById: 'c0000001-0001-4001-8001-000000000001',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
  {
    id: 'b0000003-0003-4003-8003-000000000003',
    title: 'Feature request: dark mode',
    description: 'Would love a dark mode option in the dashboard settings.',
    priority: Priority.LOW,
    status: Status.RESOLVED,
    assignedToId: 'a0000002-0002-4002-8002-000000000002',
    createdById: 'c0000001-0001-4001-8001-000000000001',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'b0000004-0004-4004-8004-000000000004',
    title: 'Accidental duplicate ticket',
    description: 'Submitted the same issue twice — please cancel this one.',
    priority: Priority.LOW,
    status: Status.CANCELLED,
    assignedToId: null,
    createdById: 'c0000001-0001-4001-8001-000000000001',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'b0000005-0005-4005-8005-000000000005',
    title: 'Password reset email not arriving',
    description: 'Tried resetting password three times. No email in inbox or spam folder.',
    priority: Priority.CRITICAL,
    status: Status.OPEN,
    assignedToId: null,
    createdById: 'c0000002-0002-4002-8002-000000000002',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: 'b0000006-0006-4006-8006-000000000006',
    title: 'API rate limit too restrictive',
    description:
      'Our integration hits 429 errors during batch sync. Need higher limits or guidance.',
    priority: Priority.HIGH,
    status: Status.IN_PROGRESS,
    assignedToId: 'a0000002-0002-4002-8002-000000000002',
    createdById: 'c0000002-0002-4002-8002-000000000002',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'b0000007-0007-4007-8007-000000000007',
    title: 'Export to CSV not working',
    description: 'Clicking Export produces an empty file. Browser: Chrome 125.',
    priority: Priority.MEDIUM,
    status: Status.CLOSED,
    assignedToId: 'a0000003-0003-4003-8003-000000000003',
    createdById: 'c0000002-0002-4002-8002-000000000002',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'b0000008-0008-4008-8008-000000000008',
    title: 'Mobile app crashes on login',
    description: 'iOS app v2.1 crashes immediately after entering credentials on iPhone 15.',
    priority: Priority.CRITICAL,
    status: Status.OPEN,
    assignedToId: null,
    createdById: 'c0000001-0001-4001-8001-000000000001',
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000),
  },
];

const comments = [
  {
    id: 'd0000001-0001-4001-8001-000000000001',
    ticketId: 'b0000001-0001-4001-8001-000000000001',
    message:
      'Thanks for reporting. Can you confirm your Windows version and whether you are on corporate Wi-Fi?',
    createdById: 'a0000002-0002-4002-8002-000000000002',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'd0000002-0002-4002-8002-000000000002',
    ticketId: 'b0000001-0001-4001-8001-000000000001',
    message: 'Windows 11 23H2. Yes, on corporate Wi-Fi. Personal hotspot works fine.',
    createdById: 'c0000001-0001-4001-8001-000000000001',
    createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
  },
  {
    id: 'd0000003-0003-4003-8003-000000000003',
    ticketId: 'b0000002-0002-4002-8002-000000000002',
    message: 'I have pulled up your account. I see the duplicate charge — processing a refund now.',
    createdById: 'a0000003-0003-4003-8003-000000000003',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'd0000004-0004-4004-8004-000000000004',
    ticketId: 'b0000006-0006-4006-8006-000000000006',
    message: 'We are reviewing your API usage patterns. Can you share your client ID?',
    createdById: 'a0000002-0002-4002-8002-000000000002',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'd0000005-0005-4005-8005-000000000005',
    ticketId: 'b0000003-0003-4003-8003-000000000003',
    message: 'Dark mode is available in Settings → Appearance. Let us know if you need help finding it.',
    createdById: 'a0000002-0002-4002-8002-000000000002',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'd0000006-0006-4006-8006-000000000006',
    ticketId: 'b0000007-0007-4007-8007-000000000007',
    message: 'Fixed in release 2.0.3. Please confirm the export works on your end.',
    createdById: 'a0000003-0003-4003-8003-000000000003',
    createdAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000),
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const user of users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: { ...user, passwordHash, isActive: true },
      create: { ...user, passwordHash, isActive: true },
    });
  }

  for (const ticket of tickets) {
    await prisma.ticket.upsert({
      where: { id: ticket.id },
      update: ticket,
      create: ticket,
    });
  }

  for (const comment of comments) {
    await prisma.comment.upsert({
      where: { id: comment.id },
      update: comment,
      create: comment,
    });
  }

  console.log(`Seeded ${users.length} users, ${tickets.length} tickets, ${comments.length} comments`);
  console.log(`Demo password for all users: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
