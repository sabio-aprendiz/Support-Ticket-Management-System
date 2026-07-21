# Design Notes — Architecture

**Phase:** 2 — Architecture & Database Design  
**Version:** 1.0  
**Date:** 2026-07-21  
**Status:** Complete

This document defines the system architecture, folder structure, middleware pipeline, and cross-cutting concerns before application code is written in Phase 3/4.

---

## 1. Architectural Style

The system follows **Clean Architecture** with three primary layers inside `apps/api`. Dependencies point inward: Controllers depend on Services; Services depend on Repositories; Repositories depend on Prisma only.

```mermaid
flowchart TB
  subgraph presentation [Presentation Layer]
    Routes[Routes / Controllers]
    MW[Middleware]
  end

  subgraph application [Application Layer]
    Services[Services]
    SM[TicketStatusService]
    AuthZ[Authorization Helpers]
  end

  subgraph infrastructure [Infrastructure Layer]
    Repos[Repositories]
    Prisma[Prisma Client]
    Config[Config / Logger]
  end

  subgraph external [External]
    PG[(PostgreSQL)]
    Shared["packages/shared (Zod, enums)"]
  end

  Routes --> MW
  MW --> Routes
  Routes --> Services
  Services --> SM
  Services --> AuthZ
  Services --> Repos
  Repos --> Prisma
  Prisma --> PG
  Routes --> Shared
  Services --> Shared
```

### Layer Responsibilities

| Layer | Responsibility | Must NOT |
|-------|----------------|----------|
| **Controller** | HTTP parsing, status codes, DTO mapping | Contain business rules or DB queries |
| **Service** | Business logic, RBAC, state machine, orchestration | Know about Express `req`/`res` |
| **Repository** | Prisma queries, transactions, data mapping | Enforce authorization or status rules |

---

## 2. Backend Folder Structure (`apps/api`)

```
apps/api/
├── prisma/
│   ├── schema.prisma          # Source of truth for DB schema (Phase 3)
│   ├── migrations/            # Generated migrations
│   └── seed.ts                # Prisma seed script
├── src/
│   ├── app.ts                 # Express app factory (no listen)
│   ├── server.ts              # HTTP server entry
│   ├── config/
│   │   ├── index.ts           # Typed env config (Zod-validated)
│   │   └── logger.ts          # Pino or console logger wrapper
│   ├── middleware/
│   │   ├── auth.ts            # X-User-Id stub; attaches req.user
│   │   ├── validate.ts        # Zod body/query/params validation
│   │   ├── errorHandler.ts    # Centralized error → JSON response
│   │   └── notFound.ts        # 404 for unknown routes
│   ├── routes/
│   │   ├── index.ts           # Mounts /api/v1/*
│   │   ├── tickets.routes.ts
│   │   ├── comments.routes.ts
│   │   └── users.routes.ts
│   ├── controllers/
│   │   ├── ticket.controller.ts
│   │   ├── comment.controller.ts
│   │   └── user.controller.ts
│   ├── services/
│   │   ├── ticket.service.ts
│   │   ├── ticketStatus.service.ts   # State machine enforcement
│   │   ├── comment.service.ts
│   │   └── user.service.ts
│   ├── repositories/
│   │   ├── ticket.repository.ts
│   │   ├── comment.repository.ts
│   │   └── user.repository.ts
│   ├── lib/
│   │   ├── prisma.ts          # Singleton PrismaClient
│   │   ├── errors.ts          # AppError hierarchy
│   │   └── pagination.ts      # Offset/limit helpers
│   └── types/
│       └── express.d.ts         # Augment Request with user
├── tests/
│   ├── setup.ts               # Test DB lifecycle
│   ├── helpers/
│   │   ├── app.ts             # Supertest app instance
│   │   └── fixtures.ts        # Seed users/tickets for tests
│   ├── integration/
│   │   ├── tickets.test.ts
│   │   ├── comments.test.ts
│   │   ├── users.test.ts
│   │   └── stateMachine.test.ts
│   └── unit/
│       └── ticketStatus.service.test.ts
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 3. Frontend Folder Structure (`apps/web`)

```
apps/web/
├── src/
│   ├── main.tsx               # React root + providers
│   ├── App.tsx                # Router shell
│   ├── api/
│   │   ├── client.ts          # fetch wrapper with X-User-Id
│   │   ├── tickets.ts         # TanStack Query hooks / API calls
│   │   ├── comments.ts
│   │   └── users.ts
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx
│   │   │   ├── Header.tsx
│   │   │   └── UserSwitcher.tsx   # Demo role switcher
│   │   ├── tickets/
│   │   │   ├── TicketList.tsx
│   │   │   ├── TicketListFilters.tsx
│   │   │   ├── TicketCard.tsx
│   │   │   ├── TicketDetail.tsx
│   │   │   ├── TicketForm.tsx
│   │   │   ├── StatusSelect.tsx
│   │   │   ├── PrioritySelect.tsx
│   │   │   ├── AssigneeSelect.tsx
│   │   │   └── CommentList.tsx
│   │   └── common/
│   │       ├── LoadingSkeleton.tsx
│   │       ├── EmptyState.tsx
│   │       ├── ErrorAlert.tsx
│   │       ├── ConfirmDialog.tsx
│   │       └── StatusChip.tsx
│   ├── pages/
│   │   ├── TicketListPage.tsx
│   │   ├── TicketDetailPage.tsx
│   │   └── CreateTicketPage.tsx
│   ├── hooks/
│   │   ├── useCurrentUser.ts  # Reads selected user from context
│   │   └── useRole.ts         # Role-based visibility helpers
│   ├── context/
│   │   └── UserContext.tsx    # Demo user selection state
│   ├── theme/
│   │   └── index.ts           # MUI theme
│   └── utils/
│       └── errors.ts          # Map API errors to UI messages
├── tests/
│   ├── setup.ts
│   └── components/
│       ├── TicketList.test.tsx
│       ├── TicketForm.test.tsx
│       └── TicketDetail.test.tsx
├── index.html
├── vite.config.ts
├── package.json
└── tsconfig.json
```

---

## 4. Middleware Pipeline

Request flow for protected API routes:

```mermaid
sequenceDiagram
  participant C as Client
  participant R as Router
  participant A as authMiddleware
  participant V as validateMiddleware
  participant Ctrl as Controller
  participant S as Service
  participant E as errorHandler

  C->>R: HTTP request
  R->>A: authenticate
  alt missing/invalid X-User-Id
    A-->>E: AppError UNAUTHORIZED
    E-->>C: 401 JSON
  else valid user
    A->>V: req.user attached
    V->>Ctrl: validated body/query/params
    alt validation failure
      V-->>E: AppError VALIDATION_ERROR
      E-->>C: 400 JSON
    else valid
      Ctrl->>S: business call
      alt forbidden / not found / invalid transition
        S-->>E: AppError
        E-->>C: 403/404/422 JSON
      else success
        S-->>Ctrl: result
        Ctrl-->>C: 200/201 JSON
      end
    end
  end
```

### Middleware Order (per route group)

1. **`authMiddleware`** — Validates `Authorization: Bearer <jwt>` (or `X-User-Id` in integration tests). Loads active user from DB, attaches `req.user`. Missing, invalid, or inactive user → `401 UNAUTHORIZED`.
2. **`validateMiddleware(schema)`** — Validates `body`, `query`, and/or `params` via shared Zod schemas. Failure → `400 VALIDATION_ERROR` with `details: [{ path, message }]`.
3. **Controller handler** — Thin; delegates to service.
4. **`errorHandler`** (global, last) — Maps `AppError` subclasses to HTTP status and consistent JSON shape.

### Authentication

JWT-based auth with `POST /api/v1/auth/login`, `POST /api/v1/auth/register`, and `GET /api/v1/auth/me`. Passwords stored as bcrypt hashes. Removed agents are soft-deleted via `isActive: false`. Admin agent management at `DELETE /api/v1/users/agents/:id` with ticket reassignment strategies (`distribute` | `unassign`).

```typescript
// auth.ts exports authenticate(); validates JWT and attaches req.user
interface AuthContext {
  userId: string;
  role: Role;
  email: string;
  name: string;
}
```

---

## 5. `packages/shared` Strategy

Shared code lives in `packages/shared` and is imported by both `apps/api` and `apps/web`.

```
packages/shared/
├── src/
│   ├── index.ts               # Re-exports
│   ├── enums/
│   │   ├── role.ts
│   │   ├── priority.ts
│   │   └── status.ts
│   ├── schemas/
│   │   ├── ticket.ts          # createTicket, updateTicket, listQuery
│   │   ├── comment.ts
│   │   ├── user.ts
│   │   └── common.ts          # pagination, uuid param
│   └── constants/
│       └── stateMachine.ts    # ALLOWED_TRANSITIONS map
├── package.json
└── tsconfig.json
```

| Export | Used By | Purpose |
|--------|---------|---------|
| `Role`, `Priority`, `Status` enums | API + Web | Single source of truth for enum values |
| Zod input schemas | API (validation) + Web (forms) | Prevent FE/BE drift |
| `ALLOWED_TRANSITIONS` | API service + Web status dropdown | UI shows only valid next states; server still enforces |
| Response types (inferred from Zod) | Web | Typed API responses |

**Rule:** API request validation uses the same Zod schemas as React Hook Form resolvers on the frontend. API response shapes are documented in [api-contract.md](./api-contract.md); TypeScript types are inferred in Phase 3/4.

---

## 6. Error Handling

All API errors use a single shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [{ "path": "title", "message": "Title is required" }]
  }
}
```

| Code | HTTP | When |
|------|------|------|
| `UNAUTHORIZED` | 401 | Missing/invalid `X-User-Id` |
| `FORBIDDEN` | 403 | Authenticated but not permitted (RBAC) |
| `NOT_FOUND` | 404 | Resource does not exist |
| `VALIDATION_ERROR` | 400 | Zod or business validation failure |
| `INVALID_STATUS_TRANSITION` | 422 | State machine rejection |

`AppError` base class in `apps/api/src/lib/errors.ts` carries `code`, `message`, `statusCode`, and optional `details`. Unknown errors → `500` with generic message (no stack trace in response).

---

## 7. Logging and Configuration

### Configuration (`apps/api/src/config/index.ts`)

Environment variables validated at startup with Zod:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | `development` \| `test` \| `production` |
| `PORT` | No | `3001` | API listen port |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `LOG_LEVEL` | No | `info` | `debug` \| `info` \| `warn` \| `error` |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Vite dev server origin |

Frontend (`apps/web`):

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:3001/api/v1` | API base URL |

### Logging

- **Development:** Structured console logs via a thin `logger` wrapper.
- **Production:** JSON logs (Pino recommended; optional dependency in Phase 3).
- **What to log:** Request method/path, status code, duration, error code. **Never log** `X-User-Id` values in production without redaction (demo only).
- **What NOT to log:** Passwords (N/A in MVP), full request bodies with PII beyond ticket content.

---

## 8. API Versioning

All routes are prefixed with **`/api/v1`**. Version in URL allows future breaking changes under `/api/v2` without disrupting existing clients.

```
GET  /api/v1/tickets
POST /api/v1/tickets
GET  /api/v1/tickets/:id
PATCH /api/v1/tickets/:id
POST /api/v1/tickets/:id/comments
GET  /api/v1/users
GET  /health                 # Unversioned health check (no auth)
```

---

## 9. Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| API prefix | `/api/v1` | Versioning headroom (OQ-1 resolved) |
| Zod error `details` | `[{ path, message }]` | Matches AC-11; easy form field mapping (OQ-6 resolved) |
| State machine location | `TicketStatusService` | Single enforcement point; testable in isolation |
| Customer status changes | `OPEN → CANCELLED` only | Per authorization matrix (OQ-2 resolved) |
| Agent ticket scope | Any ticket | MVP simplicity (OQ-4 resolved) |
| Priority filter | Included in API contract | Low cost; supports AC-3/4 combined queries (OQ-5 resolved) |
| OpenAPI/Swagger | Documented in `api-contract.md` only | Serving Swagger UI deferred post-MVP (OQ-3) |
| Pagination | Offset-based (`page`, `limit`) | Simple; sufficient for MVP dataset sizes |

---

## 10. Deferred to Phase 3

- Prisma schema file and migrations
- Shared package TypeScript implementation
- Express app bootstrap and route wiring
- Actual middleware and service implementations
- Health check endpoint implementation

---

## Related Documents

- [data-model.md](./data-model.md) — Entity definitions and indexes
- [api-contract.md](./api-contract.md) — REST endpoints and DTOs
- [ui-flow.md](./ui-flow.md) — Frontend routes and components
- [test-strategy.md](./test-strategy.md) — Testing approach
- [requirements-analysis.md](./requirements-analysis.md) — FR/NFR source
