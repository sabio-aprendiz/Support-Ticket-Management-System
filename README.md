# Support Ticket Management System

A full-stack support ticket management application built with React, Express, TypeScript, Prisma, and PostgreSQL. The system lets customers submit and track support requests, agents manage and assign tickets, and admins maintain full visibility — with a backend-enforced ticket lifecycle state machine.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React, TypeScript, Vite, Material UI, React Router, TanStack Query, React Hook Form, Zod |
| **Backend** | Node.js, Express, TypeScript, Prisma ORM |
| **Database** | PostgreSQL |
| **Testing** | Vitest, React Testing Library, Supertest |
| **Monorepo** | npm workspaces |

## Repository Structure

```
/
├── apps/
│   ├── api/          # Express REST API ✅ Phase 3
│   └── web/          # React SPA ✅ Phase 4
├── packages/
│   └── shared/       # Shared Zod schemas, enums, types ✅ Phase 3
├── database/         # SQL reference and setup notes
├── ai-prompts/       # AI-assisted development prompt history
└── docs (*.md)       # Requirements, design, test strategy, etc.
```

## User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Full access to all tickets; manage agents (add/remove with ticket reassignment); assign tickets |
| **Agent** | Manage and assign any ticket; update status and priority |
| **Customer** | Create tickets; view and comment on own tickets only |

## Authentication

Users sign in with **email and password**. The API returns a JWT used as `Authorization: Bearer <token>` on protected requests.

- **Register** at `/register` as a Customer or Agent
- **Admin** can add/remove agents at `/agents`
- When removing an agent, choose to **distribute** open tickets to other agents or **unassign** them for manual reassignment

Demo accounts (password for all: `password123`):

| Role | Email |
|------|-------|
| ADMIN | `alex.admin@stms.demo` |
| AGENT | `jordan.agent@stms.demo` |
| AGENT | `riley.agent@stms.demo` |
| CUSTOMER | `sam.customer@stms.demo` |
| CUSTOMER | `casey.customer@stms.demo` |

After login, the UI shows only actions and data allowed for that role (customers see their own tickets; agents/admins see staff filters and assignment controls).

### Web routes

| Path | Access | Description |
|------|--------|-------------|
| `/login` | Public | Sign in with email and password |
| `/register` | Public | Self-register as Customer or Agent |
| `/tickets` | Authenticated | Ticket list (scoped by role) |
| `/tickets/new` | Authenticated | Create a new ticket |
| `/tickets/:id` | Authenticated | Ticket detail, comments, updates |
| `/agents` | Admin only | Add/remove agents; configure ticket reassignment on removal |

## Getting Started

### Prerequisites

- Node.js >= 20
- npm >= 10
- PostgreSQL >= 15
- Git

### Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd support-ticket-management-system

# 2. Use Node.js 20+ (required — older versions break install and Prisma)
nvm use 20   # or: nvm install 20 && nvm use 20

# 3. Install dependencies
npm install

# 4. Configure environment
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
# Edit apps/api/.env if needed (default DATABASE_URL: postgresql://stms:stms_dev@localhost:5432/stms_dev)

# 5. Generate Prisma client (required before first run)
npm run db:generate

# 6. Database setup (PostgreSQL must be running — see database/setup-notes.md)
npm run db:migrate
npm run db:seed

# 7. Start the API dev server
npm run dev

# 8. Start the frontend dev server (separate terminal, API must be running)
npm run dev:web
```

The API runs at `http://localhost:3001`. Health check: `GET /health`.  
API documentation (Swagger UI): `http://localhost:3001/api/docs` (when `ENABLE_SWAGGER=true`, default in development).  
The web app runs at `http://localhost:5173`. Sign in at `/login` or register at `/register`.

### Troubleshooting

| Symptom | Fix |
|---------|-----|
| `tsx: command not found` or `vite: command not found` | Run `nvm use 20`, then `npm install` from the repo root |
| `@prisma/client did not initialize yet` | Run `npm run db:generate` |
| `EADDRINUSE` on port 3001 | Stop the existing process: `lsof -ti :3001 | xargs kill` |
| Database connection errors | Ensure PostgreSQL is running and `DATABASE_URL` in `apps/api/.env` is correct |
| Registration returns 500 / unexpected error | Run `npm run db:generate`, then apply migrations: `cd apps/api && npx prisma migrate deploy`. If migrate hangs, stop stuck Prisma processes and retry |

### Running Tests

```bash
# All workspace tests
npm test

# API tests only (requires stms_test database — see database/setup-notes.md)
npm run test:api

# Frontend tests only
npm run test:web

# All tests with coverage reports
npm run test:coverage
```

### Environment Variables

| Variable | App | Default | Description |
|----------|-----|---------|-------------|
| `DATABASE_URL` | api | — | PostgreSQL connection string |
| `PORT` | api | `3001` | API server port |
| `LOG_LEVEL` | api | `info` | Log verbosity |
| `CORS_ORIGIN` | api | `http://localhost:5173` | Allowed frontend origin |
| `JWT_SECRET` | api | `stms-dev-jwt-secret-change-in-production` | Secret for signing auth tokens (min 16 chars; **change in production**) |
| `ENABLE_SWAGGER` | api | `true` in dev, `false` in prod | Serve Swagger UI at `/api/docs` |
| `VITE_API_BASE_URL` | web | `http://localhost:3001/api/v1` | API base URL |

## Development Workflow

| Phase | Status |
|-------|--------|
| 1. Requirement Analysis | ✅ Complete |
| 2. Architecture & Database Design | ✅ Complete |
| 3. Backend Implementation | ✅ Complete |
| 4. Frontend Implementation | ✅ Complete |
| 5. Testing & Debugging | ✅ Complete |
| 6. Code Review & Documentation | ✅ Complete |

See [implementation-plan.md](./implementation-plan.md) for details.

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|:----:|-------------|
| `GET` | `/health` | — | Health check |
| `GET` | `/api/docs` | — | Swagger UI (when `ENABLE_SWAGGER=true`) |
| `GET` | `/api/docs/openapi.json` | — | OpenAPI 3.0 JSON spec |
| `POST` | `/api/v1/auth/login` | — | Sign in; returns JWT + user |
| `POST` | `/api/v1/auth/register` | — | Register as Customer or Agent |
| `GET` | `/api/v1/auth/me` | ✓ | Current authenticated user |
| `GET` | `/api/v1/tickets` | ✓ | List tickets (search, filter, paginate) |
| `POST` | `/api/v1/tickets` | ✓ | Create ticket |
| `GET` | `/api/v1/tickets/:id` | ✓ | Ticket detail with comments |
| `PATCH` | `/api/v1/tickets/:id` | ✓ | Update ticket |
| `POST` | `/api/v1/tickets/:id/comments` | ✓ | Add comment |
| `GET` | `/api/v1/users` | ✓ | List users (Agent/Admin; active only) |
| `GET` | `/api/v1/users/agents` | ✓ Admin | List active agents |
| `POST` | `/api/v1/users/agents` | ✓ Admin | Create agent account |
| `DELETE` | `/api/v1/users/agents/:id` | ✓ Admin | Deactivate agent; reassign open tickets |

Protected routes accept `Authorization: Bearer <token>`. Integration tests may still use `X-User-Id` for convenience.

Full contract: [api-contract.md](./api-contract.md)

## Scripts

```bash
npm run dev          # Start API dev server
npm run dev:web      # Start frontend dev server
npm run dev:api      # Alias for API dev server
npm run build        # Build all workspaces
npm run test         # Run all tests
npm run test:coverage # Run all tests with coverage reports
npm run test:api     # Run API tests only
npm run test:web     # Run frontend tests only
npm run db:generate  # Generate Prisma client (run after install or schema changes)
npm run db:migrate   # Apply Prisma migrations
npm run db:seed      # Seed development data
npm run db:reset     # Reset DB (migrate + seed)
```

## Documentation

| Document | Description |
|----------|-------------|
| [requirements-analysis.md](./requirements-analysis.md) | Functional/non-functional requirements, RBAC, state machine |
| [acceptance-criteria.md](./acceptance-criteria.md) | Testable criteria AC-1 through AC-14 |
| [design-notes.md](./design-notes.md) | Clean Architecture, folder structure, middleware pipeline |
| [ui-flow.md](./ui-flow.md) | Routes, screens, role-based UI, auth flows |
| [api-contract.md](./api-contract.md) | REST endpoints, DTOs, error codes |
| [test-strategy.md](./test-strategy.md) | Test pyramid, fixtures, coverage targets |
| [test-results.md](./test-results.md) | Test run summary and AC-13 verification |
| [debugging-notes.md](./debugging-notes.md) | Issues encountered and resolutions |
| [database/setup-notes.md](./database/setup-notes.md) | PostgreSQL setup and Prisma commands |
| [ai-prompts/implementation.md](./ai-prompts/implementation.md) | Phase 3–4 prompt history |
| [code-review-notes.md](./code-review-notes.md) | Security, performance, maintainability review |
| [reflection.md](./reflection.md) | AI-assisted development reflection |
| [final-ai-usage-summary.md](./final-ai-usage-summary.md) | Complete AI workflow summary |
| [pr-description.md](./pr-description.md) | PR-ready submission summary |

## License

[MIT](./LICENSE) — see [LICENSE](./LICENSE) for details.

## Roadmap (Next Iteration)

| Item | Status |
|------|--------|
| **Swagger / OpenAPI** | ✅ Served at `/api/docs` — see [implementation-plan.md](./implementation-plan.md) Phase 7 |
