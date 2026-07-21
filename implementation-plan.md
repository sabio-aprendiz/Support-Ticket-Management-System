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
    Phase 2 - Architecture & DB       :active, p2, after p1, 2d
  section Build
    Phase 3 - Backend Implementation  :p3, after p2, 3d
    Phase 4 - Frontend Implementation :p4, after p3, 3d
  section Quality
    Phase 5 - Testing & Debugging     :p5, after p4, 2d
  section Delivery
    Phase 6 - Review & Documentation  :p6, after p5, 1d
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

## Phase 2: Architecture & Database Design

**Status:** Pending  
**Goal:** Define how the system is structured before writing application code.

### Deliverables
- [ ] [design-notes.md](./design-notes.md) — Clean Architecture layers, folder structure per app
- [ ] [data-model.md](./data-model.md) — Prisma schema design, relations, indexes
- [ ] [database/schema.sql](./database/schema.sql) — Reference SQL from Prisma schema
- [ ] [database/seed.sql](./database/seed.sql) — Seed data reference
- [ ] [database/setup-notes.md](./database/setup-notes.md) — Local PostgreSQL setup
- [ ] [api-contract.md](./api-contract.md) — REST endpoints, DTOs, error codes
- [ ] [ui-flow.md](./ui-flow.md) — Routes, screens, component map
- [ ] [test-strategy.md](./test-strategy.md) — Test pyramid, fixtures, CI approach
- [ ] `apps/api/prisma/schema.prisma` — Prisma schema file
- [ ] `packages/shared` — Shared Zod schemas and enums
- [ ] P004 entry in [ai-prompts/design.md](./ai-prompts/design.md)

### Key Decisions to Resolve
- API route prefix (`/api/v1`)
- Error response `details` shape for Zod failures
- Swagger/OpenAPI approach (optional)

### Exit Criteria
- API contract reviewed against AC-1 through AC-11
- Prisma schema supports all entities and enums
- No application logic implemented yet

---

## Phase 3: Backend Implementation

**Status:** Pending  
**Goal:** Working REST API with validation, authorization, and state machine enforcement.

### Deliverables
- [ ] `apps/api` — Express server with layered architecture
- [ ] Prisma migrations and seed script
- [ ] Auth middleware (`X-User-Id` stub)
- [ ] Ticket, Comment, User endpoints per API contract
- [ ] Centralized error handler
- [ ] `TicketStatusService` for state machine
- [ ] P005+ entries in [ai-prompts/implementation.md](./ai-prompts/implementation.md)

### Exit Criteria
- All backend AC (AC-1 through AC-11) pass via Supertest integration tests
- State machine test suite green

---

## Phase 4: Frontend Implementation

**Status:** Pending  
**Goal:** Responsive React UI consuming the API.

### Deliverables
- [ ] `apps/web` — Vite + React + TypeScript + MUI
- [ ] Ticket list (search, filter, pagination)
- [ ] Ticket detail (comments, status, assign, priority)
- [ ] Create/update ticket forms (React Hook Form + Zod)
- [ ] Role-based UI controls
- [ ] Loading, error, empty states; snackbars; confirmation dialogs
- [ ] TanStack Query for server state

### Exit Criteria
- AC-12 frontend UX criteria met
- Manual smoke test across all three roles

---

## Phase 5: Testing & Debugging

**Status:** Pending  
**Goal:** Comprehensive test coverage and documented issue resolution.

### Deliverables
- [ ] Backend: integration, state machine, validation, error handling tests
- [ ] Frontend: RTL tests for list, detail, forms
- [ ] Coverage report in [test-results.md](./test-results.md)
- [ ] [debugging-notes.md](./debugging-notes.md) — any issues encountered
- [ ] P006+ entries in [ai-prompts/testing.md](./ai-prompts/testing.md) and [ai-prompts/debugging.md](./ai-prompts/debugging.md)

### Exit Criteria
- AC-13 satisfied
- `npm test` passes at workspace root
- No critical open bugs

---

## Phase 6: Code Review & Documentation

**Status:** Pending  
**Goal:** Production-quality submission with honest reflection.

### Deliverables
- [ ] [code-review-notes.md](./code-review-notes.md) — security, performance, maintainability review
- [ ] [review-fixes.md](./review-fixes.md) — changes from review
- [ ] [reflection.md](./reflection.md) — what AI did well/poorly
- [ ] [pr-description.md](./pr-description.md) — PR-ready summary
- [ ] [final-ai-usage-summary.md](./final-ai-usage-summary.md) — complete AI workflow summary
- [ ] README finalized with setup, env vars, migrate/seed, run instructions
- [ ] P007+ entries in [ai-prompts/code-review.md](./ai-prompts/code-review.md) and [ai-prompts/documentation.md](./ai-prompts/documentation.md)

### Exit Criteria
- AC-14 satisfied
- All mandated files complete and non-placeholder
- Ready for submission/review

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
