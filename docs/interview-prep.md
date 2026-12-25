# SkillForge Interview Prep

Questions an interviewer can realistically ask about **this** codebase, based on what is already built (Phase 0 + Phase 1 Tasks 1–5) and the real bugs caught in `docs/journal.md`. Use plain spoken answers—don't memorize essays.

> **Honesty rule:** Separate what is **built today** from what is **planned** (Phases 2–9). Never claim a planned feature as shipped.

---

## 1. The Pitch

### 30-second version

> "SkillForge is a full-stack learning platform I'm building to turn a software engineering syllabus into daily practice. Today it has a Next.js App Router frontend, a Fastify TypeScript API running directly on Node 24, and PostgreSQL 18 with pgvector accessed via Drizzle ORM. I've built the syllabus Markdown parser and idempotent importer, the core relational schema with DB-enforced invariants, and a full problem log with duplicate detection across URL variants, cursor pagination, and real-Postgres integration tests via Testcontainers."

### 2-minute version (add these 3 points)

1. **Why I built it:** To replace my study spreadsheet with a daily tool while practicing areas outside my day-to-day MERN stack (PostgreSQL, SQL, Docker, Fastify, Next.js App Router, Drizzle, CI/Testcontainers).
2. **Hardest parts so far:** Designing the relational schema so Postgres enforces the business rules itself, preventing race conditions and subtle input bugs in the problem log, and making the syllabus re-import safe so editing Markdown never destroys progress.
3. **What's next:** Visual redesign with semantic CSS tokens, study session timer, syllabus/topic pages, Markdown notes, analytics dashboard SQL (written by hand), then GitHub cookie login, FSRS spaced repetition, AI provider fallbacks, and hybrid RAG search.

---

## 2. Architecture & System Design

### Q1. Why a separate Fastify API instead of putting everything inside Next.js API routes?

- **Short answer:** Keeping business rules in a dedicated API gives me one clean place that both the web app and a future background worker (BullMQ, Phase 5) can share, and lets me scale or test the API independently without spinning up Next.js.
- **Follow-up:** _Doesn't that add CORS complexity?_
  No. The browser only talks to Next.js Server Components and Server Actions; Next.js calls Fastify server-to-server over `127.0.0.1` (`apps/web/src/lib/api-client.ts`). The API URL never reaches the browser and no CORS headers are needed.
- **Code:** `apps/api/src/app.ts`, `apps/web/src/lib/api-client.ts`

### Q2. How do you keep API requests and responses in sync between frontend and backend?

- **Short answer:** A monorepo package (`packages/shared`) holds Zod schemas as the single source of truth. Fastify validates incoming requests and serializes outgoing responses with them (`fastify-type-provider-zod`), and Next.js parses every API response with the exact same schema.
- **Follow-up:** _Why not rely on TypeScript types alone?_
  TypeScript disappears at runtime. Zod checks the real JSON over the wire and catches malformed input or API drift immediately.
- **Code:** `packages/shared/src/problems.ts`, `packages/shared/src/errors.ts`

### Q3. How do you structure the API, and why is there no controller folder in `problems`?

- **Short answer:** Three layers: **routes** (wiring + Zod validation), **services** (pure business rules with zero Fastify/Drizzle imports), and **repositories** (all SQL). I intentionally skipped controller files while every route handler is a single call to the service—no point adding pass-through boilerplate.
- **Follow-up:** _How does that help testing?_
  `problems.service.ts` accepts a `ProblemsRepository` interface and a `now: () => Date` function, so unit tests run in milliseconds with a fake repository and a fixed clock—no Docker needed.
- **Code:** `apps/api/src/modules/problems/`

### Q4. How do you handle single-user mode without rewriting everything when login arrives?

- **Short answer:** Every user-owned table already has a non-null `user_id`, and every query filters by `request.userId`. Right now one `onRequest` hook sets `request.userId` to a fixed ID. In Phase 2, GitHub OAuth + cookie sessions replace that single hook—feature code barely changes.
- **Follow-up:** _Is single-user mode safe to deploy?_
  No. The API binds to `127.0.0.1` only until real sessions exist.
- **Code:** `apps/api/src/modules/users/single-user.ts`

### Q5. Why is `buildApp()` separated from `server.ts`?

- **Short answer:** `buildApp(deps)` configures Fastify without calling `listen()`, so tests call `app.inject()` in memory with no open port. `server.ts` owns env loading, the Postgres pool, graceful shutdown (`SIGINT`/`SIGTERM`), and listening.
- **Code:** `apps/api/src/app.ts`, `apps/api/src/server.ts`

---

## 3. Database & PostgreSQL (vs. MongoDB)

### Q6. Why PostgreSQL + pgvector instead of MongoDB, when you already know MongoDB?

- **Short answer:** This data is relational—modules → sections → topics, problems ↔ patterns, problems → attempts, users → progress/notes. Multi-step writes (like rating a card + appending XP in Phase 2) must be atomic. Postgres gives foreign keys, strict constraints, SQL analytics (window functions/CTEs), and pgvector for RAG search in **one** database and **one** transaction.
- **Follow-up:** _When would you revisit pgvector?_
  If embeddings grow into the millions or retrieval evals (recall@5) show pgvector hitting limits, I'd move only embeddings to a dedicated vector store.
- **Code:** `docs/adr/0001-postgres-over-mongodb.md`

### Q7. How do you prevent an attempt from belonging to another user's problem?

- **Short answer:** A **composite foreign key** `(problem_id, user_id) → problems(id, user_id)`. Even if an app bug accidentally passed the wrong `user_id`, Postgres rejects the insert. I used the same pattern for `topics (section_id, module_id) → sections(id, module_id)` so a topic can never sit inside another module's section.
- **Code:** `apps/api/src/db/schema.ts`

### Q8. How do you enforce "one running timer per user" and "no duplicate link-less problem titles" in Postgres?

- **Short answer:** **Partial unique indexes** (indexes with a `WHERE` clause):
  - `study_sessions`: unique on `(user_id) WHERE ended_at IS NULL`.
  - `problems`: unique on `(user_id, normalized_title) WHERE normalized_url IS NULL`.
    For URLs, a normal unique constraint on `(user_id, normalized_url)` already allows multiple `NULL`s because SQL treats `NULL`s as distinct.
- **Follow-up:** _Why enforce this in the DB if the service already checks?_
  Two concurrent requests can both pass an app-level `SELECT` check before either inserts. The DB constraint is the final guarantee, and the repository maps Postgres error `23505` to a `409 Conflict`.
- **Code:** `apps/api/src/db/schema.ts`, `apps/api/src/modules/problems/problems.repository.ts`

### Q9. How does syllabus re-import keep user progress safe when you edit the Markdown?

- **Short answer:** Two rules:
  1. **Stable identity:** Each topic gets a slug from its title (or an explicit `{#custom-id}` override so rewording keeps its identity), unique within its module.
  2. **Archive, never delete:** Missing items get `archived_at` set instead of being deleted, and content FKs use `ON DELETE RESTRICT`. Everything runs in one transaction, and an empty parse throws before touching any row.
- **Follow-up:** _What Postgres error code does `ON DELETE RESTRICT` raise?_
  `23001` (`restrict_violation`), not `23503` (`foreign_key_violation`).
- **Code:** `packages/syllabus/src/parse-syllabus.ts`, `apps/api/src/modules/syllabus/import-syllabus.ts`

### Q10. Why store `attempted_on` as `date` instead of `timestamptz`, and why require IANA timezones?

- **Short answer:** "Which day did I solve this problem?" is a calendar day in the user's timezone, not an instant in UTC—at 1 AM in India, UTC would log yesterday. Timestamps (like study session start/end) are `timestamptz` in UTC, while days are calculated in the user's IANA timezone (e.g. `Asia/Kolkata`, never ambiguous abbreviations like `IST`).
- **Follow-up:** _Why reject `"IST"`?_
  `Intl.DateTimeFormat` accepts `"IST"` as India, even though IST also means Irish or Israeli time. Validation requires an `Area/Location` name (or `UTC`) plus runtime support.
- **Code:** `apps/api/src/lib/calendar-day.ts`, `apps/api/src/db/seed.ts`

---

## 4. Real Bugs & STAR-Ready Stories

These are the strongest senior-interview stories because they actually happened here (`docs/journal.md`).

### Q11. Tell me about a concurrency bug you caught and fixed.

- **Situation:** Deleting a problem's last attempt should delete the parent problem too (`PROB-4`).
- **Task:** Make deleting attempts safe even if two requests arrive at the same instant.
- **Action:** Even inside a transaction, two concurrent deletes could each still count the other's uncommitted row, leaving an empty orphan problem. I locked the parent row first with `SELECT id FROM problems WHERE ... FOR UPDATE`, forcing the second delete to wait until the first commits.
- **Result:** No empty orphan problems under concurrent deletes.
- **Key lesson:** A transaction means "all or nothing" (atomicity), not automatically "one at a time."
- **Code:** `apps/api/src/modules/problems/problems.repository.ts` (`removeAttempt`)

### Q12. Tell me about a surprising production-style crash you found during testing.

- **Situation:** Stopping Postgres after a query had run crashed the whole Node API process.
- **Action:** The earlier outage test only hit a cold pool with no idle connections. When Postgres restarts and drops an _idle_ connection, `pg.Pool` emits an `'error'` event—and in Node, an unhandled `'error'` event kills the process. I centralized pool creation in `createDb()`, always attached a pool `'error'` listener, added `connectionTimeoutMillis: 5000` and `statement_timeout: 10000`, and wrote an integration test that deliberately terminates a backend connection.
- **Result:** Database restarts are logged and recovered from without restarting the API.
- **Code:** `apps/api/src/db/client.ts`

### Q13. Why use cursor pagination instead of `LIMIT`/`OFFSET`, and what subtlety did you hit?

- **Short answer:** With `OFFSET`, logging a new problem while paging shifts rows and causes duplicates or skipped items. Cursor pagination asks Postgres for rows `< (lastDay, lastLoggedAt, lastId)` using a base64url-encoded opaque cursor, plus `limit + 1` rows to know whether a next page exists.
- **Subtlety:** JavaScript `Date` drops microseconds (it only has milliseconds), which can break tie-breaking on Postgres `timestamptz`. The query formats `logged_at` in SQL with `to_char(..., 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')` as text. Also, `Date.parse()` accepts bogus dates like `31 February` or year `0` that Postgres rejects with a 500, so the cursor schema checks exact ISO format and `>= 0001-01-01`.
- **Code:** `apps/api/src/modules/problems/problems.service.ts`, `apps/api/src/modules/problems/problems.repository.ts`

### Q14. How do you recognize duplicate problems when URLs look different?

- **Short answer:** `normalizeUrl()` lowercases the host, drops `www.`, fragments, and trailing slashes, trims `/description` or `/solutions`, keeps only `/problems/<slug>` on LeetCode, and strips query strings only on sites where the path identifies the problem (while elsewhere keeping query params sorted minus tracking params like `utm_*`). Matching works in both directions: if a link-less problem was logged first and later logged with a link, it merges and attaches the link.
- **Bug caught in review:** Initially all query strings were dropped on every site, which wrongly merged `/problem.aspx?num=1000` and `/problem.aspx?num=1001`.
- **Code:** `apps/api/src/modules/problems/normalize.ts`

### Q15. What subtle UI bug did manual browser testing catch that unit tests missed?

- **Two examples:**
  1. Pressing `Enter` in the title input submitted the form **without firing `onBlur`**, so the duplicate-problem lookup hadn't run yet and saving risked updating the wrong problem. Fixed by checking the identity inside the submit handler and stopping with a message if fields changed.
  2. Changing a pasted URL to a different problem left stale prefilled details from the first problem. Fixed by tracking _which_ fields were auto-filled (`problem-prefill.ts`) so auto-filled values can be replaced while user-typed values never are.
- **Code:** `apps/web/src/app/problems/ProblemForm.tsx`, `apps/web/src/lib/problem-prefill.ts`

---

## 5. Backend, Security & Operations

### Q16. How do you prevent internal errors (SQL, passwords, stack traces) from leaking to clients?

- **Short answer:** One Fastify error handler (`registerErrorHandling`) registered **before** any route plugins formats every error as `{ error: { code, message, details? } }`. Zod schema errors return `400` with per-field details; intentional `AppError` subclasses return their safe message/status; everything else is logged in full server-side with pino and returned as a generic `500`. A unit test asserts internal IPs/passwords never appear in the response body.
- **Code:** `apps/api/src/lib/error-handler.ts`, `apps/api/src/lib/errors.ts`

### Q17. What's the difference between `/health` and `/health/ready`?

- **Short answer:** `/health` is **liveness** ("is the Node process running?")—it never touches Postgres so a temporary DB blip doesn't trigger pointless container restarts. `/health/ready` is **readiness** ("can this instance serve traffic?")—it runs `SELECT 1` and returns `503` (logging the real error server-side) if the DB is down.
- **Code:** `apps/api/src/modules/health/health.routes.ts`

### Q18. How does Node 24 run your TypeScript without `tsx` or a build step?

- **Short answer:** Node 24's built-in type stripping runs `.ts` directly, provided relative imports include `.ts` extensions and code avoids non-erasable syntax (`enum`, `namespace`, parameter properties) via `erasableSyntaxOnly` and `as const` objects.
- **Code:** `tsconfig.base.json`, `apps/api/CLAUDE.md`

### Q19. Why validate `.env` with Zod at startup?

- **Short answer:** Fail fast with a clear message on boot instead of crashing later on the first request that touches a missing/broken env var.
- **Code:** `apps/api/src/config.ts`, `apps/web/src/config.ts`

### Q20. What's the difference between your unit tests and integration tests?

- **Short answer:** `pnpm test` runs fast unit tests with no Docker (pure functions, service rules with fake repos, routes via `app.inject()`). `pnpm test:int` runs `*.int.test.ts` against a real throwaway `pgvector/pgvector:pg18` container via Testcontainers—proving every migration, constraint, partial index, composite FK, rollback, and SQL query works on real Postgres.
- **Code:** `apps/api/src/db/schema.int.test.ts`, `apps/api/src/modules/problems/problems.int.test.ts`

---

## 6. Frontend & Design System

### Q21. How do you decide between Server Components and Client Components in Next.js?

- **Short answer:** Server Components by default (fetch data directly on the server, smaller JS bundle, API URL stays private). `"use client"` only on interactive leaves that need state, effects, or browser event handlers (`ProblemForm`, `PatternPicker`, `TimerIndicator`, `NavLinks`, `ConfirmButton`).
- **Code:** `apps/web/src/app/problems/page.tsx`, `apps/web/src/app/problems/ProblemForm.tsx`

### Q22. Why remember filters in URL query params instead of React state?

- **Short answer:** Refreshing the page keeps filters, filtered views can be bookmarked/shared, browser back/forward works naturally, and the Server Component reads `searchParams` directly (sanitizing invalid params with Zod `.catch(undefined)`).
- **Code:** `apps/web/src/app/problems/page.tsx`

### Q23. Are Next.js Server Actions safe? What do you assume about them?

- **Short answer:** Treat every Server Action like a public HTTP endpoint. Never trust browser input—forward it to the Fastify API, validate everything again with Zod, check ownership via `user_id`, then `revalidatePath()` and `redirect()` on success.
- **Code:** `apps/web/src/app/problems/actions.ts`

### Q24. Why CSS variables + CSS Modules instead of Tailwind?

- **Short answer:** For a small single-author app, zero-dependency CSS Modules + semantic custom properties (`globals.css`) keep both light and dark themes consistent, enforce named tokens, avoid extra build tooling, and keep styles easy to swap when redesigning (as with Stitch's Direction B `DESIGN.md`).
- **Code:** `apps/web/src/app/globals.css`, `apps/web/src/app/design/page.tsx`

---

## 7. Quick Self-Check Scorecard

Rate yourself `0` (can't explain), `1` (fuzzy), or `2` (can explain cleanly in 30s):

- [ ] Architecture: Next.js server-to-server → Fastify → Postgres
- [ ] Shared Zod contracts in `packages/shared`
- [ ] Postgres + pgvector vs MongoDB trade-off (ADR 0001)
- [ ] Composite FKs, partial unique indexes, `ON DELETE RESTRICT` (`23001`)
- [ ] Syllabus safe re-import (slugs, `{#custom-id}`, archive-not-delete, single transaction)
- [ ] Double-delete race condition + `SELECT ... FOR UPDATE`
- [ ] Idle `pg.Pool` `'error'` listener crash
- [ ] Cursor pagination + microsecond tie-breaking + strict date validation
- [ ] URL normalization & both-direction duplicate matching
- [ ] Server Components vs `"use client"` + Server Actions security
- [ ] Unit tests vs Testcontainers integration tests

_Anything scored `0` or `1`: read the matching file in `docs/learn/` before your next interview._

---

## 8. Topics Unlocking Next (Phases 2–9)

As you build each learning-mode area **yourself**, add 2–3 Q&As to this file:

- **Phase 2:** GitHub OAuth + httpOnly cookie sessions (CSRF, session rotation), FSRS scheduling (`ts-fsrs`), append-only XP ledger & transactions.
- **Phase 3:** Sandboxed JS execution in a Web Worker (timeouts, isolation, message passing).
- **Phase 4:** Redis token-bucket rate limiter, multi-provider LLM fallback chain, retries/backoff, circuit breaker, structured Zod outputs, hint-leak evals.
- **Phase 5:** BullMQ background worker, raw SQL analytics (window functions & CTEs), mastery decay formula.
- **Phase 6:** RAG chunking, hybrid search (Postgres full-text + pgvector HNSW), recall@5 retrieval evals.
- **Phase 7–9:** Agent loop with confirmation gates, MCP server, OpenTelemetry tracing, k6 load testing, OWASP review, deployment.
