# Database Setup Notes

**Status:** Phase 2 will complete full setup instructions.

## Prerequisites

- PostgreSQL >= 15 installed locally or via Docker

## Quick Start (Docker — recommended for development)

```bash
# Pending Phase 2 — example command:
# docker run --name stms-postgres \
#   -e POSTGRES_USER=stms \
#   -e POSTGRES_PASSWORD=stms_dev \
#   -e POSTGRES_DB=stms_dev \
#   -p 5432:5432 \
#   -d postgres:15
```

## Connection String Format

```
DATABASE_URL="postgresql://stms:stms_dev@localhost:5432/stms_dev?schema=public"
```

## Migration & Seed (Phase 3)

```bash
# Pending Phase 3 implementation:
# npm run db:migrate --workspace=apps/api
# npm run db:seed --workspace=apps/api
```

## Test Database

A separate database (e.g., `stms_test`) will be used for integration tests. Configuration details will be added in Phase 2 test strategy.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Connection refused | Verify PostgreSQL is running and port 5432 is available |
| Permission denied | Check user/password in `DATABASE_URL` |
| Migration conflicts | Reset dev DB (dev only): `npx prisma migrate reset` |
