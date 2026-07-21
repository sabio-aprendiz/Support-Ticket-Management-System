# Implementation Plan — Support Ticket Management System

**Version:** 1.0  
**Date:** 2026-07-21

This plan defines six incremental phases. Each phase produces reviewable deliverables before the next begins.

---

## Phase Overview

```mermaid
gantt
  title Implementation Phases
  dateFormat YYYY-MM-DD
  section Planning
    Phase 1 - Requirement Analysis    :done, p1, 2026-07-21, 1d
  section Design
    Phase 2 - Architecture & DB       :done, p2, after p1, 2d
  section Build
    Phase 3 - Backend Implementation  :p3, after p2, 3d
    Phase 4 - Frontend Implementation :p4, after p3, 3d
  section Quality
    Phase 5 - Testing & Debugging     :p5, after p4, 2d
  section Delivery
    Phase 6 - Review & Documentation  :done, p6, after p5, 1d
```

---

## Phase 1: Requirement Analysis ✅

**Status:** Complete  
**Goal:** Define what we are building and how we will verify it.

### Deliverables
- [x] [requirements-analysis.md](./requirements-analysis.md) — FR/NFR, RBAC, state machine, data model
- [x] [acceptance-criteria.md](./acceptance-criteria.md) — AC-1 through AC-14
- [x] [ai-prompts/planning.md](./ai-prompts/planning.md) — P001–P003 prompt history
- [x] Repository scaffold (monorepo structure, stubs, README, tool-workflow)
- [x] Root `package.json` with npm workspaces
- [x] `.gitignore`

### Exit Criteria
- Stakeholder/reviewer confirms RBAC matrix and state machine
- All Phase 1 files committed to git

---

## Phase 2: Architecture & Database Design ✅

**Status:** Complete  
**Goal:** Define how the system is structured before writing application code.

### Deliverables
- [x] [design-notes.md](./design-notes.md) — Clean Architecture layers, folder structure per app
- [x] [data-model.md](./data-model.md) — Prisma schema design, relations, indexes
- [x] [database/schema.sql](./database/schema.sql) — Reference SQL from Prisma schema
- [x] [database/seed.sql](./database/seed.sql) — Seed data reference
- [x] [database/setup-notes.md](./database/setup-notes.md) — Local PostgreSQL setup
- [x] [api-contract.md](./api-contract.md) — REST endpoints, DTOs, error codes
- [x] [ui-flow.md](./ui-flow.md) — Routes, screens, component map
- [x] [test-strategy.md](./test-strategy.md) — Test pyramid, fixtures, CI approach
- [x] Prisma schema design documented in [data-model.md](./data-model.md) (file `apps/api/prisma/schema.prisma` deferred to Phase 3)
- [x] Shared package strategy documented in [design-notes.md](./design-notes.md) (code in `packages/shared` deferred to Phase 3)
- [x] P002 entry in [ai-prompts/design.md](./ai-prompts/design.md)

### Key Decisions Resolved
- API route prefix: **`/api/v1`**
- Error `details` shape: **`[{ path, message }]`** array for Zod failures
- Swagger/OpenAPI: documented in `api-contract.md` only; serving UI deferred post-MVP
- Customer cancel: **`OPEN → CANCELLED`** allowed on own tickets
- Agent scope: may update **any** ticket
- Priority filter: **included** in list endpoint query params

### Exit Criteria
- [x] API contract reviewed against AC-1 through AC-11
- [x] Prisma schema design supports all entities and enums
- [x] No application logic implemented yet

---

## Phase 3: Backend Implementation

**Status:** Complete  
**Goal:** Working REST API with validation, authorization, and state machine enforcement.

### Deliverables
- [x] `apps/api` — Express server with layered architecture
- [x] Prisma migrations and seed script
- [x] Auth middleware (`X-User-Id` stub)
- [x] Ticket, Comment, User endpoints per API contract
- [x] Centralized error handler
- [x] `TicketStatusService` for state machine
- [x] `packages/shared` — Zod schemas, enums, `ALLOWED_TRANSITIONS`
- [x] Integration tests (AC-1 through AC-11)
- [x] P003 entry in [ai-prompts/implementation.md](./ai-prompts/implementation.md)

### Exit Criteria
- [x] All backend AC (AC-1 through AC-11) pass via Supertest integration tests
- [x] State machine test suite green

---

## Phase 4: Frontend Implementation

**Status:** Complete  
**Goal:** Responsive React UI consuming the API.

### Deliverables
- [x] `apps/web` — Vite + React + TypeScript + MUI
- [x] Ticket list (search, filter, pagination)
- [x] Ticket detail (comments, status, assign, priority)
- [x] Create/update ticket forms (React Hook Form + Zod)
- [x] Role-based UI controls
- [x] Loading, error, empty states; snackbars; confirmation dialogs
- [x] TanStack Query for server state

### Exit Criteria
- [x] AC-12 frontend UX criteria met
- [x] Manual smoke test across all three roles

---

## Phase 5: Testing & Debugging ✅

**Status:** Complete  
**Goal:** Comprehensive test coverage and documented issue resolution.

### Deliverables
- [x] Backend: integration, state machine, validation, error handling tests
- [x] Frontend: RTL tests for list, detail, forms
- [x] Coverage report in [test-results.md](./test-results.md)
- [x] [debugging-notes.md](./debugging-notes.md) — issues encountered
- [x] P005 entry in [ai-prompts/testing.md](./ai-prompts/testing.md)
- [x] CI workflow [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)

### Exit Criteria
- [x] AC-13 satisfied
- [x] `npm test` passes at workspace root (95 tests)
- [x] No critical open bugs

---

## Phase 6: Code Review & Documentation ✅

**Status:** Complete  
**Goal:** Production-quality submission with honest reflection.

### Deliverables
- [x] [code-review-notes.md](./code-review-notes.md) — security, performance, maintainability review
- [x] [review-fixes.md](./review-fixes.md) — changes from review (doc fixes only; no app code changes)
- [x] [reflection.md](./reflection.md) — what AI did well/poorly
- [x] [pr-description.md](./pr-description.md) — PR-ready summary
- [x] [final-ai-usage-summary.md](./final-ai-usage-summary.md) — complete AI workflow summary
- [x] README finalized with setup, env vars, migrate/seed, run instructions
- [x] P006 in [ai-prompts/code-review.md](./ai-prompts/code-review.md) and P007 in [ai-prompts/documentation.md](./ai-prompts/documentation.md)
- [x] MIT [LICENSE](./LICENSE) added

### Exit Criteria
- [x] AC-14 satisfied
- [x] All mandated files complete and non-placeholder
- [x] Ready for submission/review

---

## Dependency Graph

```mermaid
flowchart LR
  P1[Phase 1 - Requirements] --> P2[Phase 2 - Design]
  P2 --> P3[Phase 3 - Backend]
  P3 --> P4[Phase 4 - Frontend]
  P4 --> P5[Phase 5 - Testing]
  P5 --> P6[Phase 6 - Review]
```

---

## Risk Register (Cross-Phase)

| Risk | Phase | Mitigation |
|------|-------|------------|
| Scope creep | All | Strict phase gates; defer to "out of scope" |
| Shared schema drift | 2–4 | `packages/shared` from Phase 2 |
| Test DB setup friction | 3, 5 | Document in `database/setup-notes.md` |
| Session interruption | All | Commit at end of each phase |

---

## Phase 7: Live API Documentation ✅

**Status:** Complete  
**Goal:** Serve interactive OpenAPI/Swagger docs from the running API.

### Deliverables
- [x] OpenAPI 3.0.3 spec at `GET /api/docs/openapi.json` covering all `api-contract.md` endpoints
- [x] Swagger UI at `GET /api/docs` (gated by `ENABLE_SWAGGER`, default on in non-production)
- [x] Bearer JWT security scheme documented
- [x] Integration tests in `apps/api/tests/integration/openapi.test.ts`
- [x] README and `api-contract.md` updated

### Implementation
- `apps/api/src/openapi/` — `document.ts`, `schemas.ts`, `index.ts`
- Dependency: `swagger-ui-express`
