# Database Setup Notes

**Phase:** 2 — Architecture & Database Design  
**Version:** 1.0  
**Date:** 2026-07-21  
**Status:** Complete

Instructions for local PostgreSQL setup, development database, and test database configuration.

---

## Prerequisites

- PostgreSQL >= 15 (local install or Docker)
- Node.js >= 20 and npm >= 10 (for Prisma CLI in Phase 3)
- `psql` client (optional, for manual inspection)

---

## 1. Development Database (Docker — Recommended)

```bash
docker run --name stms-postgres \
  -e POSTGRES_USER=stms \
  -e POSTGRES_PASSWORD=stms_dev \
  -e POSTGRES_DB=stms_dev \
  -p 5432:5432 \
  -d postgres:15

# Verify
docker ps --filter name=stms-postgres
```

### Connection String

Add to `apps/api/.env` (created in Phase 3):

```
DATABASE_URL="postgresql://stms:stms_dev@localhost:5432/stms_dev?schema=public"
```

### Stop / Start

```bash
docker stop stms-postgres
docker start stms-postgres
```

### Remove (dev only — destroys data)

```bash
docker rm -f stms-postgres
```

---

## 2. Development Database (Local PostgreSQL)

```bash
# macOS (Homebrew)
brew install postgresql@15
brew services start postgresql@15

# Create user and database
psql postgres -c "CREATE USER stms WITH PASSWORD 'stms_dev';"
psql postgres -c "CREATE DATABASE stms_dev OWNER stms;"
psql postgres -c "GRANT ALL PRIVILEGES ON DATABASE stms_dev TO stms;"
```

Connection string is the same as Docker example above.

---

## 3. Test Database

Integration tests use a **separate database** to avoid polluting dev data.

```bash
# Create test database (one-time)
psql postgres -c "CREATE DATABASE stms_test OWNER stms;"
```

Test environment variable (used in `apps/api` Vitest setup, Phase 3):

```
DATABASE_URL="postgresql://stms:stms_dev@localhost:5432/stms_test?schema=public"
```

Test lifecycle (per suite):

1. Connect to `stms_test`
2. Run migrations (or `prisma db push` in test mode)
3. Seed minimal fixtures OR truncate tables
4. Run tests
5. Truncate tables (or drop/recreate schema)

---

## 4. Apply Schema (Prisma)

```bash
# From repo root (requires Node 20+)
npm install

# Configure apps/api/.env (copy from .env.example)
cp apps/api/.env.example apps/api/.env

# Generate client, apply migrations, seed
cd apps/api
npx prisma generate
npx prisma migrate deploy    # development/CI: apply pending migrations
npx prisma db seed            # seed development data
```

Root workspace scripts:

```bash
npm run db:generate   # prisma generate (apps/api)
npm run db:migrate    # prisma migrate dev (apps/api) — interactive; creates new migrations
npm run db:seed       # prisma db seed
npm run db:reset      # prisma migrate reset --force (destroys dev data)
```

For applying existing migrations without prompts, use `npx prisma migrate deploy` from `apps/api`.

For CI / test database:

```bash
DATABASE_URL="postgresql://stms:stms_dev@localhost:5432/stms_test?schema=public" \
  npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma
```

Integration tests (`npm run test:api`) use `stms_test` via `apps/api/.env.test` and run `prisma migrate deploy` in global setup before the suite.

> **Note:** The `stms` database user needs `CREATEDB` privilege for `prisma migrate dev` shadow database creation:
> `psql postgres -c "ALTER USER stms CREATEDB;"`

---

## 5. Apply Schema (Manual SQL — Reference Only)

For inspection or environments without Prisma:

```bash
psql "postgresql://stms:stms_dev@localhost:5432/stms_dev" -f database/schema.sql
psql "postgresql://stms:stms_dev@localhost:5432/stms_dev" -f database/seed.sql
```

> **Note:** Prisma migrations are the canonical path in Phase 3+. Reference SQL may drift; always verify against `schema.prisma`.

---

## 6. Verify Setup

```bash
# List tables
psql "$DATABASE_URL" -c "\dt"

# Count seed records
psql "$DATABASE_URL" -c "SELECT role, COUNT(*) FROM users GROUP BY role;"
psql "$DATABASE_URL" -c "SELECT status, COUNT(*) FROM tickets GROUP BY status;"
```

Expected seed counts: 5 users (1 Admin, 2 Agents, 2 Customers), 8 tickets, 6 comments.

---

## 7. Environment Files

| File | Purpose |
|------|---------|
| `apps/api/.env` | Dev `DATABASE_URL`, `PORT`, `LOG_LEVEL`, `JWT_SECRET`, `CORS_ORIGIN` |
| `apps/api/.env.test` | Test `DATABASE_URL` (or set in Vitest config) |
| `apps/api/.env.example` | Committed template without secrets |

Example `.env.example`:

```env
NODE_ENV=development
PORT=3001
DATABASE_URL="postgresql://stms:stms_dev@localhost:5432/stms_dev?schema=public"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=stms-dev-jwt-secret-change-in-production
ENABLE_SWAGGER=true
```

---

## 8. Troubleshooting

| Issue | Solution |
|-------|----------|
| Connection refused on port 5432 | Verify PostgreSQL/Docker container is running: `docker ps` or `brew services list` |
| `role "stms" does not exist` | Create user per Section 2 |
| `database "stms_dev" does not exist` | Create database per Section 2 |
| Permission denied | Check password in `DATABASE_URL`; verify `GRANT` on database |
| Migration conflicts (dev) | `npx prisma migrate reset` (destroys dev data) |
| Port 5432 already in use | Stop other PostgreSQL instances or map Docker to `-p 5433:5432` and update URL |
| Prisma client out of date | Run `npx prisma generate` after schema changes |
| Registration 500 / `is_active` missing | Run `npm run db:generate` then `npx prisma migrate deploy`; if migrate hangs, stop stuck `prisma migrate dev` processes and retry |
| `prisma migrate` advisory lock timeout | Kill orphaned `prisma migrate dev` / schema-engine processes; then `npx prisma migrate deploy` |
| Test pollution | Ensure tests use `stms_test`, not `stms_dev`; truncate between suites |

---

## Related Documents

- [data-model.md](../data-model.md) — Entity definitions
- [database/schema.sql](./schema.sql) — Reference DDL
- [database/seed.sql](./seed.sql) — Seed data
- [test-strategy.md](../test-strategy.md) — Test DB isolation
