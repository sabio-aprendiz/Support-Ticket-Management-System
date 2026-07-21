# Tasks — Cursor Workflow

## Phase 1: Requirement Analysis ✅

- [x] Create `requirements-analysis.md`
- [x] Create `acceptance-criteria.md`
- [x] Create `ai-prompts/planning.md` (P001–P003)
- [x] Scaffold repository structure
- [x] Initialize monorepo `package.json` and `.gitignore`
- [x] Git commit Phase 1 deliverables

## Phase 2: Architecture & Database Design

- [ ] `design-notes.md` — architecture layers and folder structure
- [ ] `data-model.md` + Prisma schema
- [ ] `database/schema.sql`, `seed.sql`, `setup-notes.md`
- [ ] `api-contract.md` — REST endpoints and DTOs
- [ ] `ui-flow.md` — routes and screens
- [ ] `test-strategy.md` — test pyramid and fixtures
- [ ] `packages/shared` — Zod schemas and enums
- [ ] P004 in `ai-prompts/design.md`

## Phase 3: Backend Implementation

- [ ] Express server with layered architecture
- [ ] Auth middleware (`X-User-Id`)
- [ ] Ticket, Comment, User endpoints
- [ ] State machine service
- [ ] Prisma migrations and seed
- [ ] Integration tests (AC-1 through AC-11)

## Phase 4: Frontend Implementation

- [ ] React app with MUI
- [ ] Ticket list, detail, create/edit forms
- [ ] Role-based UI controls
- [ ] TanStack Query integration
- [ ] UX states (loading, error, empty)

## Phase 5: Testing & Debugging

- [ ] Full test suites (backend + frontend)
- [ ] Coverage report in `test-results.md`
- [ ] Document issues in `debugging-notes.md`

## Phase 6: Review & Documentation

- [ ] Code review in `code-review-notes.md`
- [ ] Fixes in `review-fixes.md`
- [ ] Reflection, PR description, AI usage summary
- [ ] Finalize README setup instructions
