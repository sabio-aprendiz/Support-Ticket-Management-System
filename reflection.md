# Engineering Reflection

**Status:** Complete  
**Phase:** 6 — Code Review & Documentation  
**Date:** 2026-07-21

An honest reflection on the AI-assisted development process for the Support Ticket Management System.

---

## What AI Did Well

1. **Structured requirements from a business spec** — Phase 1 produced comprehensive FR/NFR breakdown, RBAC matrix, state machine diagram, and 14 acceptance-criteria groups from a single project specification (P001). The traceability matrix linking AC → FR → NFR was immediately useful for test design.

2. **Design-before-code discipline** — Phase 2 delivered complete architecture notes, API contract, data model, UI flow, and test strategy without writing application code. This prevented rework when implementing the API in Phase 3.

3. **Boilerplate and repetitive patterns** — Prisma schema, Express middleware pipeline, Zod validation middleware, repository CRUD, and Supertest integration test scaffolding were generated quickly and consistently. The layered architecture in `apps/api` matches `design-notes.md` with minimal drift.

4. **Shared package strategy** — AI correctly identified that `packages/shared` for Zod schemas and `ALLOWED_TRANSITIONS` would prevent frontend/backend validation drift. This paid off in Phase 4 when React Hook Form reused the same schemas.

5. **Test coverage aligned to AC** — Integration tests map directly to AC-1 through AC-11. Each test file covers a feature area (create, list, search, filter, status, assign, priority, comments, errors) rather than arbitrary code paths.

6. **Documentation and Mermaid diagrams** — Design docs, implementation plan, debugging notes, and prompt history were produced with consistent formatting and cross-references.

7. **Recovery from session failures** — When Phase 1 implementation hit `resource_exhausted` (P002), re-sending the full spec with an explicit deliverable checklist (P003) successfully recovered. Phase 5 used the same pattern: subagent failed, parent agent completed manually.

---

## What AI Did Poorly / Required Human Correction

1. **Session interruptions (`resource_exhausted`)** — Phase 1 (P002) and Phase 5 subagents failed mid-execution due to token/session limits. Required manual continuation or parent-agent takeover. Long-running phases should commit incrementally.

2. **Seed UUID format error** — AI initially used non-hex UUID prefixes (`t0000001`, `cm000001`) in seed data. Prisma `@db.Uuid` rejected them at runtime (DBG-001). Human debugging identified the issue; fix was straightforward but should have been caught earlier.

3. **Phantom test file reference** — `test-results.md` referenced `authorization.test.ts`, which was never created. RBAC is tested in role-scoped integration tests instead. Caught and fixed in Phase 6 review (CR-006).

4. **Node version assumptions** — Default `nvm` Node 11 broke Prisma postinstall. Documented in debugging notes but discovered only at runtime, not proactively.

5. **Over-scoping risk** — AI occasionally proposed features beyond MVP (full JWT auth, Swagger UI, E2E tests). Human gates ("continue per implementation-plan", "minimal code changes") kept scope bounded.

6. **Subagent context loss** — Background subagents (Phase 1 P003, Phase 5) don't inherit full conversation history. Parent agent must provide complete deliverable checklists in the delegation prompt.

---

## Phases: Smooth vs Struggled

| Phase | Smoothness | Notes |
|-------|------------|-------|
| 1 — Requirements | ⚠️ Mixed | P001 smooth; P002 `resource_exhausted`; P003–P005 recovery via multitask re-send |
| 2 — Design | ✅ Smooth | Single session; all design docs complete without code |
| 3 — Backend | ✅ Smooth | 81 tests passing; one seed UUID fix (DBG-001) |
| 4 — Frontend | ✅ Smooth | 12 RTL tests; build clean; 95 total at workspace root |
| 5 — Testing | ⚠️ Mixed | Subagent `resource_exhausted`; parent completed coverage + CI manually |
| 6 — Review | ✅ Smooth | Documentation-focused; no code changes required |

---

## How Decisions Were Validated

| Decision | Validation Method |
|----------|-------------------|
| Three-role RBAC | User selected in P001 clarifying questions; matrix in `requirements-analysis.md` |
| Monorepo layout | User selected in P001; `apps/api` + `apps/web` + `packages/shared` |
| State machine transitions | Unit tests + integration tests for AC-5 and AC-6 |
| API contract | Supertest tests against all endpoints; error shape assertions |
| Frontend role visibility | RTL tests for Customer vs Agent/Admin controls |
| Shared Zod schemas | Same validation errors on client and server in form tests |
| Phase gates | User "continue" prompts between phases; implementation-plan checklists |

---

## What Would Change Next Time

1. **Commit at end of every phase** — Uncommitted Phases 2–5 work in a single working tree increases risk if sessions fail.

2. **Shorter subagent tasks** — Delegate smaller chunks (e.g., "add coverage config" not "complete entire Phase 5") to avoid `resource_exhausted`.

3. **Validate seed data formats early** — Run `prisma db seed` in the first backend session, not after writing all tests.

4. **Pin Node version in `.nvmrc`** — Prevent Prisma install failures from wrong Node version.

5. **Cross-check doc references against actual files** — Avoid phantom file names in test-results and similar docs.

6. **Run `npm test` before marking phase complete** — Confirm test count in docs matches actual suite.

---

## Reusable Workflow Improvements

1. **Explicit deliverable checklists in every "continue" prompt** — Listing exact files to create/update prevents scope drift and aids subagent recovery.

2. **Prompt history per phase file** — `ai-prompts/planning.md` (P001–P005), `design.md` (P002), `implementation.md` (P003–P004), `testing.md` (P005), `code-review.md` (P006), `documentation.md` (P007) provides traceability without fabrication.

3. **Debugging notes as you go** — Recording DBG-001 through DBG-004 during Phases 3–5 saved time in Phase 6 reflection.

4. **"Minimal code changes" constraint for review phases** — Separates documentation/review from feature work; prevents scope creep during finalization.

5. **Human approval gates between phases** — User "continue" after each phase review prevented implementing frontend before backend tests passed.

---

## Overall Assessment

AI accelerated documentation, scaffolding, and repetitive implementation significantly — likely 60–70% of lines of code and 80%+ of markdown documentation. Human value was in scope control, RBAC/state-machine decisions, debugging runtime issues (UUID format, Node version, PostgreSQL permissions), and recovering from session failures. The mandated AI workflow (prompt history, phased delivery, honest reflection) was followed and produced a submission-ready artifact.
