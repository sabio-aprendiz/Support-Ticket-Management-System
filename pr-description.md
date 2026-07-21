# Pull Request Description

**Title:** feat: Support Ticket Management System — full-stack MVP with RBAC and state machine

---

## Summary

This PR delivers a complete Support Ticket Management System as a TypeScript monorepo with an Express REST API, React SPA, shared validation package, and comprehensive test suite. Customers create and track their own tickets; agents and admins manage, assign, and prioritize tickets across the organization. Ticket lifecycle transitions are enforced on the backend via a centralized state machine.

Built across six incremental phases with AI-assisted development (Cursor IDE), full prompt history, and documented acceptance-criteria traceability.

## Key Features

- **Ticket CRUD** — Create, list (with search, filter, pagination), detail, and update tickets
- **Role-based access control** — Admin, Agent, Customer with backend-enforced authorization
- **State machine** — `OPEN → IN_PROGRESS → RESOLVED → CLOSED` plus cancel paths; invalid transitions return `422`
- **Assignment & priority** — Agents/admins assign tickets and set priority levels
- **Comments** — Chronological comment threads on tickets
- **Demo auth** — `X-User-Id` header with user switcher in UI (auth-ready for JWT replacement)
- **Shared validation** — Zod schemas in `packages/shared` used by API and React forms

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, MUI, TanStack Query, React Hook Form |
| Backend | Node.js 20+, Express, TypeScript, Prisma ORM |
| Database | PostgreSQL 15 |
| Testing | Vitest, React Testing Library, Supertest |
| CI | GitHub Actions with PostgreSQL service container |

## Test Results

| Package | Tests | Status |
|---------|:-----:|:------:|
| `apps/api` | 81 | PASS |
| `apps/web` | 12 | PASS |
| `packages/shared` | 2 | PASS |
| **Total** | **95** | **PASS** |

```bash
npm test              # All 95 tests
npm run test:coverage # With coverage reports
npm run build         # TypeScript compile all workspaces
```

See [test-results.md](./test-results.md) for AC-13 verification matrix.

## How to Run

```bash
# Prerequisites: Node.js >= 20, PostgreSQL >= 15
npm install

# API setup
cp apps/api/.env.example apps/api/.env
npm run db:migrate
npm run db:seed
npm run dev              # API at http://localhost:3001

# Frontend (separate terminal)
cp apps/web/.env.example apps/web/.env
npm run dev:web          # Web at http://localhost:5173
```

Use the **Demo User** dropdown in the app header to switch between Admin, Agent, and Customer roles.

Full setup: [README.md](./README.md) and [database/setup-notes.md](./database/setup-notes.md).

## Documentation

| Document | Purpose |
|----------|---------|
| [requirements-analysis.md](./requirements-analysis.md) | FR/NFR, RBAC, state machine |
| [acceptance-criteria.md](./acceptance-criteria.md) | AC-1 through AC-14 |
| [api-contract.md](./api-contract.md) | REST endpoints and error codes |
| [code-review-notes.md](./code-review-notes.md) | Security, performance, maintainability review |
| [reflection.md](./reflection.md) | AI-assisted development reflection |
| [final-ai-usage-summary.md](./final-ai-usage-summary.md) | Complete AI workflow summary |

## Checklist for Reviewer

- [ ] `npm install && npm test` passes (requires `stms_test` PostgreSQL database)
- [ ] `npm run build` compiles all workspaces
- [ ] API health check: `GET http://localhost:3001/health`
- [ ] Manual smoke test: switch demo users (Admin, Agent, Customer) and verify role-based UI
- [ ] State machine: attempt invalid transition (e.g., OPEN → CLOSED) and confirm `422` response
- [ ] Customer cannot view another customer's ticket (`403`)
- [ ] All mandated documentation files exist and are non-placeholder (AC-14)
- [ ] Prompt history in `ai-prompts/` reflects actual sessions (P001–P007)

## AI Usage

See [final-ai-usage-summary.md](./final-ai-usage-summary.md) for complete AI workflow documentation across all six phases.

## Known Limitations (MVP)

- Demo auth via `X-User-Id` header — not production-secure
- No E2E browser tests (RTL + Supertest cover AC)
- No rate limiting or Helmet security headers
- OpenAPI documented in markdown only (not served from API)
