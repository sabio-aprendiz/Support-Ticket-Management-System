# Specification Summary — Cursor Workflow

Condensed reference from the full project specification. See [requirements-analysis.md](../../requirements-analysis.md) for complete details.

## Entities

### User
`id`, `name`, `email`, `role`

### Ticket
`id`, `title`, `description`, `priority`, `status`, `assignedTo`, `createdBy`, `createdAt`, `updatedAt`

### Comment
`id`, `ticketId`, `message`, `createdBy`, `createdAt`

## Core Features

- Create / Update / View / List tickets
- Search tickets (title, description)
- Filter by status
- Assign ticket
- Update priority
- Add comments
- Persist data with backend validation
- Meaningful error handling

## Tech Stack

| Area | Stack |
|------|-------|
| Frontend | React, TypeScript, Vite, MUI, React Router, TanStack Query, React Hook Form, Zod |
| Backend | Node.js, Express, TypeScript, Prisma |
| Database | PostgreSQL |
| Testing | Vitest, RTL, Supertest |

## Coding Standards

SOLID, DRY, KISS, Clean Architecture, Repository/Service/Controller layers, DTO pattern, validation middleware, centralized error handler, strict TypeScript, ESLint, Prettier.

## Out of Scope (MVP)

Real auth, multi-tenancy, WebSockets, attachments, email notifications, admin user CRUD UI, ticket reopen.
