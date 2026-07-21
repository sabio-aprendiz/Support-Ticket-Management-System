# Acceptance Criteria — Cursor Workflow

Full acceptance criteria are maintained at the repository root:

**[acceptance-criteria.md](../../acceptance-criteria.md)**

## Quick Reference

| ID | Area | Summary |
|----|------|---------|
| AC-1 | Ticket Creation | POST with validation; 201/400/401 |
| AC-2 | List & Visibility | Role-scoped listing with pagination |
| AC-3 | Search | Case-insensitive title/description search |
| AC-4 | Filter | Multi-status filter |
| AC-5 | Valid Transitions | All 5 allowed status changes |
| AC-6 | Invalid Transitions | 422 INVALID_STATUS_TRANSITION; terminal states |
| AC-7 | Assignment | Admin/Agent assign; Customer 403 |
| AC-8 | Priority | Admin/Agent update; Customer 403 |
| AC-9 | Comments | Add/list; Customer scope |
| AC-10 | Ticket Detail | Full nested response |
| AC-11 | Error Handling | 404, 400, 401, 403 consistent shape |
| AC-12 | Frontend UX | Loading, error, empty, validation display |
| AC-13 | Testing | Integration, state machine, coverage |
| AC-14 | Documentation | All mandated files complete |

Use these criteria to validate each phase's deliverables before proceeding.
