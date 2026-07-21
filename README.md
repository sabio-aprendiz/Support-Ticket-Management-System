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
| **Admin** | Full access to all tickets, assignments, and users |
| **Agent** | Manage and assign any ticket; update status and priority |
| **Customer** | Create tickets; view and comment on own tickets only |

## Authentication (MVP)

The API is **auth-ready** but uses a demo header for identity:

```
X-User-Id: <seeded-user-uuid>
```

Demo user IDs (from seed):

| Role | ID |
|------|-----|
| ADMIN | `a0000001-0001-4001-8001-000000000001` |
| AGENT | `a0000002-0002-4002-8002-000000000002` |
| CUSTOMER | `c0000001-0001-4001-8001-000000000001` |

## Getting Started

### Prerequisites

- Node.js >= 20
- npm >= 10
- PostgreSQL >= 15
- Git

### Installation

```bash
# Clone and install dependencies (requires Node 20+)
git clone <repo-url>
cd support-ticket-management-system
npm install

# Configure environment
cp apps/api/.env.example apps/api/.env
# Edit DATABASE_URL if needed (default: postgresql://stms:stms_dev@localhost:5432/stms_dev)

# Database setup
npm run db:migrate
npm run db:seed

# Start API dev server
npm run dev

# Start frontend dev server (separate terminal)
npm run dev:web
```

The API runs at `http://localhost:3001`. Health check: `GET /health`.  
The web app runs at `http://localhost:5173`.

### Frontend Setup

```bash
# Configure frontend environment
cp apps/web/.env.example apps/web/.env

# Start frontend (API must be running for live data)
npm run dev:web
```

Use the **Demo User** dropdown in the app header to switch between Admin, Agent, and Customer roles.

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
| `VITE_API_BASE_URL` | web | `http://localhost:3001/api/v1` | API base URL (Phase 4) |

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
| `GET` | `/api/v1/tickets` | ✓ | List tickets (search, filter, paginate) |
| `POST` | `/api/v1/tickets` | ✓ | Create ticket |
| `GET` | `/api/v1/tickets/:id` | ✓ | Ticket detail with comments |
| `PATCH` | `/api/v1/tickets/:id` | ✓ | Update ticket |
| `POST` | `/api/v1/tickets/:id/comments` | ✓ | Add comment |
| `GET` | `/api/v1/users` | ✓ | List users (Agent/Admin) |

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
