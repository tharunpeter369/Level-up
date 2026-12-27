# SkillForge

A gamified, AI-powered learning platform that turns a software engineering syllabus into a daily practice system: syllabus tracking, a problem log, live study timer, spaced-repetition flashcards (coming Phase 2), XP for real learning (not clicks), and AI interview practice.

> **Status:** Phase 1 (MVP Tracker) — **Tasks 1–7 of 9 done** (problem log with duplicate detection & searchable pattern combobox, live study timer & weekly sessions, syllabus/module/topic pages with Core/All progress and Done-when checklists). Remaining in Phase 1: Markdown notes (Task 8) and dashboard SQL (Task 9). Follow progress in [`docs/journal.md`](docs/journal.md).

## Stack

| Layer             | Technology                                                 |
| ----------------- | ---------------------------------------------------------- |
| Frontend          | Next.js 16 (App Router), React 19, TypeScript, CSS Modules |
| API               | Fastify 5 (Node.js 24 type stripping), layered modules     |
| Database          | PostgreSQL 18 + pgvector, Drizzle ORM                      |
| Cache / queues    | Redis 8 (Docker ready; BullMQ added in Phase 5)            |
| Validation        | Zod 4 (schemas shared by web and API)                      |
| Spaced repetition | FSRS (`ts-fsrs`, planned Phase 2)                          |
| Testing           | Vitest, Testcontainers (real Postgres), Playwright (Ph. 3) |
| Tooling           | pnpm workspaces, ESLint, Prettier, Docker, lefthook, CI    |

## Architecture

```
 Browser ──▶ Next.js server (apps/web) ──▶ Fastify API (apps/api) ──┬──▶ PostgreSQL + pgvector
               pages & server actions        rules & validation     └──▶ Redis (planned Phase 5)
```

- The browser never calls the Fastify API directly — Next.js calls it server-to-server (`127.0.0.1`), so there is no CORS and the API URL stays private.
- API modules follow `routes → service → repository`: services hold pure rules with no Fastify/Drizzle imports, and every user-owned query filters by `user_id` (single-user mode today; GitHub cookie login arrives in Phase 2).

More: [architecture](docs/architecture.md) · [data model](docs/data-model.md) · [Phase 1 spec](docs/specs/phase-1.md) · [project plan](docs/skillforge-project-plan.md) · [learning system design](docs/learning-system-design.md)

## Getting started

**Requirements:** [nvm](https://github.com/nvm-sh/nvm), Docker Desktop (or another Docker engine).

```bash
nvm install && nvm use          # Node 24, from .nvmrc
corepack enable pnpm            # pnpm, pinned in package.json
pnpm install
cp .env.example .env            # local settings; edit the password if you like
pnpm db:up                      # Postgres (127.0.0.1:5433) + Redis (127.0.0.1:6380)
pnpm db:migrate                 # apply database migrations
pnpm db:seed                    # create the single user + import the syllabus (safe to repeat)
pnpm dev                        # web on http://127.0.0.1:3000, API on http://127.0.0.1:3001
```

Key pages locally: `/syllabus`, `/problems`, `/sessions`, and `/design` (component showcase, dev only).

Verify everything passes:

```bash
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm test:int                   # real Postgres via Testcontainers (needs Docker)
```

## Scripts

| Command                  | What it does                                               |
| ------------------------ | ---------------------------------------------------------- |
| `pnpm db:up` / `db:down` | Start / stop Postgres and Redis (data is kept)             |
| `pnpm db:reset`          | Wipe local database data and start fresh                   |
| `pnpm db:generate`       | Create a migration from schema changes                     |
| `pnpm db:migrate`        | Apply pending migrations                                   |
| `pnpm db:seed`           | Upsert the single user and import the syllabus Markdown    |
| `pnpm dev`               | Run web + API with hot reload                              |
| `pnpm build`             | Production build of the web app                            |
| `pnpm typecheck`         | TypeScript checks across all packages                      |
| `pnpm lint`              | ESLint (warnings fail too)                                 |
| `pnpm format`            | Format everything with Prettier                            |
| `pnpm format:check`      | Verify Prettier formatting                                 |
| `pnpm test`              | Unit tests (Vitest + hook tests, no Docker needed)         |
| `pnpm test:int`          | Integration tests (real Postgres via Docker/Testcontainer) |

## Repository layout

```
apps/api           Fastify API (health, problems, study-sessions, syllabus, users)
apps/web           Next.js frontend (design tokens, CSS Modules, Server Actions)
packages/shared    Zod schemas + types shared by web and API
packages/syllabus  Pure Markdown parser for the SWE syllabus
.claude/hooks/     Agent safety guards (no direct commit/push, .env, frozen migrations)
.claude/skills/    Canonical workflow skills (review-changes, git-commit)
.agents/skills/    Thin Antigravity wrappers pointing to .claude/skills/
compose.yaml       Local Postgres + Redis
infra/             Postgres init script, later Dockerfiles
docs/              plan, specs, ADRs, journal, AI workflow, learn/ guides
```

## AI-Assisted Engineering Harness

Instead of ad-hoc prompting, SkillForge is built inside a lightweight engineering harness so AI agents stay fast, honest, and safe:

- **Spec-first planning:** Features start in [`docs/specs/`](docs/specs/phase-1.md) with explicit acceptance criteria, backed by Architecture Decision Records in [`docs/adr/`](docs/adr/).
- **Persistent repo context:** Root `CLAUDE.md` plus per-package codebase maps (`apps/api/CLAUDE.md`, `apps/web/CLAUDE.md`, `packages/shared/CLAUDE.md`, `packages/syllabus/CLAUDE.md`) keep structure, rules, and gotchas current without bloating every prompt.
- **Safety hooks (Claude Code):** Scripts in [`.claude/hooks/`](.claude/hooks/) block direct `git commit`/`push`, `.env` reads/edits, and edits to committed migrations (`apps/api/drizzle/`), and auto-format edited files. Hook logic is unit-tested in `pnpm test`.
- **Closed verification loops & CI:** Every change passes strict TypeScript, ESLint (`--max-warnings 0`), Prettier, Vitest unit tests, Next.js `build`, and real-Postgres **Testcontainers** integration tests in [GitHub Actions](.github/workflows/ci.yml) + [lefthook](lefthook.yml).
- **Design tooling via MCP:** UI directions and semantic light/dark color tokens are explored in **Stitch MCP**, verified mathematically for WCAG contrast (`>= 4.5:1`), and ported to plain CSS variables + CSS Modules with zero extra UI dependencies.
- **Single-source reusable skills:** [`.claude/skills/`](.claude/skills/) holds `review-changes` and `git-commit`, wrapped inside [`.agents/skills/`](.agents/skills/) so both Claude Code and Antigravity run the exact same read-only checklists.
- **Human ownership where it counts:** Core interview topics (cookie auth, XP/mastery, FSRS, Web Worker sandbox, Redis rate limiter, AI fallback chain, RAG, coach agent, and dashboard SQL) are marked as **learning mode** — written by the author with hints and tests, not delegated blindly.

Read the full workflow playbook in [`docs/ai-workflow.md`](docs/ai-workflow.md).

## Development workflow

Each change goes on a branch and is merged into `main` through a pull request once [CI](.github/workflows/ci.yml) passes. Git hooks ([lefthook](lefthook.yml)) format and lint on commit, and typecheck and test on push. Details: [CI and git workflow](docs/learn/ci-and-git-workflow.md).

## Docs

- [Learning guides](docs/learn/README.md): plain-language guides to every technology used
- [AI engineering workflow](docs/ai-workflow.md) · [Learning system design](docs/learning-system-design.md)
- [Architecture decisions](docs/adr/) · [Coding conventions](docs/conventions.md) · [Definition of Done](docs/definition-of-done.md)

## License

[MIT](LICENSE)
