# Project Context — Cursor Workflow

## Project

**Support Ticket Management System** — full-stack TypeScript monorepo for managing support tickets with role-based access and a backend-enforced state machine.

## Current Phase

**Phase 1 — Requirement Analysis** (complete)

## Locked Decisions

| Decision | Value |
|----------|-------|
| User roles | Admin, Agent, Customer |
| Repo layout | Monorepo: `apps/api`, `apps/web`, `packages/shared` |
| Authentication | JWT (`Authorization: Bearer`); login, register, admin agent management |
| Database | PostgreSQL via Prisma |
| API prefix | `/api/v1` (recommended, confirm in Phase 2) |

## Key Documents

- [requirements-analysis.md](../../requirements-analysis.md) — source of truth for FR/NFR
- [acceptance-criteria.md](../../acceptance-criteria.md) — testable AC-1 through AC-14
- [implementation-plan.md](../../implementation-plan.md) — phased delivery schedule

## State Machine (quick reference)

```
OPEN → IN_PROGRESS → RESOLVED → CLOSED
OPEN → CANCELLED
IN_PROGRESS → CANCELLED
```

All other transitions rejected with `422 INVALID_STATUS_TRANSITION`.

## Enums

- **Role:** `ADMIN`, `AGENT`, `CUSTOMER`
- **Priority:** `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`
- **Status:** `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, `CANCELLED`
