-- Reference seed data for Support Ticket Management System
-- Fixed UUIDs for stable test fixtures; passwords set via Prisma seed (password123)
-- Phase 3: canonical seed is apps/api/prisma/seed.ts via Prisma Client
-- Note: Ticket IDs use b000000x prefix, comment IDs use d000000x prefix
--       (valid UUID hex; original t/cm prefixes are not valid for @db.Uuid)

-- ============================================================
-- USERS (5 total: 1 Admin, 2 Agents, 2 Customers)
-- ============================================================

INSERT INTO users (id, name, email, role) VALUES
    ('a0000001-0001-4001-8001-000000000001', 'Alex Admin',    'alex.admin@stms.demo',    'ADMIN'),
    ('a0000002-0002-4002-8002-000000000002', 'Jordan Agent',  'jordan.agent@stms.demo',  'AGENT'),
    ('a0000003-0003-4003-8003-000000000003', 'Riley Agent',   'riley.agent@stms.demo',   'AGENT'),
    ('c0000001-0001-4001-8001-000000000001', 'Sam Customer',  'sam.customer@stms.demo',  'CUSTOMER'),
    ('c0000002-0002-4002-8002-000000000002', 'Casey Customer','casey.customer@stms.demo','CUSTOMER');

-- ============================================================
-- TICKETS (8 total — varied status, priority, assignment)
-- ============================================================

INSERT INTO tickets (id, title, description, priority, status, assigned_to_id, created_by_id, created_at, updated_at) VALUES
    -- Sam's tickets
    ('t0000001-0001-4001-8001-000000000001',
     'Cannot access VPN',
     'VPN connection fails with error code 809 after Windows update. Need remote access for work.',
     'HIGH', 'OPEN', 'a0000002-0002-4002-8002-000000000002',
     'c0000001-0001-4001-8001-000000000001',
     NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 hour'),

    ('t0000002-0002-4002-8002-000000000002',
     'Billing discrepancy on invoice #4521',
     'Charged twice for the monthly subscription. Please review and issue a credit.',
     'MEDIUM', 'IN_PROGRESS', 'a0000003-0003-4003-8003-000000000003',
     'c0000001-0001-4001-8001-000000000001',
     NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 hours'),

    ('t0000003-0003-4003-8003-000000000003',
     'Feature request: dark mode',
     'Would love a dark mode option in the dashboard settings.',
     'LOW', 'RESOLVED', 'a0000002-0002-4002-8002-000000000002',
     'c0000001-0001-4001-8001-000000000001',
     NOW() - INTERVAL '10 days', NOW() - INTERVAL '1 day'),

    ('t0000004-0004-4004-8004-000000000004',
     'Accidental duplicate ticket',
     'Submitted the same issue twice — please cancel this one.',
     'LOW', 'CANCELLED', NULL,
     'c0000001-0001-4001-8001-000000000001',
     NOW() - INTERVAL '7 days', NOW() - INTERVAL '6 days'),

    -- Casey's tickets
    ('t0000005-0005-4005-8005-000000000005',
     'Password reset email not arriving',
     'Tried resetting password three times. No email in inbox or spam folder.',
     'CRITICAL', 'OPEN', NULL,
     'c0000002-0002-4002-8002-000000000002',
     NOW() - INTERVAL '4 hours', NOW() - INTERVAL '4 hours'),

    ('t0000006-0006-4006-8006-000000000006',
     'API rate limit too restrictive',
     'Our integration hits 429 errors during batch sync. Need higher limits or guidance.',
     'HIGH', 'IN_PROGRESS', 'a0000002-0002-4002-8002-000000000002',
     'c0000002-0002-4002-8002-000000000002',
     NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 hours'),

    ('t0000007-0007-4007-8007-000000000007',
     'Export to CSV not working',
     'Clicking Export produces an empty file. Browser: Chrome 125.',
     'MEDIUM', 'CLOSED', 'a0000003-0003-4003-8003-000000000003',
     'c0000002-0002-4002-8002-000000000002',
     NOW() - INTERVAL '14 days', NOW() - INTERVAL '12 days'),

    -- Unassigned open ticket (Sam)
    ('t0000008-0008-4008-8008-000000000008',
     'Mobile app crashes on login',
     'iOS app v2.1 crashes immediately after entering credentials on iPhone 15.',
     'CRITICAL', 'OPEN', NULL,
     'c0000001-0001-4001-8001-000000000001',
     NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '30 minutes');

-- ============================================================
-- COMMENTS (6 total)
-- ============================================================

INSERT INTO comments (id, ticket_id, message, created_by_id, created_at) VALUES
    ('cm000001-0001-4001-8001-000000000001',
     't0000001-0001-4001-8001-000000000001',
     'Thanks for reporting. Can you confirm your Windows version and whether you are on corporate Wi-Fi?',
     'a0000002-0002-4002-8002-000000000002',
     NOW() - INTERVAL '1 day'),

    ('cm000002-0002-4002-8002-000000000002',
     't0000001-0001-4001-8001-000000000001',
     'Windows 11 23H2. Yes, on corporate Wi-Fi. Personal hotspot works fine.',
     'c0000001-0001-4001-8001-000000000001',
     NOW() - INTERVAL '20 hours'),

    ('cm000003-0003-4003-8003-000000000003',
     't0000002-0002-4002-8002-000000000002',
     'I have pulled up your account. I see the duplicate charge — processing a refund now.',
     'a0000003-0003-4003-8003-000000000003',
     NOW() - INTERVAL '2 days'),

    ('cm000004-0004-4004-8004-000000000004',
     't0000006-0006-4006-8006-000000000006',
     'We are reviewing your API usage patterns. Can you share your client ID?',
     'a0000002-0002-4002-8002-000000000002',
     NOW() - INTERVAL '1 day'),

    ('cm000005-0005-4005-8005-000000000005',
     't0000003-0003-4003-8003-000000000003',
     'Dark mode is available in Settings → Appearance. Let us know if you need help finding it.',
     'a0000002-0002-4002-8002-000000000002',
     NOW() - INTERVAL '2 days'),

    ('cm000006-0006-4006-8006-000000000006',
     't0000007-0007-4007-8007-000000000007',
     'Fixed in release 2.0.3. Please confirm the export works on your end.',
     'a0000003-0003-4003-8003-000000000003',
     NOW() - INTERVAL '13 days');

-- ============================================================
-- Prisma seed.ts outline (Phase 3)
-- ============================================================
-- 1. upsert users by id (same UUIDs as above)
-- 2. upsert tickets by id
-- 3. upsert comments by id
-- 4. Log counts on completion
--
-- Demo X-User-Id values:
--   Admin:    a0000001-0001-4001-8001-000000000001
--   Agent:    a0000002-0002-4002-8002-000000000002
--   Customer: c0000001-0001-4001-8001-000000000001
