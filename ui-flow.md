# UI Flow

**Phase:** 2 — Architecture & Database Design (updated for auth & user management)  
**Version:** 1.1  
**Date:** 2026-07-21  
**Status:** Complete

Frontend route map, screen descriptions, component hierarchy, and role-based visibility rules for the React SPA in `apps/web`.

---

## 1. Technology Stack

| Concern | Choice |
|---------|--------|
| Framework | React 18 + TypeScript |
| Build | Vite |
| UI Library | Material UI (MUI) |
| Routing | React Router v6 |
| Server State | TanStack Query |
| Forms | React Hook Form + Zod (shared schemas) |
| API Client | `fetch` wrapper with `Authorization: Bearer <token>` |
| Auth state | `AuthContext` — JWT in `localStorage`, `/auth/me` on load |

---

## 2. Route Map

| Path | Screen | Auth | Roles |
|------|--------|:----:|-------|
| `/login` | Login | Public | — |
| `/register` | Register | Public | — |
| `/` | Redirect → `/tickets` | ✓ | All |
| `/tickets` | Ticket List | ✓ | All (scoped by API) |
| `/tickets/new` | Create Ticket | ✓ | All |
| `/tickets/:id` | Ticket Detail | ✓ | All (scoped by API) |
| `/agents` | Agent Management | ✓ | Admin only |
| `*` | Not Found (404 page) | — | All |

Unauthenticated users are redirected to `/login`. The `/agents` route is wrapped in `AdminRoute` and redirects non-admins to `/tickets`.

---

## 2.1 Auth Flow

```mermaid
flowchart TD
  Start([App Load]) --> Token{JWT in localStorage?}
  Token -->|No| Login[/login]
  Token -->|Yes| Me[GET /auth/me]
  Me -->|200| App[Protected routes]
  Me -->|401| Login
  Login -->|Success| App
  Register[/register] -->|Success| App
  App --> Logout[Log out clears token → /login]
```

---

## 3. User Flow Diagrams

### 3.1 Primary Navigation

```mermaid
flowchart LR
  Start([Authenticated]) --> List[Ticket List /tickets]
  List -->|Click ticket| Detail[Ticket Detail /tickets/:id]
  List -->|New Ticket btn| Create[Create Ticket /tickets/new]
  Create -->|Submit success| Detail
  Create -->|Cancel| List
  Detail -->|Back| List
  List -->|Admin nav| Agents[Agents /agents]
  Agents -->|Add/remove| Agents
```

### 3.2 Create Ticket Flow

```mermaid
sequenceDiagram
  participant U as User
  participant F as TicketForm
  participant API as API Client
  participant S as Snackbar

  U->>F: Fill title, description, priority (optional)
  U->>F: Submit
  F->>F: Client Zod validation
  alt invalid
    F-->>U: Inline field errors
  else valid
    F->>API: POST /api/v1/tickets
    alt 201
      API-->>F: TicketResponse
      F->>S: "Ticket created"
      F-->>U: Navigate to /tickets/:id
    else 400
      API-->>F: VALIDATION_ERROR details
      F-->>U: Map errors to fields
    else 401
      F-->>U: Error alert — sign in again
    end
  end
```

### 3.3 Status Change Flow (Agent)

```mermaid
flowchart TD
  A[Agent on Ticket Detail] --> B{Select new status}
  B --> C{Destructive? CANCELLED/CLOSED}
  C -->|Yes| D[ConfirmDialog]
  C -->|No| E[PATCH /api/v1/tickets/:id]
  D -->|Confirm| E
  D -->|Cancel| A
  E -->|200| F[Refresh detail + snackbar success]
  E -->|422| G[Snackbar: invalid transition message]
  E -->|403| H[Snackbar: permission denied]
```

---

## 4. Screen Specifications

### 4.1 App Layout (authenticated screens)

**Components:** `AppLayout`, `ProtectedRoute`, `AdminRoute`

- MUI `AppBar` with app title and navigation links (Tickets, New Ticket; **Agents** for Admin)
- Header shows signed-in user name, email, role chip, and **Log out**
- Responsive: drawer navigation on mobile (`< md` breakpoint)

### 4.2 Login (`/login`)

**Page:** `LoginPage`

- Email + password form
- Link to `/register`
- Demo account quick-fill buttons (seed users; password `password123`)
- Redirects to prior route or `/tickets` on success

### 4.3 Register (`/register`)

**Page:** `RegisterPage`

- Name, email, password, confirm password, account type (Customer or Agent)
- Link to `/login`
- Auto-login on success → `/tickets`

### 4.4 Agent Management (`/agents`)

**Page:** `AgentsPage` (Admin only)

- Table of active agents
- **Add agent** dialog (name, email, temporary password)
- **Remove agent** dialog with reassignment strategy:
  - **Distribute** — open/in-progress tickets split among remaining agents
  - **Unassign** — tickets move to unassigned for manual reassignment

### 4.5 Ticket List (`/tickets`)

**Page:** `TicketListPage`  
**Components:** `TicketList`, `TicketListFilters`, `TicketCard`, `LoadingSkeleton`, `EmptyState`, `ErrorAlert`

| State | UI |
|-------|-----|
| Loading | MUI `Skeleton` rows (5–8 placeholders) |
| Empty | `EmptyState` — "No tickets yet" + "Create Ticket" CTA (all roles) |
| Error | `ErrorAlert` with retry button |
| Success | Filterable table/card list of tickets |

**Filters (toolbar):**

| Control | Visible To | API Param |
|---------|------------|-----------|
| Search input | All | `q` |
| Status multi-select | All | `status` |
| Priority multi-select | Agent, Admin | `priority` |
| Assignee select | Agent, Admin | `assignedTo` |
| Pagination | All | `page`, `limit` |

**List item displays:** title, status chip, priority chip, assignee name (or "Unassigned"), `updatedAt` relative time.

Click row → navigate to `/tickets/:id`.

### 4.3 Create Ticket (`/tickets/new`)

**Page:** `CreateTicketPage`  
**Components:** `TicketForm`

| Field | Customer | Agent/Admin | Validation |
|-------|:--------:|:-----------:|------------|
| Title | ✓ | ✓ | Required, 1–200 chars |
| Description | ✓ | ✓ | Required, 1–5000 chars |
| Priority | Hidden (defaults MEDIUM) | Optional select | Enum |

Actions: **Submit** (primary), **Cancel** (navigate back to list).

### 4.4 Ticket Detail (`/tickets/:id`)

**Page:** `TicketDetailPage`  
**Components:** `TicketDetail`, `StatusSelect`, `PrioritySelect`, `AssigneeSelect`, `CommentList`, `ConfirmDialog`

**Header section:** title (editable inline or via edit mode), status chip, priority chip, assignee, creator, timestamps.

| Control | Customer | Agent | Admin |
|---------|:--------:|:-----:|:-----:|
| Edit title/description | Own only | ✓ | ✓ |
| Status dropdown | `CANCELLED` only (if OPEN) | All valid transitions | All valid transitions |
| Priority dropdown | Hidden | ✓ | ✓ |
| Assignee dropdown | Hidden | ✓ | ✓ |
| Add comment | Own only | ✓ | ✓ |

**Status dropdown:** Only shows transitions allowed by `ALLOWED_TRANSITIONS` from `packages/shared`. Destructive actions (`CANCELLED`, `CLOSED`) trigger `ConfirmDialog` before PATCH.

**Comments section:** Chronological list with author name, role badge, timestamp, message. Add-comment form at bottom (textarea + submit).

| State | UI |
|-------|-----|
| Loading | Skeleton for header + comment placeholders |
| Not found | Error alert "Ticket not found" + back link |
| Forbidden | Error alert "You don't have access" + back link |
| 422 on status change | Snackbar with server message and allowed transitions |

---

## 5. Component Map

```mermaid
flowchart TB
  subgraph pages [Pages]
    LoginP[LoginPage]
    RegP[RegisterPage]
    AgentsP[AgentsPage]
    TLP[TicketListPage]
    TDP[TicketDetailPage]
    CTP[CreateTicketPage]
  end

  subgraph layout [Layout]
    AL[AppLayout]
    PR[ProtectedRoute]
    AR[AdminRoute]
  end

  subgraph tickets [Tickets]
    TL[TicketList]
    TLF[TicketListFilters]
    TC[TicketCard]
    TD[TicketDetail]
    TF[TicketForm]
    SS[StatusSelect]
    PS[PrioritySelect]
    AS[AssigneeSelect]
    CL[CommentList]
  end

  subgraph common [Common]
    LS[LoadingSkeleton]
    ES[EmptyState]
    EA[ErrorAlert]
    CD[ConfirmDialog]
    SC[StatusChip]
  end

  subgraph context [Context / Hooks]
    AC[AuthContext]
    UC[useAuth]
    UR[useRole]
  end

  PR --> AL
  AR --> AgentsP
  AL --> UC
  TLP --> TL --> TC
  TLP --> TLF
  TDP --> TD --> SS
  TDP --> TD --> PS
  TDP --> TD --> AS
  TDP --> TD --> CL
  CTP --> TF
  TD --> CD
  TL --> LS
  TL --> ES
  TL --> EA
```

---

## 6. Role-Based UI Visibility

| Feature | Customer | Agent | Admin |
|---------|:--------:|:-----:|:-----:|
| View all tickets in list | ✗ (own only) | ✓ | ✓ |
| Create ticket | ✓ | ✓ | ✓ |
| Edit title/description | Own | ✓ | ✓ |
| Change status | Cancel OPEN only | ✓ | ✓ |
| Change priority | ✗ | ✓ | ✓ |
| Assign/reassign | ✗ | ✓ | ✓ |
| Add comment | Own tickets | ✓ | ✓ |
| Assignee filter | ✗ | ✓ | ✓ |
| Priority filter | ✗ | ✓ | ✓ |
| User switcher (demo) | ✗ | ✗ | ✗ |
| Login / register | Public routes | Public routes | Public routes |
| Manage agents (`/agents`) | ✗ | ✗ | ✓ |

**Implementation:** `useRole()` hook returns `{ isCustomer, isAgent, isAdmin }`. Components conditionally render controls. Server enforces RBAC regardless — hidden UI is not a security boundary.

---

## 7. UX Patterns (AC-12)

| Pattern | Component | AC |
|---------|-----------|-----|
| Loading skeleton | `LoadingSkeleton` | AC-12.1 |
| Empty state with CTA | `EmptyState` | AC-12.2 |
| Error with retry | `ErrorAlert` | AC-12.3 |
| Client form validation | `TicketForm` + Zod resolver | AC-12.4 |
| Server validation mapping | `TicketForm` error mapper | AC-12.5 |
| Invalid transition feedback | MUI `Snackbar` | AC-12.6 |
| Role-based controls | `useRole` + conditional render | AC-12.7 |
| Destructive confirmation | `ConfirmDialog` | AC-12.8 |
| Success feedback | `Snackbar` + navigation | AC-12.9 |

---

## 8. API Integration (TanStack Query)

| Query Key | Endpoint | Used In |
|-----------|----------|---------|
| `['tickets', filters]` | `GET /api/v1/tickets` | TicketListPage |
| `['ticket', id]` | `GET /api/v1/tickets/:id` | TicketDetailPage |
| `['users', { role }]` | `GET /api/v1/users` | AssigneeSelect |
| `['agents']` | `GET /api/v1/users/agents` | AgentsPage |

| Mutation | Endpoint | Invalidates |
|----------|----------|-------------|
| `login` / `register` | `POST /api/v1/auth/login` or `/register` | Sets token; invalidates all queries |
| `createTicket` | `POST /api/v1/tickets` | `['tickets']` |
| `updateTicket` | `PATCH /api/v1/tickets/:id` | `['ticket', id]`, `['tickets']` |
| `addComment` | `POST /api/v1/tickets/:id/comments` | `['ticket', id]` |
| `createAgent` | `POST /api/v1/users/agents` | `['agents']`, `['users']` |
| `removeAgent` | `DELETE /api/v1/users/agents/:id` | `['agents']`, `['users']`, `['tickets']` |

---

## 9. Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| `xs–sm` | Single column; ticket cards stacked; drawer nav |
| `md+` | Table layout for list; side-by-side detail sections |

MUI `useMediaQuery` or `Grid` breakpoints for layout switching.

---

## Related Documents

- [api-contract.md](./api-contract.md) — REST endpoints
- [design-notes.md](./design-notes.md) — Frontend folder structure
- [acceptance-criteria.md](./acceptance-criteria.md) — AC-12 UX criteria
- [test-strategy.md](./test-strategy.md) — Frontend test plan
