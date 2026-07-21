# Debugging Notes

Issues encountered and resolved during Phases 3–5 of the Support Ticket Management System.

---

## DBG-001 — Invalid UUID Prefixes in Seed Data

### Date
2026-07-21

### Phase
Implementation (Phase 3)

### Problem
Prisma seed failed when ticket/comment IDs used non-UUID prefixes (`t0000001`, `cm000001`).

### Root Cause
PostgreSQL `@db.Uuid` columns require valid UUID v4 format.

### Final Fix
Updated seed IDs to valid UUID prefixes (`b0000001-…`, `d0000001-…`). Documented in `database/seed.sql`.

### Related Files
- `apps/api/prisma/seed.ts`
- `database/seed.sql`

---

## DBG-002 — Prisma Shadow Database Permission

### Date
2026-07-21

### Phase
Implementation (Phase 3)

### Problem
`prisma migrate dev` failed with permission error creating shadow database.

### Root Cause
PostgreSQL user `stms` lacked `CREATEDB` privilege required for Prisma migrate dev shadow DB.

### Final Fix
Grant `CREATEDB` to `stms` user. Documented in `database/setup-notes.md`.

```sql
ALTER USER stms CREATEDB;
```

### Related Files
- `database/setup-notes.md`

---

## DBG-003 — Phase 5 Subagent Resource Exhausted

### Date
2026-07-21

### Phase
Testing (Phase 5)

### Problem
Background subagent for Phase 5 testing failed with `resource_exhausted` before completing deliverables.

### Root Cause
Session/token limits during long-running test + coverage execution.

### Final Fix
Parent agent completed Phase 5 manually: Vitest coverage config, `test:coverage` script, CI workflow, `test-results.md`, and this file.

### Preventive Measure
Commit at end of each phase; keep Phase 5 scope focused (coverage config + docs, not large test rewrites).

### Related Files
- `apps/api/vitest.config.ts`
- `apps/web/vitest.config.ts`
- `packages/shared/vitest.config.ts`
- `.github/workflows/ci.yml`
- `test-results.md`

---

## DBG-004 — API Tests Require Running PostgreSQL

### Date
2026-07-21

### Phase
Testing (Phase 5)

### Problem
`npm test` at workspace root hangs or fails when `stms_test` database is unavailable.

### Root Cause
API integration tests use real Prisma + PostgreSQL (by design per test-strategy.md).

### Final Fix
Document test DB requirement. Frontend tests (`npm run test:web`) run without backend. CI uses PostgreSQL service container.

### Preventive Measure
Run `npm run test:web` for quick frontend-only verification; ensure `stms_test` exists before full suite.

### Related Files
- `database/setup-notes.md`
- `apps/api/tests/globalSetup.ts`
- `.github/workflows/ci.yml`

---

## Issue: Registration returns 500

### Phase
Post-MVP auth implementation

### Problem
`POST /api/v1/auth/register` returns `500 INTERNAL_SERVER_ERROR` with message "An unexpected error occurred".

### Root Cause
Database missing `is_active` column (migration not fully applied) while Prisma schema and code expect it. A stuck `prisma migrate dev` process can hold the advisory lock and block `migrate deploy`.

### Final Fix
1. Run `npm run db:generate`
2. Apply migrations: `cd apps/api && npx prisma migrate deploy`
3. If migrate hangs, stop orphaned `prisma migrate dev` / schema-engine processes and retry
4. As last resort for dev only: `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;`

### Preventive Measure
Follow README installation steps in order; use `migrate deploy` in CI; document `JWT_SECRET` and migration troubleshooting in `database/setup-notes.md`.

### Related Files
- `apps/api/prisma/schema.prisma`
- `apps/api/src/services/userAccount.service.ts`
- `database/setup-notes.md`

---

## Known Limitations (Not Bugs)

| Item | Notes |
|------|-------|
| JWT in localStorage | Suitable for demo; use httpOnly cookies + refresh tokens for production |
| No E2E tests | RTL + Supertest cover AC; browser E2E deferred |
| No real-time updates | Polling/refetch via TanStack Query only |
| Comment immutability | No edit/delete in MVP |
| Agent removal is soft-delete | `isActive: false`; historical tickets/comments preserved |

---

## Verification Steps (Phase 5)

1. `npm install` at repo root
2. Create `stms_test` database (see `database/setup-notes.md`)
3. `npm test` — expect 95 passing
4. `npm run test:coverage` — coverage dirs populated
5. `npm run build` — api + web + shared compile
6. Manual smoke: API on :3001, web on :5173; login, register, role-based ticket views; admin agent management
