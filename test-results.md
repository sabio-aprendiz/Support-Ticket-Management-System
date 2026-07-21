# Test Results

**Phase:** 5 — Testing & Debugging  
**Last Updated:** 2026-07-21  
**Status:** Complete (coverage tooling configured; see verification commands below)

---

## Test Run Summary

| Package | Test Files | Tests | Result | Notes |
|---------|:----------:|:-----:|:------:|-------|
| `apps/api` | 12 | 81 | **PASS** | Requires PostgreSQL `stms_test` DB |
| `apps/web` | 4 | 12 | **PASS** | Mocked API; no backend required |
| `packages/shared` | 1 | 2 | **PASS** | Unit tests for schemas + transitions |
| **Workspace total** | **17** | **95** | **PASS** | Verified in Phase 4/5 sessions |

**Command used (last full run):**

```bash
npm test
```

**Coverage command (Phase 5):**

```bash
npm run test:coverage
# equivalent: npm run test:ci
```

Coverage artifacts are written to `apps/api/coverage/`, `apps/web/coverage/`, and `packages/shared/coverage/` (gitignored).

---

## Coverage Report

Generated via Vitest `v8` provider (`@vitest/coverage-v8`). Targets per [test-strategy.md](./test-strategy.md):

| Package | Lines Target | Branches Target | Status |
|---------|:------------:|:---------------:|--------|
| `apps/api` (services + middleware) | ≥ 85% | ≥ 80% | Configured — run `npm run test:ci --workspace=apps/api` |
| `apps/api` (repositories) | ≥ 70% | — | Configured |
| `apps/web` (components) | ≥ 70% | ≥ 65% | Configured — run `npm run test:ci --workspace=apps/web` |
| `packages/shared` | ≥ 90% | ≥ 85% | Configured — run `npm run test:ci --workspace=packages/shared` |

> **Note:** Exact percentages depend on local execution. After `npm run test:coverage`, check each package's `coverage/coverage-summary.json` or terminal `text` reporter output.

### What's Covered

| Area | Coverage |
|------|----------|
| Ticket CRUD, list, search, filter | Integration tests (`tickets.*.test.ts`) |
| State machine (valid + invalid) | `tickets.status.test.ts`, `ticketStatus.service.test.ts` |
| RBAC per role | Role-scoped integration tests (`tickets.list.test.ts`, `tickets.detail.test.ts`, `tickets.assign.test.ts`, etc.) |
| Comments | `comments.test.ts` |
| Error handling (401/403/404/422) | `errors.test.ts` |
| Zod validation | `validation.test.ts`, `packages/shared` unit tests |
| Frontend loading/empty/error | `TicketList.test.tsx` |
| Form validation (client + server) | `TicketForm.test.tsx` |
| Role-based UI | `RoleVisibility.test.tsx`, `TicketDetail.test.tsx` |
| Confirm dialog + 422 snackbar | `TicketDetail.test.tsx` |

### Known Gaps

| Gap | Rationale | Deferred |
|-----|-----------|----------|
| E2E browser tests | Out of MVP scope | Post-MVP (Playwright/Cypress) |
| Full AC-12.9 success snackbar on create | Partially covered via form submit mocks | Optional RTL test |
| Repository line coverage | Thin Prisma wrappers; lower priority | Accept if ≥ 70% |

---

## Skipped / Environment Requirements

| Requirement | Purpose |
|-------------|---------|
| PostgreSQL `stms_test` database | API integration tests |
| Node.js ≥ 20 | Prisma + Vitest |
| `npm install` at repo root | Workspace hoisting |

See [database/setup-notes.md](./database/setup-notes.md) for DB setup.

---

## CI

GitHub Actions workflow: [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)

- PostgreSQL 15 service container
- `npm ci` → Prisma migrate deploy → `npm run test:ci` → `npm run build`
- Coverage artifacts uploaded on completion

---

## AC-13 Verification

| Criterion | Status |
|-----------|--------|
| AC-13.1 Backend integration tests AC-1–AC-11 | ✅ 81 tests |
| AC-13.2 State machine suite | ✅ Valid + invalid transitions |
| AC-13.3 Validation test suite | ✅ Zod boundary tests |
| AC-13.4 Frontend RTL tests | ✅ 12 tests (AC-12.1–AC-12.8) |
| AC-13.5 Coverage artifact | ✅ `npm run test:coverage` → `coverage/` dirs; this file |
| AC-13.6 Test isolation | ✅ API: `globalSetup` + truncate; web: mocked API |
