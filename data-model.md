# Data Model

**Phase:** 2 — Architecture & Database Design  
**Version:** 1.0  
**Date:** 2026-07-21  
**Status:** Complete

This document defines the Prisma-oriented data model for User, Ticket, and Comment entities. The canonical schema will be implemented as `apps/api/prisma/schema.prisma` in Phase 3; [database/schema.sql](./database/schema.sql) provides equivalent reference SQL.

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
  User ||--o{ Ticket : "creates (createdBy)"
  User ||--o{ Ticket : "assigned to (assignedTo)"
  User ||--o{ Comment : "writes (createdBy)"
  Ticket ||--o{ Comment : "contains"

  User {
    uuid id PK
    string name
    string email UK
    string passwordHash
    enum role
    boolean isActive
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

---

## 2. Enumerations

### Role

| Value | Description |
|-------|-------------|
| `ADMIN` | Full access to all tickets and users |
| `AGENT` | Manage any ticket; assign; update status/priority |
| `CUSTOMER` | Create tickets; view/comment on own tickets only |

### Priority

| Value | Default | Description |
|-------|---------|-------------|
| `LOW` | | Low urgency |
| `MEDIUM` | ✓ (new tickets) | Normal urgency |
| `HIGH` | | High urgency |
| `CRITICAL` | | Critical / outage |

### Status

| Value | Default | Terminal | Description |
|-------|---------|----------|-------------|
| `OPEN` | ✓ (new tickets) | No | Awaiting triage |
| `IN_PROGRESS` | | No | Actively being worked |
| `RESOLVED` | | No | Fix applied; pending close |
| `CLOSED` | | **Yes** | Finalized |
| `CANCELLED` | | **Yes** | Cancelled / abandoned |

---

## 3. Entity: User

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Stable identity; JWT `sub` claim |
| `name` | `VARCHAR(100)` | NOT NULL | Display name |
| `email` | `VARCHAR(255)` | NOT NULL, UNIQUE | Login identifier; stored lowercase |
| `passwordHash` | `VARCHAR(255)` | NOT NULL | bcrypt hash; never returned by API |
| `role` | `Role` enum | NOT NULL | Authorization source of truth |
| `isActive` | `BOOLEAN` | NOT NULL, default `true` | `false` = deactivated (removed agents cannot log in) |
| `createdAt` | `TIMESTAMPTZ` | NOT NULL, default `now()` | |
| `updatedAt` | `TIMESTAMPTZ` | NOT NULL, auto-updated | |

**Indexes:** `email` (unique)

---

## 4. Entity: Ticket

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `title` | `VARCHAR(200)` | NOT NULL | 1–200 chars (Zod) |
| `description` | `TEXT` | NOT NULL | 1–5000 chars (Zod) |
| `priority` | `Priority` enum | NOT NULL, default `MEDIUM` | |
| `status` | `Status` enum | NOT NULL, default `OPEN` | Enforced by state machine |
| `assignedToId` | `UUID` | FK → User, nullable, ON DELETE SET NULL | Assignee (Agent/Admin only) |
| `createdById` | `UUID` | FK → User, NOT NULL, ON DELETE RESTRICT | Immutable after create |
| `createdAt` | `TIMESTAMPTZ` | NOT NULL | |
| `updatedAt` | `TIMESTAMPTZ` | NOT NULL | Used for list sort |

**Indexes:**

| Index | Columns | Purpose |
|-------|---------|---------|
| `Ticket_status_idx` | `status` | Status filter queries |
| `Ticket_createdById_idx` | `createdById` | Customer visibility scope |
| `Ticket_assignedToId_idx` | `assignedToId` | Assignee filter |
| `Ticket_updatedAt_idx` | `updatedAt DESC` | Default list sort |

**Relations:**

- `createdBy` → `User` (required)
- `assignedTo` → `User` (optional)
- `comments` → `Comment[]`

---

## 5. Entity: Comment

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `ticketId` | `UUID` | FK → Ticket, NOT NULL, ON DELETE CASCADE | |
| `message` | `TEXT` | NOT NULL | 1–2000 chars (Zod) |
| `createdById` | `UUID` | FK → User, NOT NULL, ON DELETE RESTRICT | Immutable author |
| `createdAt` | `TIMESTAMPTZ` | NOT NULL | Ascending sort on detail |

**Indexes:** `ticketId` (list comments per ticket)

**Immutability:** No `updatedAt`; comments cannot be edited or deleted in MVP.

---

## 6. Prisma Schema (Reference)

Planned `apps/api/prisma/schema.prisma` (implemented Phase 3):

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  AGENT
  CUSTOMER
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum Status {
  OPEN
  IN_PROGRESS
  RESOLVED
  CLOSED
  CANCELLED
}

model User {
  id        String   @id @default(uuid()) @db.Uuid
  name      String   @db.VarChar(100)
  email     String   @unique @db.VarChar(255)
  role      Role
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  createdTickets  Ticket[]  @relation("TicketCreator")
  assignedTickets Ticket[]  @relation("TicketAssignee")
  comments        Comment[]

  @@map("users")
}

model Ticket {
  id           String    @id @default(uuid()) @db.Uuid
  title        String    @db.VarChar(200)
  description  String    @db.Text
  priority     Priority  @default(MEDIUM)
  status       Status    @default(OPEN)
  assignedToId String?   @map("assigned_to_id") @db.Uuid
  createdById  String    @map("created_by_id") @db.Uuid
  createdAt    DateTime  @default(now()) @map("created_at")
  updatedAt    DateTime  @updatedAt @map("updated_at")

  assignedTo User?     @relation("TicketAssignee", fields: [assignedToId], references: [id], onDelete: SetNull)
  createdBy  User      @relation("TicketCreator", fields: [createdById], references: [id], onDelete: Restrict)
  comments   Comment[]

  @@index([status])
  @@index([createdById])
  @@index([assignedToId])
  @@index([updatedAt(sort: Desc)])
  @@map("tickets")
}

model Comment {
  id          String   @id @default(uuid()) @db.Uuid
  ticketId    String   @map("ticket_id") @db.Uuid
  message     String   @db.Text
  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")

  ticket    Ticket @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  createdBy User   @relation(fields: [createdById], references: [id], onDelete: Restrict)

  @@index([ticketId])
  @@map("comments")
}
```

---

## 7. State Machine (Data Layer Note)

Status transitions are **not** enforced at the database level. The `TicketStatusService` in the application layer validates transitions before persisting. Terminal states (`CLOSED`, `CANCELLED`) reject all further status changes with `422 INVALID_STATUS_TRANSITION`.

Allowed transitions (reference):

| From | To |
|------|-----|
| `OPEN` | `IN_PROGRESS`, `CANCELLED` |
| `IN_PROGRESS` | `RESOLVED`, `CANCELLED` |
| `RESOLVED` | `CLOSED` |
| `CLOSED` | — |
| `CANCELLED` | — |

---

## 8. Search and Filter (Query Patterns)

| Query | Prisma / SQL approach |
|-------|----------------------|
| Text search (`q`) | `ILIKE` on `title` OR `description` |
| Status filter | `status IN (...)` |
| Priority filter | `priority IN (...)` |
| Assignee filter | `assignedToId = ?` (Admin/Agent only) |
| Customer scope | `createdById = req.user.id` |
| Default sort | `ORDER BY updatedAt DESC` |
| Pagination | `SKIP (page-1)*limit TAKE limit` |

---

## 9. Migration Strategy (Phase 3)

1. Initialize Prisma in `apps/api`.
2. Create initial migration from schema above: `npx prisma migrate dev --name init`.
3. Commit migration SQL under `apps/api/prisma/migrations/`.
4. Seed via `prisma/seed.ts` using IDs from [database/seed.sql](./database/seed.sql).
5. Reference SQL in `database/schema.sql` kept in sync manually after schema changes.

---

## 10. Seed Data Overview

See [database/seed.sql](./database/seed.sql) for full SQL. Summary:

| Entity | Count | Notes |
|--------|-------|-------|
| Users | 5 | 1 Admin, 2 Agents, 2 Customers |
| Tickets | 8 | Mix of statuses and priorities |
| Comments | 6 | Threaded on select tickets |

Fixed UUIDs enable stable `X-User-Id` values in demo and tests.

---

## Related Documents

- [database/schema.sql](./database/schema.sql) — Reference DDL
- [database/seed.sql](./database/seed.sql) — Seed data
- [database/setup-notes.md](./database/setup-notes.md) — Local setup
- [api-contract.md](./api-contract.md) — API DTOs
- [requirements-analysis.md](./requirements-analysis.md) — FR source
