# Acceptance Criteria — Support Ticket Management System

**Phase:** 1 — Requirement Analysis  
**Version:** 1.0  
**Date:** 2026-07-21

Each criterion is **testable**, maps to functional/non-functional requirements in [requirements-analysis.md](./requirements-analysis.md), and will drive integration, API, and UI tests in later phases.

**Legend:** FR = Functional Requirement, NFR = Non-Functional Requirement

> **Post-MVP auth criteria (implemented):** Authentication uses JWT (`Authorization: Bearer`). Criteria referencing `X-User-Id` apply equivalently to Bearer tokens in production; tests may still use `X-User-Id`. Additional behaviors: register (Customer/Agent), admin create/remove agents, ticket reassignment on agent removal. See [api-contract.md](./api-contract.md) sections 5.8–5.13.

---

## AC-1: Ticket Creation

**Maps to:** FR-1.1, FR-6.4, NFR-2, NFR-3

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-1.1 | Happy path | Customer authenticated via `X-User-Id` | POST `/api/v1/tickets` with valid `{ title, description }` | `201 Created`; body includes `id`, `status: OPEN`, `priority: MEDIUM`, `createdBy` = user ID, `createdAt`, `updatedAt` |
| AC-1.2 | Custom priority | Customer authenticated | POST with `{ title, description, priority: HIGH }` | `201`; `priority: HIGH` |
| AC-1.3 | Empty title | Customer authenticated | POST with `title: ""` | `400 Bad Request`; error includes field-level validation for `title` |
| AC-1.4 | Title too long | Customer authenticated | POST with `title` > 200 characters | `400`; Zod validation error on `title` |
| AC-1.5 | Missing description | Customer authenticated | POST without `description` | `400`; validation error on `description` |
| AC-1.6 | Unauthenticated | No `X-User-Id` header | POST ticket | `401 Unauthorized` |

---

## AC-2: Ticket List and Visibility

**Maps to:** FR-1.3, FR-6.3, Authorization Matrix

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-2.1 | Customer scope | Tickets exist from multiple customers | Customer GET `/api/v1/tickets` | `200`; only tickets where `createdBy` = customer ID |
| AC-2.2 | Agent scope | Tickets exist from multiple customers | Agent GET `/api/v1/tickets` | `200`; all tickets returned |
| AC-2.3 | Admin scope | Tickets exist from multiple customers | Admin GET `/api/v1/tickets` | `200`; all tickets returned |
| AC-2.4 | Pagination | > 20 tickets exist | GET `?page=1&limit=20` | `200`; max 20 items; response includes `meta: { page, limit, total, totalPages }` |
| AC-2.5 | Default sort | Multiple tickets | GET list | Results ordered by `updatedAt` descending |

---

## AC-3: Search

**Maps to:** FR-2.1, FR-2.5

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-3.1 | Title match | Ticket titled "Network outage" | GET `?q=network` | Ticket included (case-insensitive) |
| AC-3.2 | Description match | Description contains "VPN connection failed" | GET `?q=vpn` | Ticket included |
| AC-3.3 | No match | No matching text | GET `?q=zzznomatch` | `200`; empty array |
| AC-3.4 | Role visibility | Customer A's ticket matches query | Customer B searches | Customer B does not see Customer A's ticket |
| AC-3.5 | Combined with filter | Tickets in OPEN and CLOSED match query | GET `?q=issue&status=OPEN` | Only OPEN matching tickets returned |

---

## AC-4: Filter by Status

**Maps to:** FR-2.2

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-4.1 | Single status | Tickets in OPEN, IN_PROGRESS, CLOSED | GET `?status=OPEN` | Only OPEN tickets |
| AC-4.2 | Multi status | Tickets in multiple statuses | GET `?status=OPEN,IN_PROGRESS` | Only OPEN and IN_PROGRESS tickets |
| AC-4.3 | Invalid status value | — | GET `?status=INVALID` | `400`; validation error |
| AC-4.4 | Role visibility | Customer has OPEN ticket; others have OPEN tickets | Customer filters `status=OPEN` | Only customer's own OPEN tickets |

---

## AC-5: State Machine — Valid Transitions

**Maps to:** FR-5

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-5.1 | OPEN → IN_PROGRESS | Ticket `status: OPEN` | Agent PATCH `{ status: IN_PROGRESS }` | `200`; status updated; `updatedAt` changed |
| AC-5.2 | IN_PROGRESS → RESOLVED | Ticket `status: IN_PROGRESS` | Agent PATCH `{ status: RESOLVED }` | `200`; status updated |
| AC-5.3 | RESOLVED → CLOSED | Ticket `status: RESOLVED` | Agent PATCH `{ status: CLOSED }` | `200`; status updated |
| AC-5.4 | OPEN → CANCELLED | Ticket `status: OPEN` | Agent PATCH `{ status: CANCELLED }` | `200`; status updated |
| AC-5.5 | IN_PROGRESS → CANCELLED | Ticket `status: IN_PROGRESS` | Agent PATCH `{ status: CANCELLED }` | `200`; status updated |
| AC-5.6 | Customer cancel own | Customer's ticket `status: OPEN` | Customer PATCH `{ status: CANCELLED }` | `200`; status updated |

---

## AC-6: State Machine — Invalid Transitions

**Maps to:** FR-5, NFR-3

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-6.1 | Skip lifecycle | Ticket `status: OPEN` | PATCH `{ status: RESOLVED }` | `422`; `error.code: INVALID_STATUS_TRANSITION`; message lists allowed transitions |
| AC-6.2 | Skip to closed | Ticket `status: OPEN` | PATCH `{ status: CLOSED }` | `422`; `INVALID_STATUS_TRANSITION` |
| AC-6.3 | Rollback | Ticket `status: IN_PROGRESS` | PATCH `{ status: OPEN }` | `422`; `INVALID_STATUS_TRANSITION` |
| AC-6.4 | Terminal CLOSED | Ticket `status: CLOSED` | PATCH `{ status: OPEN }` | `422`; `INVALID_STATUS_TRANSITION` |
| AC-6.5 | Terminal CANCELLED | Ticket `status: CANCELLED` | PATCH `{ status: IN_PROGRESS }` | `422`; `INVALID_STATUS_TRANSITION` |
| AC-6.6 | Customer invalid transition | Customer's ticket `status: OPEN` | Customer PATCH `{ status: IN_PROGRESS }` | `403 Forbidden` (role restriction, not invalid transition) |

**Error shape (AC-6.x):**

```json
{
  "error": {
    "code": "INVALID_STATUS_TRANSITION",
    "message": "Cannot transition from OPEN to CLOSED",
    "details": {
      "currentStatus": "OPEN",
      "requestedStatus": "CLOSED",
      "allowedTransitions": ["IN_PROGRESS", "CANCELLED"]
    }
  }
}
```

---

## AC-7: Assignment

**Maps to:** FR-3.1, FR-3.2, Authorization Matrix

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-7.1 | Assign to agent | Admin or Agent; target user is AGENT | PATCH `{ assignedTo: <agentId> }` | `200`; `assignedTo` updated |
| AC-7.2 | Reassign | Ticket assigned to Agent A | Admin PATCH `{ assignedTo: <agentBId> }` | `200`; assignee changed |
| AC-7.3 | Unassign | Ticket assigned | Agent PATCH `{ assignedTo: null }` | `200`; `assignedTo: null` |
| AC-7.4 | Customer forbidden | Customer authenticated | PATCH `{ assignedTo: <anyId> }` | `403 Forbidden` |
| AC-7.5 | Invalid assignee | Agent authenticated | PATCH `{ assignedTo: <customerId> }` | `400` or `422`; cannot assign to CUSTOMER role |

---

## AC-8: Priority Update

**Maps to:** FR-3.3, Authorization Matrix

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-8.1 | Agent sets critical | Agent authenticated | PATCH `{ priority: CRITICAL }` | `200`; priority updated |
| AC-8.2 | Admin sets low | Admin authenticated | PATCH `{ priority: LOW }` | `200`; priority updated |
| AC-8.3 | Customer forbidden | Customer authenticated | PATCH `{ priority: HIGH }` | `403 Forbidden` |
| AC-8.4 | Invalid priority | Agent authenticated | PATCH `{ priority: URGENT }` | `400`; validation error |

---

## AC-9: Comments

**Maps to:** FR-4.1, FR-4.2, FR-4.3

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-9.1 | Agent adds comment | Agent can view ticket | POST `/api/v1/tickets/:id/comments` `{ message }` | `201`; comment with `id`, `createdBy`, `createdAt` |
| AC-9.2 | Customer on own ticket | Customer owns ticket | POST comment | `201` |
| AC-9.3 | Customer on other's ticket | Customer does not own ticket | POST comment | `403 Forbidden` |
| AC-9.4 | Chronological order | Multiple comments exist | GET ticket detail | Comments ordered `createdAt` ascending |
| AC-9.5 | Empty message | Authorized user | POST `{ message: "" }` | `400`; validation error |

---

## AC-10: Ticket Detail

**Maps to:** FR-1.2, FR-4.2

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-10.1 | Full detail | Ticket with comments, creator, assignee | Authorized user GET `/api/v1/tickets/:id` | `200`; includes `createdBy { id, name, email, role }`, `assignedTo` (or null), `comments[]` with nested `createdBy` |
| AC-10.2 | Customer own ticket | Customer owns ticket | GET detail | `200` |
| AC-10.3 | Customer other's ticket | Customer does not own ticket | GET detail | `403 Forbidden` |
| AC-10.4 | Not found | Invalid UUID format | GET detail | `400 Bad Request` |
| AC-10.5 | Missing ticket | Valid UUID, no record | GET detail | `404 Not Found` |

---

## AC-11: Error Handling

**Maps to:** NFR-3, NFR-4, FR-6.4

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-11.1 | 404 Not Found | Ticket does not exist | GET/PATCH `/api/v1/tickets/:id` | `404`; `{ error: { code: "NOT_FOUND", message } }` |
| AC-11.2 | 400 Bad Request | Malformed UUID in path | GET `/api/v1/tickets/not-a-uuid` | `400`; `{ error: { code: "VALIDATION_ERROR", ... } }` |
| AC-11.3 | 401 Unauthorized | No `X-User-Id` header | Any protected endpoint | `401`; `{ error: { code: "UNAUTHORIZED", message } }` |
| AC-11.4 | 401 Invalid user | Unknown user ID in header | Any protected endpoint | `401` |
| AC-11.5 | 403 Forbidden | Customer accesses other's ticket | GET detail | `403`; `{ error: { code: "FORBIDDEN", message } }` |
| AC-11.6 | Consistent shape | Any error response | — | Body always has `error.code` and `error.message` |

---

## AC-12: Frontend UX

**Maps to:** NFR-5, FR-5

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| AC-12.1 | Loading state | User navigates to ticket list | Data fetching | Skeleton or spinner displayed |
| AC-12.2 | Empty state | No tickets for user | List loads | Friendly empty state with CTA to create ticket (Customer) |
| AC-12.3 | Error state | API returns 500 | List loads | Error alert with retry option |
| AC-12.4 | Form validation | User submits invalid create form | Blur/submit | Inline field errors from client Zod validation |
| AC-12.5 | Server validation display | API returns 400 field errors | Form submit | Server errors mapped to form fields |
| AC-12.6 | Invalid transition feedback | API returns 422 | User changes status | Snackbar or dialog shows server message |
| AC-12.7 | Role-based UI | Customer logged in | View ticket detail | Assign and priority controls hidden or disabled |
| AC-12.8 | Confirmation dialog | User cancels or closes ticket | Click destructive action | Confirmation dialog before submit |
| AC-12.9 | Success feedback | Ticket created | Submit succeeds | Snackbar confirmation; navigate or refresh list |

---

## AC-13: Testing

**Maps to:** NFR-6

| # | Requirement | Verification |
|---|-------------|--------------|
| AC-13.1 | Backend integration tests cover AC-1 through AC-11 | `apps/api` test suite passes |
| AC-13.2 | Dedicated state machine test suite | All valid (AC-5) and invalid (AC-6) transitions tested |
| AC-13.3 | Validation test suite | Zod schemas tested for boundary values |
| AC-13.4 | Frontend RTL tests | List, detail, form error display (AC-12.1–AC-12.5) |
| AC-13.5 | Coverage report | `npm test` (workspace root) produces coverage artifact referenced in [test-results.md](./test-results.md) |
| AC-13.6 | Test isolation | Tests do not depend on execution order; DB reset between suites |

---

## AC-14: Documentation

**Maps to:** NFR-9

| # | Requirement | Verification |
|---|-------------|--------------|
| AC-14.1 | All mandated repo files exist | Manual checklist against project spec |
| AC-14.2 | Phase 1 docs complete | `requirements-analysis.md`, `acceptance-criteria.md` are non-placeholder |
| AC-14.3 | Prompt history | `ai-prompts/planning.md` contains P001 entry for requirement analysis session |
| AC-14.4 | README setup | README includes tech stack, monorepo structure, env vars, migrate/seed/run instructions, and API endpoint table |
| AC-14.5 | Implementation plan | `implementation-plan.md` outlines Phases 1–6 |
| AC-14.6 | Phase 2 design docs | `design-notes.md`, `api-contract.md`, `data-model.md`, `ui-flow.md`, `test-strategy.md` are complete (non-placeholder) |

---

## Requirement Traceability Matrix

| AC | FR | NFR |
|----|----|-----|
| AC-1 | FR-1.1, FR-6.4 | NFR-2, NFR-3 |
| AC-2 | FR-1.3, FR-6.3 | NFR-4 |
| AC-3 | FR-2.1, FR-2.5 | — |
| AC-4 | FR-2.2 | NFR-2 |
| AC-5, AC-6 | FR-5 | NFR-3 |
| AC-7 | FR-3.1, FR-3.2 | — |
| AC-8 | FR-3.3 | — |
| AC-9 | FR-4.1–FR-4.3 | NFR-2 |
| AC-10 | FR-1.2, FR-4.2 | — |
| AC-11 | FR-6.4 | NFR-3, NFR-4 |
| AC-12 | FR-5 | NFR-5 |
| AC-13 | — | NFR-6 |
| AC-14 | — | NFR-9 |
