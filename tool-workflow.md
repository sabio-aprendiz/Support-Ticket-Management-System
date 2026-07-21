# AI-Assisted Development Workflow

This document describes how AI tools are integrated into the Support Ticket Management System development lifecycle.

## Tooling

| Tool | Role |
|------|------|
| **Cursor IDE** | Primary development environment with AI agent |
| **Cursor Agent** | Multi-step task execution, code generation, documentation |
| **Cursor Plan Mode** | Structured planning with approval gates |

## Workflow Principles

1. **Incremental delivery** — Work in six phases; complete and review each before proceeding
2. **Document everything** — Every significant AI interaction is recorded in `ai-prompts/`
3. **Never fabricate history** — Prompt entries reflect actual conversations
4. **Human review gates** — AI proposes; human approves before next phase
5. **Test-driven validation** — Acceptance criteria drive test design, not the reverse

## Phase Workflow

```mermaid
flowchart TD
  A[User provides requirements / approves plan] --> B[AI generates deliverables]
  B --> C[Human reviews output]
  C --> D{Approved?}
  D -->|Yes| E[Commit + record prompt history]
  D -->|No| F[Iterate with feedback]
  F --> B
  E --> G[Next phase]
```

## Per-Interaction Checklist

For each significant AI interaction:

1. **Before prompting** — State the objective and provide relevant context (existing docs, decisions, constraints)
2. **During** — Review AI output for accuracy, scope creep, and security issues
3. **After** — Record prompt in appropriate `ai-prompts/*.md` file with:
   - Prompt ID, date, objective
   - What was accepted, modified, rejected
   - Validation method
   - Lessons learned
   - Related files and commit hash

## Prompt History Files

| File | Phase |
|------|-------|
| `ai-prompts/planning.md` | Requirement analysis, planning |
| `ai-prompts/design.md` | Architecture, database, API contract |
| `ai-prompts/implementation.md` | Backend and frontend code |
| `ai-prompts/testing.md` | Test design and execution |
| `ai-prompts/debugging.md` | Issue investigation and fixes |
| `ai-prompts/code-review.md` | Review findings and fixes |
| `ai-prompts/documentation.md` | Final docs and reflection |

## What AI Does Well

- Generating structured requirements and acceptance criteria from business specs
- Scaffolding repository structure and boilerplate
- Producing Mermaid diagrams and documentation
- Implementing repetitive patterns (CRUD, validation, tests)

## What Requires Human Review

- RBAC and authorization decisions
- State machine edge cases
- Security implications (auth stub vs production)
- Scope boundaries (in vs out of MVP)
- Test coverage adequacy
- API contract naming and versioning

## Cursor-Specific Configuration

See [tool-specific/cursor-workflow/](./tool-specific/cursor-workflow/) for:

- Project context and spec summaries
- Task tracking
- Cursor rules and instructions

## Quality Gates

| Gate | Criteria |
|------|----------|
| Phase exit | All deliverables exist, are non-placeholder, and committed |
| Code merge | Tests pass, lint clean, prompt history updated |
| Submission | All mandated files complete, reflection honest, AI usage summarized |
