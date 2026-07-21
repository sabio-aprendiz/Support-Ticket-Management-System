# API Contract

**Phase:** 2 — Architecture & Database Design  
**Version:** 1.0  
**Date:** 2026-07-21  
**Status:** Complete

REST API specification for the Support Ticket Management System. Base URL: `/api/v1`. All protected endpoints require the `X-User-Id` header.

---

## 1. Authentication

| Header | Required | Description |
|--------|----------|-------------|
| `X-User-Id` | Yes (protected routes) | UUID of a seeded user |
| `Content-Type` | Yes (POST/PATCH) | `application/json` |

**Demo user IDs** (from seed):

| Role | ID | Name |
|------|-----|------|
| ADMIN | `a0000001-0001-4001-8001-000000000001` | Alex Admin |
| AGENT | `a0000002-0002-4002-8002-000000000002` | Jordan Agent |
| CUSTOMER | `c0000001-0001-4001-8001-000000000001` | Sam Customer |

---

## 2. Error Response Shape

All errors return:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {}
  }
}
```

`details` is optional. Shapes vary by error code (see Section 3).

---

## 3. Error Codes

| Code | HTTP | Description | `details` shape |
|------|------|-------------|-----------------|
| `UNAUTHORIZED` | 401 | Missing or unknown `X-User-Id` | — |
| `FORBIDDEN` | 403 | Authenticated but action not permitted | — |
| `NOT_FOUND` | 404 | Resource does not exist | — |
| `VALIDATION_ERROR` | 400 | Request validation failed | `[{ "path": "field", "message": "..." }]` |
| `INVALID_STATUS_TRANSITION` | 422 | State machine rejected transition | `{ "currentStatus", "requestedStatus", "allowedTransitions" }` |

---

## 4. Shared Types

### UserSummary

```json
{
  "id": "uuid",
  "name": "string",
  "email": "string",
  "role": "ADMIN | AGENT | CUSTOMER"
}
```

### PaginationMeta

```json
{
  "page": 1,
  "limit": 20,
  "total": 42,
  "totalPages": 3
}
```

### TicketResponse

```json
{
  "id": "uuid",
  "title": "string",
  "description": "string",
  "priority": "LOW | MEDIUM | HIGH | CRITICAL",
  "status": "OPEN | IN_PROGRESS | RESOLVED | CLOSED | CANCELLED",
  "assignedTo": "UserSummary | null",
  "createdBy": "UserSummary",
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601"
}
```

### TicketDetailResponse

Extends `TicketResponse` with:

```json
{
  "comments": [
    {
      "id": "uuid",
      "message": "string",
      "createdBy": "UserSummary",
      "createdAt": "ISO-8601"
    }
  ]
}
```

Comments ordered by `createdAt` ascending.

---

## 5. Endpoints

### 5.1 Health Check

| | |
|---|---|
| **Method / Path** | `GET /health` |
| **Auth** | None |
| **AC** | — |

**Response `200`:**

```json
{ "status": "ok" }
```

---

### 5.2 List Tickets

| | |
|---|---|
| **Method / Path** | `GET /api/v1/tickets` |
| **Auth** | Required |
| **AC** | AC-2, AC-3, AC-4 |

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | integer | `1` | Page number (≥ 1) |
| `limit` | integer | `20` | Items per page (1–100) |
| `q` | string | — | Case-insensitive search on title and description |
| `status` | string | — | Comma-separated statuses, e.g. `OPEN,IN_PROGRESS` |
| `priority` | string | — | Comma-separated priorities, e.g. `HIGH,CRITICAL` |
| `assignedTo` | uuid | — | Filter by assignee (Admin/Agent only; Customer → 403) |

**Visibility:**

- **Customer:** Only tickets where `createdBy.id` = authenticated user
- **Agent / Admin:** All tickets

**Response `200`:**

```json
{
  "data": [ "TicketResponse" ],
  "meta": { "page": 1, "limit": 20, "total": 8, "totalPages": 1 }
}
```

Sorted by `updatedAt` descending.

**Errors:** `400` (invalid query), `401`, `403` (Customer using `assignedTo`)

---

### 5.3 Create Ticket

| | |
|---|---|
| **Method / Path** | `POST /api/v1/tickets` |
| **Auth** | Required |
| **AC** | AC-1 |

**Request Body:**

```json
{
  "title": "string (1–200 chars, required)",
  "description": "string (1–5000 chars, required)",
  "priority": "LOW | MEDIUM | HIGH | CRITICAL (optional, default MEDIUM)"
}
```

**Response `201`:** `TicketResponse` with `status: OPEN`, `assignedTo: null`, `createdBy` = authenticated user.

**Errors:** `400` (validation), `401`

---

### 5.4 Get Ticket Detail

| | |
|---|---|
| **Method / Path** | `GET /api/v1/tickets/:id` |
| **Auth** | Required |
| **AC** | AC-10 |

**Path Params:** `id` — UUID

**Response `200`:** `TicketDetailResponse`

**Errors:** `400` (malformed UUID), `401`, `403` (Customer viewing other's ticket), `404`

---

### 5.5 Update Ticket

| | |
|---|---|
| **Method / Path** | `PATCH /api/v1/tickets/:id` |
| **Auth** | Required |
| **AC** | AC-5, AC-6, AC-7, AC-8 |

**Request Body** (all fields optional; at least one required):

```json
{
  "title": "string (1–200)",
  "description": "string (1–5000)",
  "priority": "LOW | MEDIUM | HIGH | CRITICAL",
  "status": "OPEN | IN_PROGRESS | RESOLVED | CLOSED | CANCELLED",
  "assignedTo": "uuid | null"
}
```

**RBAC Rules:**

| Field | Admin | Agent | Customer |
|-------|:-----:|:-----:|:--------:|
| `title`, `description` | ✓ | ✓ | Own tickets only |
| `priority` | ✓ | ✓ | ✗ → 403 |
| `assignedTo` | ✓ | ✓ | ✗ → 403 |
| `status` | ✓ (valid transitions) | ✓ (valid transitions) | Own tickets: `OPEN → CANCELLED` only; other transitions → 403 |

**Assignment validation:** `assignedTo` must reference a user with role `AGENT` or `ADMIN`. Assigning to `CUSTOMER` → `400 VALIDATION_ERROR`.

**Status validation:** Invalid transition → `422 INVALID_STATUS_TRANSITION`:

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

**Response `200`:** `TicketResponse` (without embedded comments)

**Errors:** `400`, `401`, `403`, `404`, `422`

---

### 5.6 Add Comment

| | |
|---|---|
| **Method / Path** | `POST /api/v1/tickets/:id/comments` |
| **Auth** | Required |
| **AC** | AC-9 |

**Request Body:**

```json
{
  "message": "string (1–2000 chars, required)"
}
```

**Response `201`:**

```json
{
  "id": "uuid",
  "message": "string",
  "createdBy": "UserSummary",
  "createdAt": "ISO-8601"
}
```

**Errors:** `400`, `401`, `403` (Customer on other's ticket), `404`

---

### 5.7 List Users

| | |
|---|---|
| **Method / Path** | `GET /api/v1/users` |
| **Auth** | Required |
| **AC** | AC-7 (assignment dropdown) |

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `role` | string | Optional filter: `AGENT`, `ADMIN`, or comma-separated |

Default for assignment UI: `?role=AGENT,ADMIN`

**Visibility:** Admin and Agent only. Customer → `403`.

**Response `200`:**

```json
{
  "data": [ "UserSummary" ]
}
```

**Errors:** `401`, `403`

---

## 6. Endpoint Summary Table

| Method | Path | Auth | AC |
|--------|------|:----:|-----|
| `GET` | `/health` | — | — |
| `GET` | `/api/v1/tickets` | ✓ | AC-2, AC-3, AC-4 |
| `POST` | `/api/v1/tickets` | ✓ | AC-1 |
| `GET` | `/api/v1/tickets/:id` | ✓ | AC-10 |
| `PATCH` | `/api/v1/tickets/:id` | ✓ | AC-5, AC-6, AC-7, AC-8 |
| `POST` | `/api/v1/tickets/:id/comments` | ✓ | AC-9 |
| `GET` | `/api/v1/users` | ✓ | AC-7 |

---

## 7. HTTP Status Code Mapping

| Status | When |
|--------|------|
| `200` | Successful GET, PATCH |
| `201` | Successful POST (create ticket, add comment) |
| `400` | Validation error (body, query, path) |
| `401` | Missing/invalid authentication |
| `403` | RBAC denial |
| `404` | Resource not found |
| `422` | Invalid status transition |
| `500` | Unhandled server error |

---

## 8. Acceptance Criteria Traceability

| AC | Endpoints / Behaviors |
|----|----------------------|
| **AC-1** | `POST /api/v1/tickets` — create with defaults, validation, 401 |
| **AC-2** | `GET /api/v1/tickets` — role visibility, pagination, sort |
| **AC-3** | `GET /api/v1/tickets?q=` — search with role scope |
| **AC-4** | `GET /api/v1/tickets?status=` — multi-value filter, validation |
| **AC-5** | `PATCH` valid status transitions |
| **AC-6** | `PATCH` invalid transitions → 422; customer role restrictions → 403 |
| **AC-7** | `PATCH assignedTo`; `GET /api/v1/users`; assignee role validation |
| **AC-8** | `PATCH priority`; customer forbidden |
| **AC-9** | `POST /api/v1/tickets/:id/comments` |
| **AC-10** | `GET /api/v1/tickets/:id` with nested relations |
| **AC-11** | Consistent error shape across all endpoints |

---

## Related Documents

- [design-notes.md](./design-notes.md) — Architecture and middleware
- [data-model.md](./data-model.md) — Entity definitions
- [acceptance-criteria.md](./acceptance-criteria.md) — Full AC definitions
- [test-strategy.md](./test-strategy.md) — API test mapping
