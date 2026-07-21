# Test Strategy

**Phase:** 2 — Architecture & Database Design  
**Version:** 1.0  
**Date:** 2026-07-21  
**Status:** Complete

Testing approach for backend API, state machine, RBAC, and frontend components. Targets [acceptance-criteria.md](./acceptance-criteria.md) AC-1 through AC-14.

> **Auth tests:** Integration suite includes `auth.test.ts` (login, register, `/auth/me`) and `users.management.test.ts` (admin agent CRUD, ticket reassignment). Tests authenticate via `X-User-Id` helper; production uses JWT.

---

## 1. Test Pyramid

```mermaid
flowchart TB
  subgraph pyramid [Test Pyramid]
    E2E["E2E (optional, post-MVP)"]
    INT["Integration / API (Supertest)"]
    COMP["Component (RTL)"]
    UNIT["Unit (Services, utils, Zod)"]
  end

  E2E -.->|few| INT
  INT -->|moderate| COMP
  COMP --> UNIT
  UNIT -->|many| base[Fast, isolated]
```

| Layer | Tool | Scope | Count Target |
|-------|------|-------|--------------|
| **Unit** | Vitest | `TicketStatusService`, Zod schemas, pagination helpers | ~30 tests |
| **Integration** | Vitest + Supertest | Full HTTP request/response against test DB | ~60 tests |
| **Component** | Vitest + RTL | List, detail, forms, role visibility | ~20 tests |
| **E2E** | — | Deferred post-MVP | 0 |

---

## 2. Backend Testing (`apps/api`)

### 2.1 Setup

```
apps/api/tests/
├── setup.ts              # Global: connect test DB, beforeAll/afterAll
├── helpers/
│   ├── app.ts            # createApp() for Supertest
│   ├── db.ts             # truncateTables(), seedFixtures()
│   └── auth.ts           # withUser(userId) header helper
├── integration/
│   ├── tickets.create.test.ts    # AC-1
│   ├── tickets.list.test.ts      # AC-2
│   ├── tickets.search.test.ts    # AC-3
│   ├── tickets.filter.test.ts    # AC-4
│   ├── tickets.status.test.ts    # AC-5, AC-6
│   ├── tickets.assign.test.ts    # AC-7
│   ├── tickets.priority.test.ts  # AC-8
│   ├── comments.test.ts          # AC-9
│   ├── tickets.detail.test.ts    # AC-10
│   └── errors.test.ts            # AC-11
└── unit/
    ├── ticketStatus.service.test.ts
    └── schemas.test.ts
```

### 2.2 Test Database Isolation

| Concern | Approach |
|---------|----------|
| Separate DB | `stms_test` database (see [database/setup-notes.md](./database/setup-notes.md)) |
| Env | `DATABASE_URL` set in `vitest.config.ts` or `.env.test` |
| Per-suite reset | `truncateTables()` in `beforeEach` — truncate `comments`, `tickets`, `users` (CASCADE order) |
| Fixtures | `seedFixtures()` inserts minimal users + tickets per test file or shared `beforeEach` |
| Migrations | `prisma migrate deploy` in `globalSetup` before test run |
| Parallelism | Run integration tests sequentially (`pool: forks`, `fileParallelism: false`) to avoid DB races |

### 2.3 Supertest Pattern

```typescript
// Conceptual example — implemented Phase 3
const res = await request(app)
  .post('/api/v1/tickets')
  .set('X-User-Id', CUSTOMER_ID)
  .send({ title: 'Test', description: 'Body' })
  .expect(201);

expect(res.body.status).toBe('OPEN');
```

### 2.4 State Machine Test Suite

Dedicated file: `tests/integration/tickets.status.test.ts` + unit `ticketStatus.service.test.ts`.

**Valid transitions (AC-5):** Parameterized test for each allowed transition × role (Agent, Admin, Customer where applicable).

| From | To | Roles |
|------|-----|-------|
| OPEN | IN_PROGRESS | Agent, Admin |
| OPEN | CANCELLED | Agent, Admin, Customer (own) |
| IN_PROGRESS | RESOLVED | Agent, Admin |
| IN_PROGRESS | CANCELLED | Agent, Admin |
| RESOLVED | CLOSED | Agent, Admin |

**Invalid transitions (AC-6):** Parameterized test matrix:

| From | To | Expected |
|------|-----|----------|
| OPEN | RESOLVED | 422 |
| OPEN | CLOSED | 422 |
| IN_PROGRESS | OPEN | 422 |
| CLOSED | OPEN | 422 |
| CANCELLED | IN_PROGRESS | 422 |
| OPEN | IN_PROGRESS | 403 (Customer) |

**Error shape assertion:** Verify `error.code`, `error.message`, and `error.details.allowedTransitions`.

### 2.5 RBAC Test Suite

| Test File | AC | Key Scenarios |
|-----------|-----|---------------|
| `tickets.list.test.ts` | AC-2 | Customer sees own only; Agent/Admin see all |
| `tickets.assign.test.ts` | AC-7 | Assign, reassign, unassign; customer forbidden; invalid assignee role |
| `tickets.priority.test.ts` | AC-8 | Agent/Admin can set; customer forbidden |
| `comments.test.ts` | AC-9 | Customer on own vs other's ticket |
| `tickets.detail.test.ts` | AC-10 | Full nested response; 403/404 cases |

### 2.6 Validation Test Suite

`tests/unit/schemas.test.ts` — Zod boundary tests:

- Title: empty, 1 char, 200 chars, 201 chars
- Description: empty, 5000 chars, 5001 chars
- Comment message: empty, 2000 chars, 2001 chars
- Query params: invalid status enum, page < 1, limit > 100

---

## 3. Frontend Testing (`apps/web`)

### 3.1 Setup

```
apps/web/tests/
├── setup.ts              # @testing-library/jest-dom, cleanup
├── helpers/
│   ├── render.tsx        # Wrapper with QueryClient, Router, UserContext, Theme
│   └── mocks.ts          # Mock API responses
└── components/
    ├── TicketList.test.tsx
    ├── TicketForm.test.tsx
    ├── TicketDetail.test.tsx
    └── RoleVisibility.test.tsx
```

### 3.2 Approach

- **No real API calls** — mock TanStack Query hooks or MSW (optional; hook mocking preferred for simplicity).
- **RTL queries:** `screen.getByRole`, `getByLabelText`, `findByText`.
- **User events:** `@testing-library/user-event` for form interactions.

### 3.3 Component Test Matrix

| Component | AC | Scenarios |
|-----------|-----|-----------|
| `TicketList` | AC-12.1–12.3 | Loading skeleton, empty state, error alert with retry |
| `TicketForm` | AC-12.4–12.5 | Client validation errors; server error field mapping |
| `TicketDetail` | AC-12.6–12.8 | Status 422 snackbar; hidden assign/priority for customer; confirm dialog on cancel |
| `RoleVisibility` | AC-12.7 | Assignee filter hidden for customer; visible for agent |

---

## 4. Shared Package Testing

`packages/shared` — unit tests for Zod schemas and `ALLOWED_TRANSITIONS` constant:

- Schema parse success/failure cases
- Transition map completeness (every non-terminal status has defined transitions)

---

## 5. Coverage Targets

| Package | Lines | Branches | Rationale |
|---------|-------|----------|-----------|
| `apps/api` services + middleware | ≥ 85% | ≥ 80% | Business logic critical path |
| `apps/api` repositories | ≥ 70% | — | Thin Prisma wrappers |
| `apps/web` components | ≥ 70% | ≥ 65% | Key UX paths |
| `packages/shared` | ≥ 90% | ≥ 85% | Shared validation |

Coverage reported via Vitest `coverage` provider (`v8`). Artifacts written to `coverage/` per package; summarized in [test-results.md](./test-results.md) during Phase 5.

---

## 6. CI Script Approach

Root `package.json` (Phase 3):

```json
{
  "scripts": {
    "test": "npm run test --workspaces --if-present",
    "test:ci": "npm run test:ci --workspaces --if-present"
  }
}
```

Per-package `test:ci`:

```bash
# apps/api
vitest run --coverage

# apps/web
vitest run --coverage
```

**CI pipeline (planned):**

1. `npm ci`
2. Start PostgreSQL service (or use service container)
3. `npx prisma migrate deploy` against `stms_test`
4. `npm run test:ci` at workspace root
5. Upload coverage artifacts

---

## 7. Acceptance Criteria Test Mapping

| AC | Test Layer | Test File(s) |
|----|------------|--------------|
| **AC-1** | Integration | `tickets.create.test.ts` |
| **AC-2** | Integration | `tickets.list.test.ts` |
| **AC-3** | Integration | `tickets.search.test.ts` |
| **AC-4** | Integration | `tickets.filter.test.ts` |
| **AC-5** | Integration + Unit | `tickets.status.test.ts`, `ticketStatus.service.test.ts` |
| **AC-6** | Integration + Unit | `tickets.status.test.ts`, `ticketStatus.service.test.ts` |
| **AC-7** | Integration | `tickets.assign.test.ts` |
| **AC-8** | Integration | `tickets.priority.test.ts` |
| **AC-9** | Integration | `comments.test.ts` |
| **AC-10** | Integration | `tickets.detail.test.ts` |
| **AC-11** | Integration | `errors.test.ts` |
| **AC-12** | Component | `TicketList.test.tsx`, `TicketForm.test.tsx`, `TicketDetail.test.tsx`, `RoleVisibility.test.tsx` |
| **AC-13** | All | Full suite green; coverage artifacts |
| **AC-14** | Manual | Documentation checklist (Phase 6) |

---

## 8. Test Fixtures (Seed IDs)

Reuse fixed UUIDs from [database/seed.sql](./database/seed.sql):

| Role | ID |
|------|-----|
| ADMIN | `a0000001-0001-4001-8001-000000000001` |
| AGENT | `a0000002-0002-4002-8002-000000000002` |
| CUSTOMER | `c0000001-0001-4001-8001-000000000001` |
| CUSTOMER (other) | `c0000002-0002-4002-8002-000000000002` |

Integration tests seed these users in `beforeEach` and create tickets with known states for transition tests.

---

## 9. Deferred to Phase 5

- Actual test file implementation
- Coverage report in `test-results.md`
- CI workflow YAML (GitHub Actions)
- E2E tests with Playwright/Cypress

---

## Related Documents

- [acceptance-criteria.md](./acceptance-criteria.md) — AC definitions
- [api-contract.md](./api-contract.md) — Endpoint specs for integration tests
- [database/setup-notes.md](./database/setup-notes.md) — Test DB setup
- [design-notes.md](./design-notes.md) — Test folder structure
