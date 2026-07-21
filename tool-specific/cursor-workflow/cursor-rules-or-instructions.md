# Cursor Rules and Instructions

Guidelines for AI-assisted development in this repository.

## General Rules

1. **Follow existing patterns** — Match naming, folder structure, formatting, and error handling conventions
2. **Minimal changes** — Smallest correct diff; no unrelated refactors
3. **No new dependencies** unless justified and pinned
4. **Strict TypeScript** — `strict: true` everywhere
5. **Test behavior changes** — Add/update tests when logic changes
6. **Document AI usage** — Record prompts in `ai-prompts/` after significant work

## Security Defaults

- No hardcoded credentials or secrets
- No `eval` or unsafe deserialization
- Authorization on every mutating endpoint (not just UI)
- `X-User-Id` is demo-only — document clearly

## Architecture

```
Controller → Service → Repository → Prisma
```

- **Controller:** HTTP parsing, response formatting
- **Service:** Business logic, authorization, state machine
- **Repository:** Data access only
- **Shared:** Zod schemas in `packages/shared`

## Phase Gates

- Do NOT implement Phase N+1 deliverables while Phase N is incomplete
- Phase 2 design docs are stubs until Phase 2 begins
- Commit at end of each phase with descriptive message

## Error Response Shape

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {}
  }
}
```

## State Machine

Enforce in `TicketStatusService` — never allow invalid transitions. Return `422` with `INVALID_STATUS_TRANSITION`.

## Git

- Branch naming: `cursor/<ticket>-<summary>` for cloud agents
- Never force-push to main
- Only commit when explicitly requested or at phase completion

## Prompt History

After each significant interaction, update the appropriate `ai-prompts/*.md` file. Never fabricate entries.
