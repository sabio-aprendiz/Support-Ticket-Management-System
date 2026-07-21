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
│   ├── api/          # Express REST API (Phase 3)
│   └── web/          # React SPA (Phase 4)
├── packages/
│   └── shared/       # Shared Zod schemas, enums, types (Phase 2)
├── database/         # SQL reference and setup notes
├── ai-prompts/       # AI-assisted development prompt history
├── tests/            # Cross-cutting / e2e tests (if added)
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

Real JWT/session authentication is planned for post-MVP.

## Getting Started

> **Note:** Application setup instructions will be completed in Phase 3 (backend) and Phase 4 (frontend). Below are placeholders for the final workflow.

### Prerequisites

- Node.js >= 20
- npm >= 10
- PostgreSQL >= 15
- Git

### Installation (pending Phase 3)

```bash
# Clone and install dependencies
git clone <repo-url>
cd support-ticket-management-system
npm install

# Configure environment
cp apps/api/.env.example apps/api/.env
# Edit DATABASE_URL and other vars

# Database setup
npm run db:migrate --workspace=apps/api
npm run db:seed --workspace=apps/api

# Start development servers
npm run dev
```

### Environment Variables (planned)

| Variable | App | Description |
|----------|-----|-------------|
| `DATABASE_URL` | api | PostgreSQL connection string |
| `PORT` | api | API server port (default: 3001) |
| `VITE_API_URL` | web | Backend API base URL |

## Development Workflow

This project follows an **incremental, AI-assisted SDLC**:

1. **Phase 1** — Requirement Analysis ✅
2. **Phase 2** — Architecture & Database Design
3. **Phase 3** — Backend Implementation
4. **Phase 4** — Frontend Implementation
5. **Phase 5** — Testing & Debugging
6. **Phase 6** — Code Review & Documentation

See [implementation-plan.md](./implementation-plan.md) for details.

## Documentation

| Document | Description |
|----------|-------------|
| [requirements-analysis.md](./requirements-analysis.md) | Functional/non-functional requirements, RBAC, state machine |
| [acceptance-criteria.md](./acceptance-criteria.md) | Testable criteria AC-1 through AC-14 |
| [tool-workflow.md](./tool-workflow.md) | AI-assisted development workflow |
| [ai-prompts/planning.md](./ai-prompts/planning.md) | Prompt history for planning phase |

## Scripts (planned)

```bash
npm run dev          # Start api + web in development
npm run build        # Build all workspaces
npm run test         # Run all tests with coverage
npm run lint         # Lint all workspaces
```

## License

See [LICENSE](./LICENSE) (to be added).
