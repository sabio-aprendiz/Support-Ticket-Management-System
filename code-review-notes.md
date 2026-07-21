# Code Review Notes

**Status:** Complete  
**Phase:** 6 — Code Review & Documentation  
**Date:** 2026-07-21

---

## Review Metadata

| Field | Value |
|-------|-------|
| Reviewer | AI-assisted (Cursor Agent) + human review recommended |
| Date | 2026-07-21 |
| Commit | `6430563` (uncommitted work through Phases 2–5 in working tree) |
| Scope | Full stack — `apps/api`, `apps/web`, `packages/shared` |

---

## Executive Summary

The Support Ticket Management System is well-structured for an MVP submission. Clean Architecture layering is consistently applied, RBAC and the ticket state machine are enforced on the backend (not just the UI), and shared Zod schemas prevent validation drift between frontend and API. The 95-test suite provides strong coverage of acceptance criteria AC-1 through AC-13.

Primary gaps are expected for a demo/MVP: `X-User-Id` header auth is spoofable, there is no rate limiting or security headers middleware, and E2E browser tests are deferred. No critical bugs were found during review; recommendations below are prioritized for production hardening.

---

## Category Checklist

### Security

| Check | Status | Notes |
|-------|--------|-------|
| Authorization on mutating endpoints | ✅ Pass | `AuthorizationService` gates priority, assignment, status, and comment access |
| Input validation (Zod) on all inputs | ✅ Pass | `validate()` middleware on every route; shared schemas from `@stms/shared` |
| No secrets in code or logs | ✅ Pass | `.env.example` only; config via `dotenv` + Zod |
| SQL injection prevention | ✅ Pass | Prisma parameterized queries throughout repositories |
| `X-User-Id` documented as demo-only | ✅ Pass | README, `requirements-analysis.md`, auth middleware |
| Production auth (JWT/session) | ⚠️ Deferred | Auth middleware interface is swappable; not implemented in MVP |
| Rate limiting / abuse protection | ❌ Missing | No `express-rate-limit` or equivalent |
| Security headers (Helmet) | ❌ Missing | Not configured on Express app |
| CORS | ✅ Pass | Single origin via `CORS_ORIGIN` env var |

### Performance

| Check | Status | Notes |
|-------|--------|-------|
| Database indexes on queried columns | ✅ Pass | `status`, `createdById`, `assignedToId`, `updatedAt DESC`, `ticketId` on comments |
| Pagination on list endpoints | ✅ Pass | Default 20, max 100; `meta` with `page`, `limit`, `total`, `totalPages` |
| N+1 query patterns | ✅ Pass | `ticketInclude` used consistently; detail loads comments in one query |
| Parallel count + fetch | ✅ Pass | `Promise.all([findMany, count])` in `TicketService.list` |
| Auth DB lookup per request | ⚠️ Minor | `authenticate` hits DB on every request; acceptable for MVP, cache in production |
| Full-text search index | ⚠️ Deferred | `ILIKE` on title/description; fine at MVP scale, consider GIN/tsvector later |

### Maintainability

| Check | Status | Notes |
|-------|--------|-------|
| Layer separation (Controller → Service → Repository) | ✅ Pass | Consistent across all endpoints |
| Shared schemas in `packages/shared` | ✅ Pass | Enums, Zod schemas, `ALLOWED_TRANSITIONS` |
| No duplicated business logic FE/BE | ✅ Pass | State machine and validation rules shared; UI hides controls but BE enforces |
| Centralized error handling | ✅ Pass | `AppError` hierarchy + `errorHandler` middleware |
| TypeScript strict mode | ✅ Pass | All workspaces compile with `tsc` |
| Minor DRY violation | ⚠️ Minor | `mapUserSummary` duplicated in `ticket.service.ts` and `comment.service.ts` |

### Scalability

| Check | Status | Notes |
|-------|--------|-------|
| Stateless API design | ✅ Pass | No server-side sessions |
| Auth middleware swappable | ✅ Pass | `authenticate` is isolated; can replace with JWT verifier |
| Horizontal scaling readiness | ⚠️ Partial | Stateless API yes; DB is single PostgreSQL instance |

### Testing

| Check | Status | Notes |
|-------|--------|-------|
| AC-1 through AC-11 integration tests | ✅ Pass | 81 API tests |
| State machine unit + integration | ✅ Pass | `ticketStatus.service.test.ts`, `tickets.status.test.ts` |
| Frontend RTL (AC-12) | ✅ Pass | 12 tests across 4 files |
| Shared package unit tests | ✅ Pass | 2 tests for transitions + schemas |
| E2E browser tests | ❌ Deferred | Out of MVP scope per test-strategy.md |
| Dedicated `authorization.test.ts` | ⚠️ N/A | RBAC covered in role-scoped integration tests, not a separate file |

---

## Strengths

1. **Backend-enforced state machine** — `TicketStatusService` validates transitions; customers restricted to `OPEN → CANCELLED` via `AuthorizationService.canChangeStatus`. Invalid transitions return `422 INVALID_STATUS_TRANSITION` with allowed transitions in `details`.

2. **Consistent error contract** — All errors return `{ error: { code, message, details? } }`. Zod failures use `[{ path, message }]` array shape per API contract.

3. **RBAC centralization** — Authorization logic lives in one service, not scattered across controllers. Easy to audit against the authorization matrix in `requirements-analysis.md`.

4. **Shared validation package** — `packages/shared` eliminates schema drift. Frontend forms and API middleware use the same Zod definitions.

5. **Prisma schema with appropriate indexes** — Matches `data-model.md` design; list queries filter/sort on indexed columns.

6. **Test isolation** — API tests use `globalSetup` + truncate between suites; frontend tests mock API layer (no DB required).

7. **CI pipeline** — GitHub Actions with PostgreSQL service container, migrate, test, build, coverage upload.

---

## Weaknesses

1. **Demo authentication** — Any client can set `X-User-Id` to any seeded UUID. Documented and intentional for MVP, but must not ship to production without replacement.

2. **No security middleware** — Missing Helmet, rate limiting, request size limits beyond Express defaults.

3. **No audit trail** — Status transitions and assignments are not logged to a separate audit table.

4. **Controller service instantiation** — Module-level singletons (`const ticketService = new TicketService()`) work for MVP but complicate unit testing services in isolation (mitigated by integration test focus).

5. **Search scalability** — Case-insensitive `contains` on `title` and `description` will degrade on large datasets without full-text indexing.

6. **Frontend error handling edge case** — `apiRequest` assumes error responses are always JSON; a network failure or HTML 502 could throw during `response.json()`.

---

## Findings

| ID | Severity | Category | Description | Status |
|----|----------|----------|-------------|--------|
| CR-001 | High (prod) | Security | `X-User-Id` header is spoofable; no cryptographic identity | Documented — out of MVP scope |
| CR-002 | Medium (prod) | Security | No rate limiting on API endpoints | Open — recommend `express-rate-limit` |
| CR-003 | Medium (prod) | Security | No Helmet security headers | Open — recommend `helmet` middleware |
| CR-004 | Low | Performance | DB lookup on every authenticated request | Acceptable for MVP |
| CR-005 | Low | Maintainability | `mapUserSummary` duplicated in two services | Open — extract to shared mapper |
| CR-006 | Low | Documentation | `test-results.md` referenced non-existent `authorization.test.ts` | Fixed in Phase 6 |
| CR-007 | Low | Testing | AC-12.9 (success snackbar on create) partially covered | Deferred — optional RTL test |
| CR-008 | Info | Scalability | No E2E / Playwright tests | Deferred per test-strategy.md |

---

## Prioritized Recommendations

### P0 — Before production

1. Replace `X-User-Id` stub with JWT or session-based auth; validate token signature and expiry in `authenticate` middleware.
2. Add rate limiting on mutating endpoints (`POST`, `PATCH`).
3. Add Helmet for security headers.

### P1 — Near term

4. Extract `mapUserSummary` to a shared mapper utility in `apps/api/src/lib/`.
5. Add request-level auth caching (short TTL) or embed role in signed token to avoid per-request DB lookup.
6. Add structured audit log for status transitions and assignment changes.

### P2 — Future

7. PostgreSQL full-text search (`tsvector`) for ticket search at scale.
8. Playwright E2E suite for cross-role smoke flows.
9. Serve OpenAPI spec from API (currently documented in `api-contract.md` only).
10. Real-time updates via WebSocket or SSE for ticket status changes.

---

## Files Reviewed

| Area | Key Files |
|------|-----------|
| Auth | `apps/api/src/middleware/auth.ts` |
| Authorization | `apps/api/src/services/authorization.service.ts` |
| State machine | `apps/api/src/services/ticketStatus.service.ts`, `packages/shared/src/constants/stateMachine.ts` |
| Tickets | `apps/api/src/services/ticket.service.ts`, `apps/api/src/repositories/index.ts` |
| Comments | `apps/api/src/services/comment.service.ts` |
| Routes/validation | `apps/api/src/routes/index.ts`, `apps/api/src/middleware/validate.ts` |
| Errors | `apps/api/src/lib/errors.ts`, `apps/api/src/middleware/errorHandler.ts` |
| Schema | `apps/api/prisma/schema.prisma` |
| Frontend | `apps/web/src/api/client.ts`, `apps/web/src/context/AuthContext.tsx`, ticket components |
| Shared | `packages/shared/src/schemas/*.ts`, `packages/shared/src/enums/*.ts` |
| Tests | `apps/api/tests/integration/*.ts`, `apps/web/tests/components/*.tsx` |
| CI | `.github/workflows/ci.yml` |

---

## Conclusion

The codebase meets MVP quality standards for submission. Architecture, testing, and documentation are aligned with the phased implementation plan. Security and scalability gaps are documented and appropriate for a demo system with an auth-ready middleware seam. No blocking code changes required for submission.
