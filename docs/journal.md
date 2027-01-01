# Build Journal

A few lines every weekend: what you built, what broke, how you fixed it, and any numbers.

## 2026-11-26

- Cleaned up docs, wrote Tier 1 docs (CLAUDE.md, architecture, data model, conventions, Definition of Done).
- Decisions: Fastify for the API, Drizzle for DB access, start Phase 0 with only web, api, shared.

## 2026-11-26 — Phase 0, Task 1: workspace + tooling

- pnpm workspace, strict TS base config, ESLint (typescript-eslint strictTypeChecked), Prettier, Vitest; `packages/shared` with a Zod `HealthResponseSchema` and 2 tests.
- Hit: `pnpm add typescript` installed TS 7.0, but typescript-eslint 8.74 only supports TS < 6.1. Pinned `typescript@~6.0.0`. Revisit when typescript-eslint supports TS 7 (the Go-native compiler — big typecheck speedup).
- Node 24 via nvm (`.nvmrc`); pnpm 12 via corepack.

## 2026-11-26 — Phase 0, Task 2: local Postgres + Redis

- `compose.yaml` at the root: `pgvector/pgvector:pg18` (Postgres 18.7, pgvector 0.8.7) and `redis:8-alpine`, both with health checks and named volumes. `pnpm db:up` waits until both are healthy.
- Hit: a Homebrew Postgres and Redis already use 5432/6379 → mapped to 5433/6380. Postgres 18 images store data in a versioned subfolder, so the volume mounts `/var/lib/postgresql`, not `/data`.
- Work-laptop safety: ports bound to 127.0.0.1 only, no restart policy (containers start only via `pnpm db:up`).
- Verified: both healthy, `vector` extension present, Redis PONG, data survives `down` + `up`, host connects via `DATABASE_URL`.
- Note for Task 3: the first migration must also `CREATE EXTENSION IF NOT EXISTS vector` (init.sql only runs in local Docker).

## 2026-11-26 — Full project review fixes

- **Shared package didn't run under plain Node** (`ERR_MODULE_NOT_FOUND: .../health.js`): Node 24 strips types but doesn't rename imports. Switched to `.ts` import extensions + `allowImportingTsExtensions`, `rewriteRelativeImportExtensions`, `erasableSyntaxOnly`. Now `node` runs the source directly, and `tsc` still emits correct `.js` imports. No `tsx` needed.
- `pnpm lint` now fails on warnings (`--max-warnings 0`); before, a `console.log` passed.
- Compose requires `POSTGRES_*` from `.env` (`${VAR:?}`); a missing `.env` used to silently create the DB with a different password.
- Added root README, ignored `.claude/settings.local.json`, synced the plan (Fastify chosen, Phase 0 "done when", simple timer in Phase 1), vitest 5.1.2.

## 2026-11-26 — Phase 0, Task 3: Fastify API + Drizzle + first migration

- `apps/api`: Fastify 5 + `fastify-type-provider-zod` (shared Zod schemas validate routes), Drizzle 0.45 + `pg` pool, config validated with Zod at startup, graceful shutdown. Runs directly on Node 24 (`node --watch src/server.ts`), no tsx/build.
- Routes: `GET /health` (liveness, never touches DB) and `GET /health/ready` (readiness, `select 1`; 503 when DB is down).
- First migration `0000_enable_pgvector.sql` (custom). Applied with our own `runMigrations()` so dev, tests, CI and prod share one code path.
- Tests: 6 unit (`app.inject()`, config) + 3 integration (Testcontainers, `pgvector/pgvector:pg18`, ~7 s).
- Hit: pnpm blocked install scripts → allowed only `esbuild` (drizzle-kit needs it) in `pnpm-workspace.yaml`. Turned off `require-await` (noise for async Fastify plugins; `no-floating-promises` still catches forgotten awaits). Chose Drizzle stable 0.45 over the 1.0 RC; revisit when 1.0 ships.
- Numbers: stopping Postgres → `/health/ready` returned 503 in 8 ms (5 s connection timeout as the worst case); recovered to 200 without restarting the API.
- Review fixes: readiness now logs _why_ the DB is down (`checkDatabase` rejects with the error; the route logs it and returns a generic 503). The log carries the driver cause, e.g. `caused by: AggregateError [ECONNREFUSED]`. Added `statement_timeout: 10s` to the pool. The idempotency test now runs migrations twice itself (it used to rely on test order) and checks one row in `drizzle.__drizzle_migrations`.

## 2026-11-26 — Dev workflow foundations (before Task 4)

- CI (`.github/workflows/ci.yml`): `checks` job (typecheck, lint, format, unit) + `integration` job (Testcontainers on GitHub's Docker). Actions pinned to current majors (checkout v7, setup-node v7, pnpm/action-setup v6).
- lefthook: pre-commit = Prettier + ESLint on staged files (fixes re-staged); pre-push = typecheck + unit tests. Hook install via root `prepare` script; lefthook's own postinstall denied in `allowBuilds`.
- Hit: git hooks run in a bare shell (default Node 20/18, no pnpm) → `pnpm: command not found`. Fixed with `.lefthook-rc.sh` (lefthook `rc:`) that loads nvm and uses `.nvmrc`. Verified in a throwaway repo copy from a minimal env: `any` blocked, bad formatting auto-fixed in the commit, push ran checks in ~3 s.
- Dependabot weekly (Saturday): npm (grouped minor/patch; TS and @types/node majors ignored on purpose), GitHub Actions, docker-compose images. `.vscode/` settings + recommended extensions. MIT license.

## 2026-11-26 — Phase 0, Task 4: Next.js frontend

- `apps/web`: Next.js 16.4 (App Router, Turbopack) + React 19.3. Home page is a Server Component that fetches `/health/ready` server-to-server and validates it with the shared `ReadinessResponseSchema` (no CORS needed, API URL never reaches the browser). `pnpm dev` runs web (:3000) + API (:3001); both bind to 127.0.0.1.
- Lint: `@next/eslint-plugin-next` (core-web-vitals) + `eslint-plugin-react-hooks` instead of `eslint-config-next` (avoids a second TS/import setup). CI now also runs `pnpm build`.
- Hit 1: `node --env-file` breaks `next dev` ("not allowed in NODE_OPTIONS": Next forwards Node flags to workers). Loaded the root `.env` in `next.config.ts` with Node's `process.loadEnvFile()` instead.
- **Hit 2 (real bug from Task 3):** stopping Postgres after a query **crashed the API**: the pg pool emits `'error'` when an idle connection dies, and an unhandled `'error'` event kills Node. Task 3's outage test missed it (no idle connections yet). Fixed with a pool error listener in `createDb()`; new integration test terminates the backend on purpose, and fails without the fix.
- End-to-end, four states verified on the page: all up / DB down / DB back / API down. Tests: web 6 unit, API 8 unit + 4 integration.

## 2026-11-27 — Phase 0, Task 6: Claude Code hooks (Phase 0 complete)

- `.claude/settings.json` + `.claude/hooks/`: PreToolUse `guard-bash` (blocks `git commit`/`git push` and shell access to `.env*`), PreToolUse `guard-files` (blocks Read/Edit of `.env*` except `.env.example`; blocks edits to migration files already committed in `apps/api/drizzle/`), PostToolUse `format` (Prettier on each edited file).
- Rule logic is pure functions in `lib.mjs`, tested with Node's built-in runner, now part of `pnpm test` → CI.
- Verified live in-session: my own `git commit --dry-run`, a Read of `.env` and an Edit of `0000_enable_pgvector.sql` were all blocked with the intended reasons; a badly formatted file was auto-formatted.
- Hit 1: the first Bash guard matched "git commit" anywhere in the text, so it blocked a harmless journal update that only _mentioned_ it (false positive). Now it only matches at command positions; tests cover both sides (incl. `git commit-graph`, which `\b` wrongly matched).
- Hit 2: Node 24's `node --test <dir>` no longer accepts a folder. Use a glob: `node --test ".claude/hooks/*.test.mjs"`.
- Phase 0 done: monorepo + strict tooling, Docker (Postgres/pgvector, Redis), Fastify API + Drizzle + migrations, Next.js web, CI + git hooks + Dependabot, Claude Code hooks, learning guides and codebase maps.

## 2026-12-07 — Phase 1 spec + Task 1: error handling

- Phase 1 spec written with the author (7 scope decisions), reviewed three times: 74 advice lines would have been imported as topics; "same problem" needed URL normalization (both directions); problem vs attempt fields needed an owner; editing needed screens and endpoints. Spec approved; GitHub login moved to Phase 2.
- Task 1: `AppError` hierarchy + one Fastify error handler → every error is `{ error: { code, message, details? } }` (spec X-1). Validation errors list per-field details; unknown errors are logged in full but answered with a generic 500 (test proves "10.0.0.5" and "hunter2" never reach the client). 8 tests; proven to fail when the handler is disabled.
- Scope change: single-user decorator + seeded user (SU-1/SU-2) moved to Task 2, since they need the users table.

## 2026-12-08 — Phase 1, Task 2: schema + single-user mode

- 12 tables / 3 enums (`schema.ts` → `0001_phase1_core_schema.sql`). The database enforces the spec: unique link/title per user (partial unique for link-less), one note per topic, one running timer (partial unique on `ended_at IS NULL`), sessions 1–600 min (check), length checks, enums, archive-not-delete (`ON DELETE RESTRICT` on content).
- Author reviewed the SQL and chose a **composite FK** `(problem_id, user_id) → problems(id, user_id)` so an attempt can never belong to another user's problem.
- Single-user mode: `SINGLE_USER_ID`, `pnpm db:seed` (idempotent upsert from `.env`), `request.userId` on every request; server warns (doesn't crash) if the user isn't seeded.
- Hit 1: `Intl.DateTimeFormat` accepts "IST" (maps to India), but IST is also Irish/Israel time. Validator now requires IANA `Area/Location` (or `UTC`) _and_ runtime support; tests cover IST/EST.
- Hit 2: the `.env` Claude hook blocked a command that only _mentioned_ `../../.env` inside a package.json script string (false positive, like the earlier git one). Used the Edit tool instead of bypassing; rule tune-up noted for review.
- Review fixes: same composite-FK pattern for `topics (section_id, module_id) → sections(id, module_id)` (a topic can't sit in another module's section), applied while the migration was still uncommitted; the progress test now creates its own row (no test-order dependence); the "is the user seeded?" startup check runs only after `listen()` succeeds. Kept the `.env` hook strict on purpose: its false positives are cheap (use the Edit tool), a looser rule could let real secret reads through.
- Ran the integration tests for the first time (20/20 after fixes). Two **test** bugs, no schema bugs: deleting a parent with `ON DELETE RESTRICT` raises **23001 restrict_violation**, not 23503 (that's for plain FKs); and Phase 0's "migrations recorded = 1" test was brittle, now compares against the number of migration files. Dev DB migrated and seeded (Tharun, Asia/Kolkata); seeding twice keeps one user.

## Phase 1, Task 3 (part A): syllabus parser

- `packages/syllabus`: `parseSyllabus(markdown)` turns the syllabus into modules → sections → topics + "Done when" items. Line-by-line, keeps track of the current module and section; no Markdown library. 17 tests, including the real file.
- Syllabus "Done when" paragraphs now separate skills with semicolons (IMP-6).
- Started as a learning-mode task; after steps 1-3 the author asked Claude to finish it, so the parser is off the learning-mode list. Effort saved for login, rate limiter and SQL.
- Part B, import: `pnpm db:seed` now also imports the syllabus. Matches rows by stable id, updates changes, archives what left the file (never deletes), all in one transaction. Refuses a file with no topics, which would otherwise archive everything. 6 integration tests, incl. rollback on failure. Tagged 3.4, 4.3, 7.5 and 8.1 (47 items) as Core.

## Phase 1, Task 4: UI basics

- Design tokens (light/dark), CSS Modules, IBM Plex via `next/font`, app shell with navigation (sidebar on desktop, bottom bar on phones), timer indicator, status footer, and Button/TextField/Badge/EmptyState/PageHeader. No new dependencies; Tailwind not needed.
- Rule: orange ("ember") only for something live, so a forgotten timer stands out.
- `/design` (development only) shows every component. Screenshots caught what tests couldn't: the grey label had the same color as the page. All text contrast is at least 4.5:1 in both themes.

## 2026-12-23 — Phase 1, Task 5: problem log

- API: `/problems` (list with filters, log, view, edit, delete) and `/attempts/:id` (edit, delete). Web: list, form, detail and edit pages, using server actions. No new dependencies.
- Logging the same problem again adds an attempt. Links are compared in a simplified form, so `http://www.leetcode.com/problems/x/description/?a=1` and `https://leetcode.com/problems/x` are the same problem.
- The list uses a cursor ("continue after this row") instead of page numbers, so logging a problem while paging never repeats or skips a row.
- "Today" is the day in the user's time zone. In UTC, a problem solved at 1 am in India would get yesterday's date.
- No controller file: each handler would only have passed the call on. Conventions updated.
- Tests: integration tests for every endpoint, unit tests for the rules, plus a full run in a real browser (log with the keyboard only, log again, filter, edit, delete).

- Review found bugs the tests had missed. Logging a problem again with a blank summary erased the stored one. Links that differ only after `?` counted as one problem on every site (PROB-2 changed). Deleting the last two attempts at the same moment left an empty problem, because a transaction doesn't make others wait: fixed with a row lock (`SELECT … FOR UPDATE`). Each has a test that failed before the fix.
- Second review: correcting a wrong link kept the first problem's details, so the form now remembers which values it filled in itself. Input that JavaScript accepts but Postgres refuses (null character, year 0, 31 February in a page cursor) returned a 500 and now returns a 400.
- Third review: changing the title of a filled-in problem and pressing Enter renamed the wrong problem, because the lookup ran on blur and Enter doesn't leave the field. Saving now checks first, and stops if the check changed any field.

## 2026-12-23 — Syllabus: Module 9 (full-stack AI and FDE)

- Forward Deployed Engineer postings are growing fast, and the syllabus lacked the customer side: discovery, scoping, demos, deploying in someone else's cloud. Added Module 9 with 18 topics; it builds on Modules 5 to 7 instead of repeating them.
- MERN stays the main stack. Python comes last: many FDE postings ask for it, but not all.
- Terraform moved from [Adv] to [Core].

## 2026-12-26 — Phase 1, Task 6: study sessions and live timer

- Ran `/grill-me` first to lock down v1 edge cases: ask in place when switching timers, discard under 1 minute, block over 600 minutes with an inline fix box (cut the `>4h` warning for v1), allow overlapping manual entries, single-select topic combobox, and 4 Monday–Sunday weeks per page.
- Shared contract (`packages/shared/src/study-sessions.ts`) + pure `Intl` timezone helpers (`apps/api/src/lib/timezone-time.ts`) covering DST offsets, `Asia/Kolkata` `+05:30`, midnight as `00:00`, and Monday-start weeks. Zero new dependencies and no DB migration needed.
- API (`apps/api/src/modules/study-sessions/`): locked `startWithLock`/`stopWithLock` transactions (`FOR UPDATE`), partial unique index mapped to `409 Conflict`, user isolation on every query. Tests: 4 timezone unit + 8 service unit + 3 Testcontainers real-Postgres integration tests passing.
- Web: `ActiveTimer` loads the running timer in the left rail (clickable ember pill linking to `/sessions`), plus `/sessions` with `TimerPanel`, searchable `TopicPicker` combobox, collapsible `ManualSessionForm` (defaults to 12:00 local time), and inline `SessionRow` edit/delete.
- Manual browser check still pending before merging (automated browser verifier requires Node >=20.19).

## 2026-12-26 — Phase 1, Task 7: syllabus, module, and topic pages

- Ran `/grill-me` first: collapsible modules (auto-expanded when filtering), compact inline status `<select>`, Core progress bar with `All: X/Y` text, dedicated `/modules/[id]` Done-when page, full Start timer button on `/topics/[id]`, reused `SessionRow`, quiet Notes placeholder for Task 8, plain GET filter form.
- Shared contract (`packages/shared/src/syllabus.ts`), API module (`apps/api/src/modules/syllabus/syllabus.{routes,service,repository}.ts`), zero migrations and zero new dependencies.
- Web: `/syllabus`, `/modules/[id]`, `/topics/[id]`, plus `PUT` support in `api-client.ts` and nav highlighting for `/modules/*` and `/topics/*` under Syllabus.
- Tests: 3 service unit + 3 Testcontainers real-Postgres integration tests passing (archived hidden, status reset to `not_started`, Done-when keeps original `passedAt` on re-tick, `passedOn` midnight timezone check, `400` validation errors, user isolation). Manual browser check pending.

## 2026-12-27 — Visual lessons pilot (Issue #24)

- Wrote `docs/specs/visual-lessons.md` and Zod contracts in `packages/shared/src/visual-lessons.ts` (`ArrayVisualLesson`, `FlowVisualLesson`, `CompareVisualLesson`, `StudyCard`; `--ember` intentionally excluded).
- Added scoped Warm Paper reading mode tokens (`[data-reading-mode="paper"]`), `65ch` measure, `1.65` line height, and `--motion-lesson` transition token to `apps/web/src/app/globals.css`. Zero new dependencies, zero DB migrations, zero API changes.
- Built 3 reusable inline SVG step players (`ArrayStepPlayer`, `FlowStepPlayer`, `ComparePlayer`) sharing `PlayerShell` (Back / Next / Play / Reset, live caption, `ArrowLeft`/`ArrowRight` keyboard support, `prefers-reduced-motion`).
- Authored all 5 pilot Core visual lessons (`two-pointers`, `sliding-window-fixed-and-variable`, Postgres index vs scan, `SELECT ... FOR UPDATE`, URL → Enter) plus Study Cards for all 17 Module 2.2 Core topics, wired into `/topics/[id]` and previewed on `/design`.
- Upgraded guided lessons to a calm 3-tab learning architecture (`1 · Learn` / `2 · Practice` / `3 · Interview` with roving `tabIndex`, `←`/`→` keyboard switching, and guided "Ready? Go to..." flow; Study-Card-only topics stay flat). Tucked `extraVisuals` behind `<details>`, added inline `Predict first:` step prompts in `PlayerShell`, added `fadedCode` (tap-to-fill missing line) and 4-item interleaving `patternDrill` (Hash Map vs Opposite-ends `L/R` vs Sliding Window vs `slow/fast`, with live score + reset) in both English and Malayalam on `two-pointers`, plus senior edge-case note on 2-array merge & Dutch National Flag. Added schema validation tests for `fadedCode`, `patternDrill`, and `predict`.

## 2026-12-27 — Phase 1, Task 8: Markdown notes for topics

- Approved dependency `react-markdown@10.1.0` (Issue #21); wrote `docs/learn/react-markdown.md` and indexed it in `docs/learn/README.md`. Zero DB migrations (the `notes` table already enforces one note per `(user_id, topic_id)` and `char_length <= 50000`).
- Shared contract (`packages/shared/src/syllabus.ts`) + API (`PUT /topics/:id/note`, `note` returned on `GET /topics/:id`). Saving blank/whitespace deletes the note row so `notes` stays clean for later search/RAG.
- Web: `TopicNoteEditor` + safe `TopicNotePreview` (no `rehype-raw`, `target="_blank" rel="noopener noreferrer"` links), Edit/Preview tabs with arrow-key switching, `Ctrl/Cmd+S`, `beforeunload` + capture-phase `<Link>` unsaved-changes guard, and last-saved timestamp. Kept `Save note` secondary so `Start timer` stays the page's single primary button.
- Review fixes: functional state update on blank-save clearing so typing mid-request isn't wiped, skipped non-`http(s)` links in the leave guard, removed raw `rgb(...)` tab shadow and `0.1rem` padding in `TopicNoteEditor.module.css`, and added a `notes` row-count assertion in `syllabus.int.test.ts`.
- Checks: typecheck, lint (`--max-warnings 0`), format, unit tests (API 56, web 43), and `next build` passing. Real-Postgres integration tests (`pnpm test:int`) and manual browser check pending (Docker was not running locally).

## 2026-12-27 — Phase 1, Task 9 (part 1): dashboard scaffolding + demo seed

- Preserved learning mode for Issue #22: left the 4 analytics SQL queries in `apps/api/src/modules/dashboard/dashboard.repository.ts` returning `[]` with hints and `.todo` Testcontainers tests ready for the author to implement and verify.
- Built shared Zod contract (`packages/shared/src/dashboard.ts`), pure dashboard service + route (`GET /me/dashboard`), safety-guarded demo seed script (`pnpm db:seed:demo --confirm-demo`, generating 1,000 problems and 2,000 sessions per `DASH-7`), and full `/` dashboard UI (`DASH-1`..`DASH-6`) with empty states, module bars, 5-week study bar chart, pattern breakdown (including untouched `0` badge), and combined recent activity.
- Updated `docs/learn/claude-code-hooks.md` to match the updated feature-branch commit/push hook policy, and kept all three package `CLAUDE.md` maps current.

## 2026-12-29 — Rebuilt the "Processes vs threads" lesson

- Reviewed the lesson and scored it 6.5/10: context switching and CPU scheduling were barely covered, "chef" meant both a core and a thread, and some facts were wrong (Node workers do not share normal objects; the "worker pool" sample created a worker per call; `os.cpus().length` instead of `os.availableParallelism()`).
- Rewrote it in English and Malayalam with sections for each concept, tables, a try-it-yourself example and new practice and interview questions. The animation now has 8 scenes (75s), including the scheduler and a context switch. Code samples were run on Node 24.
- Layout for all lessons: short paragraphs, two columns in wide boxes, 16px text, one underline per term per box. Fixed the double scrollbar on topic pages.
- Pending: author's Malayalam read-through.

## 2026-12-29 — Finished section 1.1 Operating Systems

- Rebuilt the other four lessons (memory, concurrency, non-blocking I/O, file systems) in English and Malayalam, using the "Processes vs threads" lesson as the model. File systems now has an animation too.
- New lesson part for all five: "When will I need this in real work?" (what you notice → what to think → what to do). It is the optional `realWork` field in the shared schema.
- Fixed wrong or misleading facts: a Node app does not crash at 1,024 sockets (Node raises its own limit to the hard limit), a full JavaScript heap exits with 134 while 137 means killed from outside, and a memory page is 16 KB on Apple chips.
- Every code sample was run on Node 24. Some numbers from this Mac: 200 small writes took 0.75 ms, and 653 ms with `fsync` after each; three 1-second waits took 3.0 s one by one and 1.0 s with `Promise.all`.
- Glossary: added 34 words and removed aliases that opened the wrong meaning ("pages" on a web page opened "memory page"; every "cache" opened "CPU cache").
- The lesson rules (caption speed, same structure in both languages, every part of the title taught, short paragraphs) are now tests that run on all five lessons.
- Pending: author's Malayalam read-through.

## 2026-12-30 — Finished section 1.2 Networking

- Rebuilt all eight lessons (DNS, TCP and UDP, TLS, HTTP, realtime, CORS and cookies, "what happens when you type a URL", proxies and CDNs) in English and Malayalam, with one shared picture: letters to a restaurant in another city. Each has an animation (41 scenes in total) and a "When will I need this in real work?" part.
- Fixed wrong or old facts: a blocked simple CORS request still reaches the server and runs; HTTP/3 connections do not survive every route change; browsers turn a POST into a GET on 301 and 302; `listen 443 ssl http2` is deprecated in Nginx.
- Checked the CORS claims in Chrome with a small test server: a simple GET and POST arrived although the page saw an error, while a JSON POST and a DELETE only sent OPTIONS.
- The code samples were run on Node 24. The WebSocket reconnect sample is for the browser and was not run to an end.
- Glossary: added 27 networking words and removed the alias "A record", which matched the normal words "a record".
- The lesson-rule tests now run on 13 lessons (5 Operating Systems, 8 Networking).
- Pending: author's Malayalam read-through. "Predict first" questions are still English in Malayalam mode.
- Hit: the longer glossary made lessons slow to draw, because every paragraph searched for every glossary word (a web test timed out at 5 s). `splitGlossarySegments` now only searches for words that are in the paragraph. The underlined words are the same on all 8,049 lesson texts, and that test went from 19.9 s to 2.7 s on a busy laptop.

## 2026-12-30 — Review of Module 1, and fixing what it found

- A full review (checks, code reading, and a second reviewer who did not write the lessons) found wrong or risky facts in 1.1, 1.2 and lessons 14–27. All are fixed in English and Malayalam.
- **Two samples worked alone but broke with two callers.** `saveSafely` used one shared `.tmp` name: 39 of 40 double saves broke the JSON. With a random name per save: 0 of 40. `transfer` waited for itself forever when both accounts were the same.
- Database facts tested on Postgres 16: `NOT VALID` still checks an UPDATE of an old row, so the backfill comes first; `lock_timeout = '2s'` cancels `CREATE INDEX CONCURRENTLY` and leaves an INVALID index; `'123'` uses an integer index, `123::numeric` does not.
- Other corrections: save the idempotency key before the charge, not in one transaction with it; fencing uses `<=`, so the holder can write more than once; cache lines are 128 bytes on Apple chips; TTFB includes DNS, TCP and TLS.
- `StoryPlayer`: Space on a focused button (Next, an answer) started the animation instead of pressing the button. Fixed, with tests, and checked in Chrome.
- `module-1.ts` (about 17,800 lines) is now one file per lesson in `modules/module-1/`. A script compared all 27 cards before and after: identical.
- New test: every card and every prerequisite link must exist in the real syllabus.
- New rule in the Definition of Done: every task ends with review → fix → check again.
- The fixes were reviewed too, and that found older sentences that still taught the old facts (idempotency, migrations, cache lines). Fixed as well. Changing a fact means searching the whole lesson for the old one.

## 2026-12-30 — Finished 1.3, 1.4 and 1.5: CS Fundamentals is complete

- Rebuilt the last 14 lessons (databases, distributed systems, computer architecture) in English and Malayalam. Each has an animation (72 new scenes) and a "When will I need this in real work?" part. All 27 lessons of Module 1 now have the same structure, and the lesson-rule tests run on all of them.
- Work was split between agents: writers on Opus 5.6 medium, animations and reviews on Opus 5.6 high. Nobody reviewed their own lesson.
- The database samples were run on a throwaway Postgres 18, the others on Node 24. Not tested, only from documentation: MongoDB, Redis Cluster, etcd, Cassandra, Kafka, Stripe, real Postgres replication, and Intel/AMD chips.
- **The reviews found real bugs in the samples:** `cancelOrder` could put stock back twice; a payment key created inside the function means a retry can charge twice; a backfill could leave an old name in the new table forever.
- Numbers that came from a `sleep()` in our own code were shown like measurements. Fixed, and the checklist has a new rule: say what was measured, what was simulated and what is only typical.
- Glossary: added 22 words and corrected eight entries.
- Pending: author's Malayalam read-through. "Predict first" questions are still English in Malayalam mode.

## 2026-12-30 — Release 1 prepared: going live for free

- Plan: Vercel (web), Render (API), Neon (Postgres), for the author only. Spec `docs/specs/release-1.md`, steps `docs/deployment.md`.
- Two locks: a password on the whole website and a secret on every API route except `/health`. Both stay closed in production when the setting is missing.
- Rehearsed on a clean copy with a throwaway Postgres 18: the same build commands, 13 requests with and without the password or secret, and a backup that was restored.
- **What the rehearsal found:** `pnpm install` fails where there is no `.git` folder, because our `prepare` script installs git hooks. Servers now use `--ignore-scripts`.
- Fixed for sleeping hosts: the website gave up after 10 s (now 90 s), and the sidebar said "No timer running" when it could not ask.
- Not tested yet: the real hosts.

## 2027-01-01 — Phase 1, Task 9 (part 2): dashboard SQL

- The author asked Claude to write the dashboard queries this time, although dashboard SQL is a learning-mode area. The queries are in `dashboard.repository.ts` as raw SQL.
- Choices: "solved without help" uses the latest attempt, like the problem list. Recent activity shows each problem once, with its latest attempt; one logged on a later day counts as noon on the day it was solved.
- Fixed: the problem total added up the pattern counts, so a problem with two patterns counted twice. It now has its own query, and the card says "Problems logged".
- Fixed: "No problems logged yet" could no longer appear, because the pattern list always has rows. In the study chart, this week's bar sat higher than the others.
- Tests: the five `todo` tests are written (week borders in India time, archived topics, another user's rows). All 74 integration tests pass.
- DASH-7: with 1,000 problems and 2,000 sessions, `GET /me/dashboard` took about 12 ms on this Mac (48 ms the first time). The limit is 1 second.
