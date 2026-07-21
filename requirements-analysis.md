# Requirements Analysis — Support Ticket Management System

**Phase:** 1 — Requirement Analysis  
**Version:** 1.0  
**Date:** 2026-07-21  
**Status:** Complete — All phases delivered (2026-07-21)

> **Post-MVP update (auth & user management):** The system now uses JWT login (`POST /auth/login`), self-registration (`POST /auth/register` for Customer/Agent), and admin agent management (`/agents` UI, `POST/DELETE /users/agents`). See [api-contract.md](./api-contract.md) and [ui-flow.md](./ui-flow.md). The original `X-User-Id` demo auth remains available for integration tests only.

---

## 1. Problem Statement

Organizations need a reliable way to capture, track, and resolve customer support requests. Without a structured system, tickets get lost in email threads, ownership is unclear, and status changes are inconsistent across channels.

This project delivers a **Support Ticket Management System** that:

- Lets customers submit and track their own support requests
- Gives agents a shared queue with assignment, priority, and status workflows
- Enforces a **backend-validated state machine** so ticket lifecycle rules cannot be bypassed from the UI
- Supports search, filtering, and threaded comments on each ticket
- Demonstrates production engineering practices: strict TypeScript, layered architecture, comprehensive tests, and full AI-assisted development documentation

The MVP targets a **single-tenant** deployment with **auth-ready** architecture (demo identity via `X-User-Id` header) rather than full login flows.

---

## 2. Stakeholders and Personas

| Stakeholder | Interest |
|-------------|----------|
| **Customer** | Fast resolution; visibility into ticket status |
| **Support Agent** | Clear queue; ability to assign, prioritize, and resolve work |
| **Admin** | Full visibility and control over tickets and users |
| **Engineering / QA** | Testable APIs, predictable errors, maintainable codebase |
| **Reviewer** | Evidence of structured AI-assisted SDLC (docs, tests, prompt history) |

### Personas

| Persona | Goals | Pain Points | System Touchpoints |
|---------|-------|-------------|-------------------|
| **Admin (Alex)** | Oversee all tickets; reassign escalations; audit workload | No single view of open critical tickets | List all tickets, assign any ticket, change any field |
| **Agent (Jordan)** | Work assigned queue; update status; collaborate via comments | Unclear ownership; invalid status jumps | Assigned tickets, status transitions, comments |
| **Customer (Sam)** | Submit issues; follow progress; add context | Opaque support process | Create ticket, view own tickets, comment on own tickets |

### Persona Interaction Diagram

```mermaid
flowchart TB
  subgraph personas [Personas]
    Admin[Admin - Alex]
    Agent[Agent - Jordan]
    Customer[Customer - Sam]
  end

  subgraph frontend [React Web App]
    UI[Ticket UI]
  end

  subgraph backend [Express API]
    API[REST API]
    Auth[Auth Middleware - X-User-Id]
    SM[Status State Machine]
    RBAC[Role Authorization]
  end

  subgraph data [Data Layer]
    DB[(PostgreSQL)]
  end

  Admin --> UI
  Agent --> UI
  Customer --> UI
  UI -->|HTTPS JSON| API
  API --> Auth
  Auth --> RBAC
  RBAC --> SM
  SM --> DB
```

---

## 3. Functional Requirements

### FR-1: Ticket CRUD

| ID | Requirement |
|----|-------------|
| FR-1.1 | **Create** — Authenticated users may create a ticket with `title` (required, 1–200 chars), `description` (required, 1–5000 chars), and optional `priority` (default: `MEDIUM`). New tickets start with `status = OPEN` and `createdBy` set to the authenticated user. |
| FR-1.2 | **Read (single)** — Authorized users may retrieve a ticket by ID including creator, assignee, timestamps, and comments. |
| FR-1.3 | **Read (list)** — Authorized users may list tickets with pagination (default 20/page), sorted by `updatedAt` descending. Visibility is role-scoped (see Authorization Matrix). |
| FR-1.4 | **Update** — Authorized users may update `title`, `description`, `priority`, `status`, and `assignedTo` subject to RBAC and state machine rules. `createdBy` and `createdAt` are immutable. |

### FR-2: Search and Filter

| ID | Requirement |
|----|-------------|
| FR-2.1 | **Search** — Case-insensitive search on `title` and `description` via query parameter `q`. Results respect role visibility. |
| FR-2.2 | **Filter by status** — Multi-value filter via `status` (comma-separated), e.g. `?status=OPEN,IN_PROGRESS`. |
| FR-2.3 | **Filter by priority** — Optional enhancement: multi-value `priority` filter. Included if schedule permits. |
| FR-2.4 | **Filter by assignee** — Admin/Agent may filter by `assignedTo` user ID. Customers cannot use this filter. |
| FR-2.5 | **Combined queries** — Search, status filter, and pagination may be combined in a single request. |

### FR-3: Assignment and Priority

| ID | Requirement |
|----|-------------|
| FR-3.1 | **Assign** — Admin and Agent may assign or reassign a ticket to a user with role `AGENT` or `ADMIN`. |
| FR-3.2 | **Unassign** — Admin and Agent may set `assignedTo` to `null`. |
| FR-3.3 | **Priority** — Admin and Agent may set priority to `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`. Customers cannot change priority. |
| FR-3.4 | **Assignment independence** — Assignment and priority changes are permitted regardless of ticket status (unless explicitly restricted in Phase 2 API design). |

### FR-4: Comments

| ID | Requirement |
|----|-------------|
| FR-4.1 | **Add comment** — Authorized users may POST a comment with `message` (required, 1–2000 chars) on a ticket they can access. |
| FR-4.2 | **List comments** — Ticket detail includes comments ordered by `createdAt` ascending. |
| FR-4.3 | **Customer scope** — Customers may comment only on tickets they created. |
| FR-4.4 | **Immutability** — Comments cannot be edited or deleted in MVP. |

### FR-5: State Machine (Backend-Enforced)

Status transitions are validated server-side. Invalid transitions return **HTTP 422** with error code `INVALID_STATUS_TRANSITION`.

#### State Diagram

```mermaid
stateDiagram-v2
  [*] --> OPEN
  OPEN --> IN_PROGRESS: start work
  OPEN --> CANCELLED: cancel
  IN_PROGRESS --> RESOLVED: resolve
  IN_PROGRESS --> CANCELLED: cancel
  RESOLVED --> CLOSED: close
  CLOSED --> [*]
  CANCELLED --> [*]
```

#### Allowed Transitions

| From | To | Trigger / Notes |
|------|----|-----------------|
| `OPEN` | `IN_PROGRESS` | Agent/Admin starts work; Customer may not self-transition |
| `OPEN` | `CANCELLED` | Cancel before work begins |
| `IN_PROGRESS` | `RESOLVED` | Issue fixed, pending confirmation |
| `IN_PROGRESS` | `CANCELLED` | Work abandoned |
| `RESOLVED` | `CLOSED` | Ticket finalized |
| `CLOSED` | — | **Terminal** — no further status changes |
| `CANCELLED` | — | **Terminal** — no further status changes |

#### Rejected Transitions (examples)

| From | To | Reason |
|------|----|--------|
| `OPEN` | `RESOLVED` | Must pass through `IN_PROGRESS` |
| `OPEN` | `CLOSED` | Must follow full lifecycle |
| `RESOLVED` | `OPEN` | No reopen in MVP |
| `RESOLVED` | `CANCELLED` | Terminal path already passed |
| `IN_PROGRESS` | `OPEN` | No rollback in MVP |
| Any terminal | Any | `CLOSED` and `CANCELLED` are final |

### FR-6: Users

| ID | Requirement |
|----|-------------|
| FR-6.1 | **Seed users** — Database seed provides at least one user per role (`ADMIN`, `AGENT`, `CUSTOMER`). |
| FR-6.2 | **List users** — Admin and Agent may list users (for assignment dropdowns). Customers receive `403`. |
| FR-6.3 | **Role storage** — User `role` is persisted and used for all authorization decisions. |
| FR-6.4 | **Demo authentication** — Requests include `X-User-Id` header with a valid seeded user UUID. Missing/invalid header returns `401`. |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement |
|----|----------|-------------|
| NFR-1 | Type Safety | Strict TypeScript (`strict: true`) on frontend and backend; shared enums/types in `packages/shared` where practical |
| NFR-2 | Validation | Zod schemas for all API inputs; Prisma constraints and foreign keys at persistence layer |
| NFR-3 | Error Handling | Centralized error handler; consistent JSON shape: `{ error: { code, message, details? } }` |
| NFR-4 | API Design | RESTful resources; appropriate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `422`, `500`) |
| NFR-5 | UI/UX | Responsive Material UI; loading skeletons, empty states, error alerts, snackbars, confirmation dialogs for destructive actions |
| NFR-6 | Testability | Vitest + Supertest (API); Vitest + React Testing Library (UI); coverage report artifact |
| NFR-7 | Maintainability | Clean Architecture: Controller → Service → Repository; SOLID, DRY, KISS |
| NFR-8 | Auth Readiness | Pluggable auth middleware interface; MVP uses `X-User-Id` stub swappable for JWT/session later |
| NFR-9 | Documentation | All mandated markdown files; Mermaid diagrams; prompt history under `ai-prompts/` |
| NFR-10 | Data Persistence | PostgreSQL via Prisma migrations; seed script; indexes on frequently queried columns |

---

## 5. Conceptual Data Model

```mermaid
erDiagram
  User ||--o{ Ticket : creates
  User ||--o{ Ticket : "assigned to"
  User ||--o{ Comment : writes
  Ticket ||--o{ Comment : contains

  User {
    uuid id PK
    string name
    string email UK
    enum role
    datetime createdAt
    datetime updatedAt
  }

  Ticket {
    uuid id PK
    string title
    text description
    enum priority
    enum status
    uuid assignedTo FK "nullable"
    uuid createdBy FK
    datetime createdAt
    datetime updatedAt
  }

  Comment {
    uuid id PK
    uuid ticketId FK
    text message
    uuid createdBy FK
    datetime createdAt
  }
```

### Enumerations

| Enum | Values |
|------|--------|
| **Role** | `ADMIN`, `AGENT`, `CUSTOMER` |
| **Priority** | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| **Status** | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, `CANCELLED` |

### Planned Indexes

- `User.email` (unique)
- `Ticket.status`
- `Ticket.createdBy`
- `Ticket.assignedTo`
- `Ticket.updatedAt`
- `Comment.ticketId`

---

## 6. Authorization Matrix

| Action | Admin | Agent | Customer |
|--------|:-----:|:-----:|:--------:|
| Create ticket | ✓ | ✓ | ✓ |
| List all tickets | ✓ | ✓ | Own only |
| View ticket detail | ✓ | ✓ | Own only |
| Update title/description | ✓ | ✓ (any ticket) | Own only |
| Change priority | ✓ | ✓ | ✗ |
| Assign / unassign ticket | ✓ | ✓ | ✗ |
| Change status (valid transitions) | ✓ | ✓ (any ticket) | Own only (limited transitions) |
| Add comment | ✓ | ✓ | Own tickets only |
| List users (assignees) | ✓ | ✓ | ✗ |

**Customer status note:** Customers may cancel their own `OPEN` tickets (`OPEN → CANCELLED`). They cannot transition tickets to `IN_PROGRESS`, `RESOLVED`, or `CLOSED`.

---

## 7. Assumptions

1. **Single tenant** — One organization; no tenant isolation required.
2. **Demo auth** — `X-User-Id` header selects identity; no password or token validation in MVP.
3. **No attachments** — Tickets and comments are text-only.
4. **No notifications** — No email, SMS, or push alerts.
5. **No audit log** — `createdAt` / `updatedAt` on Ticket suffice for MVP traceability.
6. **Pagination default** — 20 items per page; max 100.
7. **UUID primary keys** — All entity IDs are UUID v4.
8. **Monorepo** — `apps/api`, `apps/web`, `packages/shared` under npm workspaces.

---

## 8. Out of Scope (MVP)

- Real authentication (login, register, JWT, sessions, OAuth)
- Multi-tenancy and organization hierarchy
- Real-time updates (WebSockets, SSE)
- Ticket categories, tags, or custom fields
- SLA deadlines and escalation timers
- Admin user management UI (users are seed-only)
- Comment edit/delete
- Ticket reopen from `CLOSED` or `CANCELLED`
- File uploads
- Swagger UI deployment (contract in [api-contract.md](./api-contract.md); **live docs planned** — see [implementation-plan.md](./implementation-plan.md) Phase 7)

---

## 9. Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|:----------:|:------:|------------|
| State machine bypass via raw `status` PATCH | Medium | High | Dedicated `TicketStatusService`; exhaustive unit + integration tests for every transition |
| Authorization enforced only in UI | Medium | High | Middleware + service-layer checks on every mutating endpoint; API tests per role |
| FE/BE validation drift | Medium | Medium | Shared Zod schemas in `packages/shared` |
| Test data pollution | Medium | Medium | Separate test database; truncate or transaction rollback per suite |
| Over-scoping MVP | High | Medium | Phased delivery with explicit out-of-scope list; defer optional filters |
| `X-User-Id` misuse in production | Low | High | Document as demo-only; auth middleware interface ready for replacement |

---

## 10. Open Questions (Deferred to Phase 2)

| # | Question | Recommendation |
|---|----------|----------------|
| OQ-1 | API route prefix: `/api/v1/tickets` vs `/tickets`? | Use `/api/v1` for versioning headroom |
| OQ-2 | Can Customers cancel own `OPEN` tickets? | **Yes** — aligns with `OPEN → CANCELLED` |
| OQ-3 | Swagger generation | **Resolved:** OpenAPI 3.0 spec served at `/api/docs/openapi.json`; Swagger UI at `/api/docs`. Source: `apps/api/src/openapi/document.ts` (aligned with `api-contract.md`). |
| OQ-4 | Should Agents update tickets they are not assigned to? | **Yes** for MVP — any Agent may work any ticket |
| OQ-5 | Include priority filter in MVP? | Implement if time permits after core AC pass |
| OQ-6 | Exact error `details` shape for Zod validation failures? | Array of `{ path, message }` objects |

---

## 11. Traceability

| Document | Purpose |
|----------|---------|
| [acceptance-criteria.md](./acceptance-criteria.md) | Testable criteria AC-1 through AC-14 derived from this analysis |
| [implementation-plan.md](./implementation-plan.md) | Phased delivery schedule |
| [ai-prompts/planning.md](./ai-prompts/planning.md) | Prompt history for requirement decisions |
