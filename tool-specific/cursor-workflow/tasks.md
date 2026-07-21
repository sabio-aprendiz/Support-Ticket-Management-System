# Tasks — Cursor Workflow

## Phase 1: Requirement Analysis ✅

- [x] Create `requirements-analysis.md`
- [x] Create `acceptance-criteria.md`
- [x] Create `ai-prompts/planning.md` (P001–P005)
- [x] Scaffold repository structure
- [x] Initialize monorepo `package.json` and `.gitignore`

## Phase 2: Architecture & Database Design ✅

- [x] `design-notes.md` — architecture layers and folder structure
- [x] `data-model.md` + reference Prisma schema
- [x] `database/schema.sql`, `seed.sql`, `setup-notes.md`
- [x] `api-contract.md` — REST endpoints and DTOs
- [x] `ui-flow.md` — routes and screens
- [x] `test-strategy.md` — test pyramid and fixtures
- [x] P002 in `ai-prompts/design.md`

## Phase 3: Backend Implementation ✅

- [x] Express server with layered architecture
- [x] JWT authentication (login, register, `/auth/me`)
- [x] Admin agent management (add/remove, ticket reassignment)
- [x] Ticket, Comment, User endpoints
- [x] State machine service (`TicketStatusService`)
- [x] Prisma migrations and seed
- [x] `packages/shared` — Zod schemas, enums, `ALLOWED_TRANSITIONS`
- [x] Integration tests (AC-1 through AC-11) — 83 tests passing
- [x] P003 in `ai-prompts/implementation.md`

## Phase 4: Frontend Implementation ✅

- [x] React app with MUI (Vite + TypeScript)
- [x] Ticket list, detail, create forms
- [x] Role-based UI controls (Customer vs Agent/Admin)
- [x] TanStack Query integration
- [x] UX states (loading, error, empty, snackbars, confirm dialogs)
- [x] RTL tests (12 tests) — AC-12
- [x] P004 in `ai-prompts/implementation.md`

## Phase 5: Testing & Debugging ✅

- [x] Backend integration + state machine + validation tests (81 tests)
- [x] Frontend RTL tests (12 tests)
- [x] Vitest coverage config (`npm run test:coverage`)
- [x] Coverage documented in `test-results.md`
- [x] `debugging-notes.md` — DBG-001 through DBG-004
- [x] CI workflow `.github/workflows/ci.yml`
- [x] P005 in `ai-prompts/testing.md`

## Phase 6: Review & Documentation ✅

- [x] Code review in `code-review-notes.md` (CR-001 through CR-008)
- [x] Fixes in `review-fixes.md` (doc fixes only; no app code changes)
- [x] `reflection.md` — honest AI-assisted development reflection
- [x] `pr-description.md` — PR-ready summary
- [x] `final-ai-usage-summary.md` — complete AI workflow (P001–P007)
- [x] P006 in `ai-prompts/code-review.md`
- [x] P007 in `ai-prompts/documentation.md`
- [x] Finalize README setup instructions and MIT LICENSE
- [x] `candidate-info.md` submission notes updated
- [x] AC-14 verification complete

## Next Iteration: Live API Documentation (Swagger / OpenAPI) ✅

- [x] OpenAPI 3.0.3 spec for all `/api/v1` endpoints (auth, tickets, users, agents)
- [x] Swagger UI at `GET /api/docs` (gated by `ENABLE_SWAGGER`)
- [x] Bearer JWT security scheme in spec
- [x] Integration tests (`openapi.test.ts`)
- [x] README and `api-contract.md` updated
