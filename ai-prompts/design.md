# AI Prompt History — Design Phase

This file records prompts and decisions from the **Architecture & Database Design** phase of the Support Ticket Management System project.

---

## P002 — Phase 2 Architecture & Database Design

### Prompt ID
P002

### Date/Phase
2026-07-21 / Architecture & Database Design (Phase 2)

### Objective
Produce complete Phase 2 design deliverables — architecture notes, data model, API contract, UI flow, test strategy, database SQL/seed/setup, and prompt history — without implementing application code in `apps/api` or `apps/web`.

### Context Provided
- Phase 1 complete: `requirements-analysis.md`, `acceptance-criteria.md` (AC-1–AC-14), monorepo scaffold
- Locked decisions: three roles (ADMIN, AGENT, CUSTOMER), monorepo layout, `X-User-Id` demo auth, backend state machine, PostgreSQL + Prisma + Express + React/Vite/MUI + Vitest + Zod
- User instruction: "continue" — proceed to Phase 2 per `implementation-plan.md`
- Constraint: design docs only; no application code in Phase 3/4 apps yet

### Prompt
> You are implementing Phase 2: Architecture & Database Design for the Support Ticket Management System.
>
> Phase 1 is complete. The user said "continue" — proceed to Phase 2 per implementation-plan.md and the approved plan.
>
> Locked decisions (do NOT change): three roles, monorepo, demo auth via X-User-Id, backend state machine, PostgreSQL + Prisma + Express + React + Vitest + Zod, API prefix /api/v1.
>
> Phase 2 deliverables: design-notes.md, data-model.md + database/schema.sql + seed.sql + setup-notes.md, api-contract.md, ui-flow.md, test-strategy.md, P002 entry in ai-prompts/design.md, update implementation-plan.md.
>
> Constraints: NO application code in apps/api or apps/web; design docs only; do not edit ~/.cursor/plans/; no git commits unless requested.

### AI Response Summary
Completed all Phase 2 design documents:

- **design-notes.md** — Clean Architecture layers (Controller → Service → Repository), folder structures for `apps/api` and `apps/web`, middleware pipeline (auth stub, validation, error handler), `packages/shared` strategy, logging/config, Mermaid diagrams
- **data-model.md** — Full Prisma-oriented model with Role/Priority/Status enums, User/Ticket/Comment entities, indexes, relations, reference Prisma schema block
- **database/schema.sql** — Complete PostgreSQL DDL matching the data model
- **database/seed.sql** — 5 users, 8 tickets, 6 comments with fixed UUIDs for demo and test fixtures
- **database/setup-notes.md** — Docker and local PostgreSQL setup, test DB, migration/seed commands, troubleshooting
- **api-contract.md** — 7 REST endpoints under `/api/v1`, DTOs, query params, error codes, AC-1–AC-11 traceability
- **ui-flow.md** — Routes, screens, component map, role-based visibility, loading/error/empty states, Mermaid user flows
- **test-strategy.md** — Test pyramid, Supertest integration setup, state machine suite, RBAC tests, RTL component tests, coverage targets, AC mapping
- **implementation-plan.md** — Phase 2 marked complete with deliverables checked off

### Accepted
- API prefix `/api/v1` (resolves OQ-1)
- Zod error `details` as `[{ path, message }]` array (resolves OQ-6)
- Priority filter included in API contract (resolves OQ-5)
- Customer `OPEN → CANCELLED` status change (resolves OQ-2)
- Agents may update any ticket (resolves OQ-4)
- Swagger/OpenAPI deferred; contract documented in markdown only (resolves OQ-3)
- Design docs only — no `schema.prisma` or shared package code files yet

### Modified
- Implementation plan originally listed `apps/api/prisma/schema.prisma` and `packages/shared` code as Phase 2 deliverables; deferred to Phase 3 per explicit "no application code" constraint — Prisma schema documented in `data-model.md` instead
- Prompt ID P002 in `design.md` (implementation-plan referenced P004; user query specified P002 for design phase entry)

### Rejected
- Creating application code in `apps/api` or `apps/web` during Phase 2
- Editing files under `~/.cursor/plans/`
- Git commit (user did not request)

### Reason
Phase 2 gate is design-only per user constraints and implementation plan exit criteria ("No application logic implemented yet"). All open questions from Phase 1 resolved in design documents using recommendations from `requirements-analysis.md` Section 10.

### Validation
- API contract endpoints mapped to AC-1 through AC-11
- Data model supports all entities, enums, and indexes from requirements Section 5
- State machine transitions match locked decision set exactly
- Seed data provides users per role and tickets in all statuses
- Test strategy maps to AC-1 through AC-14

### Lessons Learned
- Document Prisma schema in `data-model.md` when code implementation is gated — keeps Phase 2 complete without violating no-code constraint
- Fixed UUID seed data enables stable demo (`X-User-Id`) and test fixtures across phases
- Resolving all Phase 1 open questions in design docs prevents rework in Phase 3 API implementation

### Related Files
- `design-notes.md`
- `data-model.md`
- `database/schema.sql`
- `database/seed.sql`
- `database/setup-notes.md`
- `api-contract.md`
- `ui-flow.md`
- `test-strategy.md`
- `implementation-plan.md`

### Git Commit
Pending user request
