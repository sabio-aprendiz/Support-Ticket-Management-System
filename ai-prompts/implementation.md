# AI Prompt History — Implementation Phase

This file records prompts and decisions from the **Backend Implementation** phase of the Support Ticket Management System project.

---

## P003 — Phase 3 Backend Implementation

### Prompt ID
P003

### Date/Phase
2026-07-21 / Backend Implementation (Phase 3)

### Objective
Implement the full Express REST API with Prisma, shared Zod schemas, RBAC, state machine enforcement, and integration tests covering AC-1 through AC-11.

### Context Provided
- Phases 1 and 2 complete (requirements, design docs, API contract, data model)
- Locked decisions: three roles, `/api/v1` prefix, `X-User-Id` auth stub, state machine transitions, error shape
- Monorepo: `apps/api`, `apps/web` (deferred), `packages/shared`
- Authoritative docs: `implementation-plan.md`, `design-notes.md`, `api-contract.md`, `acceptance-criteria.md`, `test-strategy.md`

### Prompt
User said "continue" — proceed to Phase 3 per `implementation-plan.md`. Phases 1 and 2 are complete.

Deliverables:
- `packages/shared` — Zod schemas, enums, `ALLOWED_TRANSITIONS`
- `apps/api` — Clean Architecture Express API with Prisma, migrations, seed, middleware, services, repositories, controllers, routes
- Integration + unit tests per `test-strategy.md`
- Root workspace scripts, documentation updates
- Do NOT implement frontend (Phase 4)

### AI Response Summary
Implemented the complete backend stack:

- **`packages/shared`:** `Role`, `Priority`, `Status` enums; Zod schemas for ticket create/update, comment create, list query params; `ALLOWED_TRANSITIONS` state machine map
- **`apps/api`:** Prisma schema matching `data-model.md`; initial migration; seed with stable user UUIDs; layered architecture (controllers → services → repositories); `X-User-Id` auth middleware; Zod validation middleware; centralized error handler; all endpoints per `api-contract.md`
- **Services:** `TicketService`, `TicketStatusService`, `CommentService`, `UserService`, `AuthorizationService`
- **Tests:** 81 tests (12 files) — integration tests for AC-1–AC-11, unit tests for state machine and Zod schemas; test DB isolation via truncate between suites
- **Docs:** Updated `implementation-plan.md`, `README.md`, `database/setup-notes.md`

### Accepted
- Clean Architecture folder structure per `design-notes.md`
- Offset pagination (default 20, max 100)
- Customer cancel: `OPEN → CANCELLED` only
- Prisma as canonical schema path; `database/seed.sql` kept as reference

### Modified
- **Seed ticket/comment IDs:** Changed from `t0000001`/`cm000001` prefixes to valid UUIDs (`b0000001`, `d0000001`) because Prisma `@db.Uuid` requires hex-only UUID format
- **Supertest helper:** Used `request.agent(app).set()` instead of `request(app).set()` for persistent auth headers

### Rejected
- Frontend implementation (deferred to Phase 4 per plan)
- Real JWT authentication (out of MVP scope)

### Reason
Valid UUIDs required for PostgreSQL UUID columns. Supertest agent pattern is the correct API for setting persistent headers across chained requests.

### Validation
- `npm test` in `apps/api`: **81/81 tests passed**
- `npm run build` in `apps/api`: TypeScript compiles cleanly
- Prisma migrate + seed against local PostgreSQL successful

### Lessons Learned
- Validate seed UUID formats against Prisma `@db.Uuid` before first seed run
- Use Node 20+ (project requires `>=20`; default nvm v11 breaks Prisma postinstall)
- Grant `CREATEDB` to migration user or configure shadow DB for `prisma migrate dev`

### Related Files
- `packages/shared/src/**`
- `apps/api/src/**`
- `apps/api/prisma/**`
- `apps/api/tests/**`
- `implementation-plan.md`
- `README.md`
- `database/setup-notes.md`

### Git Commit
_Not committed — user did not request commit._

---

## P004 — Phase 4 Frontend Implementation

### Prompt ID
P004

### Date/Phase
2026-07-21 / Frontend Implementation (Phase 4)

### Objective
Implement the full React SPA (`apps/web`) consuming the Phase 3 API, with role-based UI, TanStack Query, React Hook Form + shared Zod schemas, and RTL tests for AC-12.

### Context Provided
- Phases 1–3 complete (requirements, design docs, working API with 81 passing tests)
- Locked stack: React + TypeScript + Vite + MUI, React Router, TanStack Query, React Hook Form + Zod
- Demo auth via `X-User-Id` header and User Switcher
- Authoritative docs: `implementation-plan.md`, `ui-flow.md`, `api-contract.md`, `acceptance-criteria.md` (AC-12), `design-notes.md`, `test-strategy.md`

### Prompt
User said "continue" — proceed to Phase 4 per `implementation-plan.md`. Build full `apps/web` SPA with list, detail, create flows, role-based controls, UX patterns (loading/empty/error/snackbars/confirm dialogs), and RTL tests.

### AI Response Summary
Implemented the complete frontend:

- **`apps/web`:** Vite + React 18 + TypeScript + MUI; React Router routes (`/`, `/tickets`, `/tickets/new`, `/tickets/:id`); TanStack Query; fetch API client with `X-User-Id`
- **Auth:** `AuthContext` with demo user switcher (5 seeded users, localStorage persistence)
- **Pages:** `TicketListPage`, `TicketCreatePage`, `TicketDetailPage`, `NotFoundPage`
- **Components:** `TicketList`, `TicketForm`, `TicketDetail`, `CommentList`, `CommentForm`, `StatusSelect`, `PrioritySelect`, `AssigneeSelect`, `UserSwitcher`, `LoadingSkeleton`, `EmptyState`, `ErrorAlert`, `ConfirmDialog`
- **Hooks:** `useTickets`, `useTicket`, `useCreateTicket`, `useUpdateTicket`, `useCreateComment`, `useUsers`, `useRole`
- **Tests:** 12 RTL tests covering AC-12.1–AC-12.8 (loading, empty, error, form validation, server errors, role visibility, confirm dialog, snackbar)
- **Docs:** Updated `implementation-plan.md`, `README.md`, `candidate-info.md`

### Accepted
- Reuse `packages/shared` Zod schemas for forms
- `fetch` wrapper (no axios) per `ui-flow.md`
- Customer: priority/assign hidden; cancel confirmation for destructive status changes
- Mock API in frontend tests (no live backend required)

### Modified
- Root `package.json`: added `dev:web`, `test:web` scripts
- `implementation-plan.md`: Phase 4 marked complete

### Rejected
- Backend API changes (not needed)
- E2E tests (deferred to Phase 5)

### Reason
Frontend tests mock TanStack Query hooks and API layer per `test-strategy.md` — no DB or running API required for CI.

### Validation
- `npm test` in `apps/web`: **12/12 tests passed**
- `npm run build` in `apps/web`: TypeScript + Vite build successful
- `npm test` at workspace root: **95/95 tests passed** (api 81 + web 12 + shared 2)

### Lessons Learned
- Use Node 20+ (`nvm use 20`) — default Node 11 breaks workspace installs
- MUI `Skeleton` has no `progressbar` role; use `data-testid` for loading assertions
- Exclude `vite.config.ts` from app `tsconfig.json` when using `tsc --noEmit` + project references

### Related Files
- `apps/web/src/**`
- `apps/web/tests/**`
- `package.json` (root scripts)
- `implementation-plan.md`
- `README.md`
- `candidate-info.md`

### Git Commit
_Not committed — user did not request commit._
