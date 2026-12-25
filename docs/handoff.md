# SkillForge handoff: everything an AI coding agent needs to continue

**Snapshot: 2026-12-25.** Written for an AI coding agent that has never seen this project. Read all of it before changing anything. Sections 4 and 12 describe a moment in time, so check them against `git log` and `git status` first. If this file and the code disagree, the code is right.

This file gives you the whole picture. The details live in other files, and section 14 says which one to read when.

---

## 1. Read this first: rules you must not break

The author set these rules. In Claude Code, scripts in `.claude/hooks/` enforce rules 1 to 3. **Those hooks don't run in other tools, so you have to follow the rules yourself.**

1. **Never run `git add`, `git commit` or `git push`.** Leave changes in the working tree and give the author commands to copy. Reading (`git status`, `git diff`, `git log`) is fine.
2. **Never read, print or edit `.env`.** It holds local secrets. Use `.env.example`, and ask the author to change `.env`.
3. **Never edit a committed migration** in `apps/api/drizzle/` (`0000` and `0001` are frozen). Change `schema.ts` and generate a new migration.
4. **Never add a dependency without asking.** Say what it's for and what the alternative is.
5. **Never start a feature without a spec** in `docs/specs/`. If there is none, write a short one and get it approved.
6. **Don't write the code in the learning areas** (section 3) unless the author asks you to.
7. **Teach while you build** (section 3). The author wants to understand the project, not only have it finished.
8. **No `any`, no secrets in code or logs, one task at a time.** If the task grows, stop and ask.
9. **Don't affect the rest of the computer.** It's also used for other work. Servers and containers listen on `127.0.0.1` only, containers don't start by themselves, and the default Node version stays as it is.
10. **The repository is public.** Never put keys, personal details or copied problem statements in it.

## 2. What SkillForge is

A gamified, AI-powered learning platform. It turns a software engineering syllabus (`docs/top-1-percent-swe-syllabus.md`) into daily practice: learn a topic, practice it, and get reminded before you forget it.

**Goals, in order:**

1. A daily study tool for the author, who is the only user for now.
2. Learning by building: each feature practices a part of the syllabus.
3. A portfolio project that holds up in senior interviews.

**Principles:** reward learning, not clicks. Every phase must end with something used daily. Depth over breadth. Studying comes before the project, which gets weekends only, about 4 to 5 hours a week.

**Not planned:** a social network, a native mobile app, or copied LeetCode problems. The plan also says "no LeetCode clone", but the author now wants to practice inside the app (section 12, decision B).

## 3. The author and how to work with them

- A full-stack developer with about 4 years of experience in **React, Node and MongoDB**. New to Docker, Redis, Postgres, Next.js, Fastify and Drizzle. Explain new things by comparing them with what they know.
- Preparing for top product companies, full-stack AI jobs and Forward Deployed Engineer (FDE) jobs.
- Wants **plain, simple language and one small step at a time**. A large hint once left them lost. Short answers with clear next steps work best.
- Often asks "what's next". Check the real git state first, then answer with a few concrete steps.

**For every task:**

1. **Before coding:** briefly explain the concepts, why we do it this way, and what we're not using.
2. **New technology:** first write `docs/learn/<tech>.md` and add it to the table in `docs/learn/README.md`.
3. **While coding:** explain lines that aren't obvious.
4. **After:** give a short "what you learned", 3 to 5 check-yourself questions, one thing to try, and the commit commands.

**Learning areas: the author writes this code.** You explain, give hints in small steps, write or review tests, and review their code:

- Sessions and login (cookie sessions)
- XP ledger, streaks, quests and the mastery formula
- FSRS scheduling logic
- Code-runner sandbox (Web Worker)
- Rate limiter (Redis token bucket)
- AI provider adapter, fallback chain, circuit breaker
- RAG pipeline: chunking, hybrid search, ranking
- Agent loop for the coach
- SQL for analytics and the dashboard

If you aren't sure whether something belongs here, ask. The author sometimes says "just do it" for one of these. Then do it, and explain it well.

**Commit commands:** group files by idea and name the paths, never `git add .`. Subject of at most 60 characters, imperative, no `feat:` prefix and no attribution lines. Example: `git commit -m "Add study session API"`.

## 4. Where the project stands

**Phase 0 (foundations) is complete. Phase 1 (MVP tracker) is at task 5 of 9.**

| Phase 1 task                                               | State                                                      |
| ---------------------------------------------------------- | ---------------------------------------------------------- |
| 1. Error handler and response format                       | Merged                                                     |
| 2. Database schema and single-user mode                    | Merged                                                     |
| 3. Syllabus parser and import                              | Merged                                                     |
| 4. UI basics: theme, layout, navigation                    | Merged (pull request #12)                                  |
| 5. Problem log                                             | **Committed on `phase-1-task-5-problems`, not pushed yet** |
| 6. Study sessions: timer, manual entry, `/sessions`        | Not started                                                |
| 7. Syllabus, module and topic pages                        | Not started                                                |
| 8. Notes (Markdown with preview)                           | Not started                                                |
| 9. Dashboard and demo data (**the author writes the SQL**) | Not started                                                |

**What works in the browser:**

- `/problems`: log, list, filter, edit and delete problems and attempts
- `/design`: every shared component on one page (development only)
- `/`, `/syllabus` and `/sessions`: placeholders

The syllabus is imported (9 modules, 32 sections, 201 topics), but no page shows it yet.

**Branches:** `phase-1-task-5-problems` is 4 commits ahead of `origin/main`. The local `main` is behind `origin/main`, so pull before branching from it.

## 5. Run it

**You need:** [nvm](https://github.com/nvm-sh/nvm), Docker Desktop **running**, and internet for the first build (it downloads the fonts).

```bash
nvm install && nvm use       # Node 24, from .nvmrc
corepack enable pnpm         # pnpm 12, version pinned in package.json
pnpm install                 # also installs the git hooks
cp .env.example .env         # the author does this once; skip it if .env exists
pnpm db:up                   # Postgres on 127.0.0.1:5433, Redis on 127.0.0.1:6380
pnpm db:migrate              # create the tables
pnpm db:seed                 # create the user and import the syllabus (safe to repeat)
pnpm dev                     # web http://127.0.0.1:3000, API http://127.0.0.1:3001
```

**Variables** (all in `.env.example`): `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`, `REDIS_PORT`, `DATABASE_URL`, `REDIS_URL`, `API_HOST`, `API_PORT`, `LOG_LEVEL`, `API_URL`, `DEFAULT_USER_NAME`, `DEFAULT_USER_TIMEZONE`. The password in `DATABASE_URL` must match `POSTGRES_PASSWORD`. The timezone must be a name like `Asia/Kolkata`; "IST" is refused.

**Checks, all required before a task is done:**

```bash
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm test:int                # real Postgres in Docker, started by the tests
```

| Other commands                       | What they do                                     |
| ------------------------------------ | ------------------------------------------------ |
| `pnpm db:generate`                   | Create a migration after changing `schema.ts`    |
| `pnpm db:down`                       | Stop the containers; data is kept                |
| `pnpm db:reset`                      | **Deletes all local data.** Ask the author first |
| `pnpm format`                        | Format everything                                |
| `pnpm --filter @skillforge/api test` | Unit tests of one package                        |

**If something fails:**

- **`pnpm: command not found` or the wrong Node version:** run `source ~/.nvm/nvm.sh && nvm use` in the _same_ command. New shells may start with an older Node.
- **`docker` not found:** add `/usr/local/bin` to the **end** of `PATH`. At the front it can select an older Node.
- **The page says it couldn't load:** Docker or the API isn't running. The page footer shows the status.
- **A warning that the user isn't seeded:** run `pnpm db:seed`.

## 6. Technology

| Part            | Choice                                             | Notes                                                                 |
| --------------- | -------------------------------------------------- | --------------------------------------------------------------------- |
| Monorepo        | pnpm 12 workspaces, Node 24, TypeScript 6.0 strict | TypeScript stays `~6.0` until typescript-eslint supports 7            |
| Web             | Next.js 16.4 (App Router), React 19.3              | CSS Modules, no Tailwind and no component library                     |
| API             | Fastify 5 with `fastify-type-provider-zod` 7       | Node runs the TypeScript directly, with no build step                 |
| Database        | PostgreSQL 18 with pgvector, Drizzle 0.45, `pg`    | Why not MongoDB: `docs/adr/0001-postgres-over-mongodb.md`             |
| Validation      | Zod 4                                              | Shared schemas are the API contract                                   |
| Cache and queue | Redis 8                                            | Runs in Docker, **not used by any code yet**. BullMQ comes in Phase 5 |
| Tests           | Vitest 5, Fastify `app.inject()`, Testcontainers   | Playwright comes in Phase 3                                           |
| Quality         | ESLint 10 (strict, type-checked), Prettier         | Warnings fail                                                         |
| Automation      | GitHub Actions, lefthook, Dependabot               | On commit: format and lint. On push: typecheck and unit tests         |

**Next.js 16 and other packages here are newer than most training data.** Read the documentation of the installed version before using an API. For Next.js it's in `apps/web/node_modules/next/dist/docs/`.

## 7. Architecture

```
Browser ──▶ Next.js server (apps/web) ──▶ Fastify API (apps/api) ──▶ PostgreSQL
              pages and server actions      all rules and validation
```

- **The browser never calls the API.** Next.js calls it from its own server, so there's no CORS and the API address stays private.
- **The API layers** are routes → service → repository. Routes validate with Zod and call the service. Services hold the rules and know nothing about Fastify or Drizzle. Repositories hold all SQL. Add a controller file only when handlers do more than one call.
- **Single-user mode:** there is no login yet. `registerCurrentUser` puts a fixed id in `request.userId`. Every table with user data has `user_id`, and **every query filters by it**. Phase 2 replaces that one place with real sessions. Until then, never put the app on the internet.

```
apps/api/src/
  server.ts, app.ts, config.ts     start, buildApp(dependencies), checked environment variables
  lib/                             errors, error handler, calendar-day (today in the user's timezone)
  db/                              schema.ts (all tables), client, migrate, seed
  modules/health, problems, syllabus, users
apps/web/src/
  app/                             pages; problems/ is the complete example
  components/                      shared components, each with its own .module.css
  lib/                             api-client (callApi), page-data, problem-prefill, problem-text…
packages/shared/src/               Zod schemas: errors, health, problems
packages/syllabus/src/             parseSyllabus(markdown)
```

Each package has a `CLAUDE.md` with a full file map and its known traps. They are plain Markdown: read the one for the folder you're working in, and update it when you add, move or remove a key file.

## 8. How to build a feature

Copy the problem log. It covers every layer.

1. Read the spec items, such as `STUDY-1` to `STUDY-6`.
2. **Contract:** `packages/shared/src/<name>.ts`, exported from `index.ts`. Validation messages are written for the person filling in the form.
3. **Tables:** edit `apps/api/src/db/schema.ts`, run `pnpm db:generate`, read the SQL, then `pnpm db:migrate`. Update `docs/data-model.md`. All Phase 1 tables already exist.
4. **API:** `modules/<name>/` with `.routes.ts`, `.service.ts` and `.repository.ts`. Connect them in `server.ts` and pass the service into `buildApp()`.
5. **Tests:** rules with a fake repository in `.service.test.ts`; endpoints against real Postgres in `.int.test.ts` (success, invalid input, not found, another user's data).
6. **Web:** Server Components read with `callApi` and `dataOrErrorPage`. Changes go through a server action in `actions.ts`: `callApi` → `revalidatePath` → `redirect`, or return the error to the form.
7. **Check it in a real browser:** keyboard only, phone width, dark mode, error messages.
8. **Update** the spec's build order, `docs/journal.md`, the package maps and the learning guides.
9. Finish with `docs/definition-of-done.md`, then the teaching recap and commit commands.

**Conventions that are easy to miss:**

- Imports end in `.ts` or `.tsx`. No `enum`, `namespace` or parameter properties, because Node runs the files directly.
- Every API error is `{ "error": { "code", "message", "details"? } }`. Throw `NotFoundError`, `ValidationError`, `ConflictError` or `ForbiddenError`; never build error responses by hand.
- Pass the current time in (`now`). Don't call `new Date()` inside rules.
- Store times in UTC. Work out days in the user's timezone. Weeks start on Monday.
- Lists that can grow use a cursor, not page numbers.
- Filters live in the URL, not in state.
- Lint refuses `!`, `any`, unused variables (also with `_`) and numbers in template strings without `String()`.
- Tests that need Docker are named `*.int.test.ts`. Test names describe behavior.

## 9. Database

`apps/api/src/db/schema.ts` is the source of truth, and `docs/data-model.md` explains it. Postgres enforces the important rules itself.

| Tables                                             | Purpose               | Rules worth knowing                                                                                |
| -------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------- |
| `users`                                            | One user for now      | Has the timezone                                                                                   |
| `modules`, `sections`, `topics`, `done_when_items` | The imported syllabus | Never deleted, only archived. A topic is identified by its slug inside its module                  |
| `user_topic_progress`, `notes`, `done_when_checks` | Progress              | Tables exist, no code yet. No progress row means "not started". One note per topic                 |
| `problems`, `problem_topics`, `problem_attempts`   | The problem log       | One problem per link. An attempt can only belong to its own user's problem                         |
| `study_sessions`                                   | Study time            | Table exists, no code yet. `ended_at` empty means running, one running at a time, 1 to 600 minutes |

**Syllabus import:** edit the Markdown, then run `pnpm db:seed`. Only list items tagged `[Core]` or `[Adv]` become topics. "Done when" items are split at semicolons. **Rewording a topic creates a new topic and archives the old one**, unless the line has an `{#id}` that keeps its identity. Adding a module changes the module count in two tests (`parse-syllabus.test.ts` and `import-syllabus.int.test.ts`).

**Problem patterns** are the topics of section 2.2. The section number is one constant, `PATTERN_SECTION`.

## 10. Design today

- All colors, sizes and spacing are named in `apps/web/src/app/globals.css`, for light and dark. Components use the names, never raw values.
- Font: IBM Plex Sans and Mono. Orange (`--ember`) is only for something running right now, such as the timer. Meaning is never shown by color alone.
- Shared components: `AppShell`, `NavLinks`, `PageHeader`, `Button`, `ButtonLink`, `ConfirmButton`, `TextField`, `Badge`, `EmptyState`, `TimerIndicator`, `SystemStatus`. Add new ones to `/design`.
- Select menus, checkboxes, text areas and list rows are still styled inside the problem pages. They should become shared components.

**The author doesn't like the current look** (section 12, decision A).

## 11. What happened so far, and what we learned

`docs/journal.md` has the full history.

**Timeline**

- **Nov 26 to 27, Phase 0:** monorepo, Docker, API, first migration, CI, Next.js, Claude Code hooks.
- **Dec 2 to 8:** decision record for Postgres, Phase 1 spec (reviewed three times), error handling, database schema.
- **After that:** syllabus parser and import, then the UI basics.
- **Dec 23:** problem log, and syllabus Module 9 (full-stack AI and FDE).

**Decisions and their reasons**

- **Postgres, not MongoDB:** connected data, transactions, SQL practice, and vectors in the same database.
- **A separate Fastify API, not only Next.js:** the rules stay in one place that a background worker can use later.
- **Problem log and timer before the syllabus pages:** they're used every day.
- **No Tailwind, no Biome, no Turborepo for now.** The current tools are enough.
- **Python last in the syllabus:** the main stack stays JavaScript and TypeScript.

**Mistakes not to repeat**

- A database connection pool without an `'error'` listener crashes Node when Postgres restarts. Always use `createDb()`.
- A transaction means all or nothing, not one at a time. Two deletes at the same moment needed a row lock (`.for("update")`).
- Blank can mean "not entered" or "remove it". Logging a problem again keeps the saved summary; only the edit page clears it.
- `onBlur` doesn't run when you press Enter. Anything that must happen before saving belongs in the submit handler.
- JavaScript accepts dates that Postgres refuses. Check the exact format.
- A 400 means "change your input"; status 0 or a 500 means "maybe try again". Show different messages.
- Deleting a row blocked by `ON DELETE RESTRICT` gives error 23001, not 23503.
- Postgres 18 images keep their data in `/var/lib/postgresql`, not in `/data`.
- Passing tests only cover the cases you thought of. Trying the app in a browser found bugs the tests missed.

## 12. What comes next

**First, finish Task 5.** The author pushes `phase-1-task-5-problems`, opens a pull request, waits for CI and merges it. Then:

```bash
git switch main && git pull
git switch -c <new-branch>
```

**Then the author has to choose the order.** They asked for A and B after the plan was written. Neither is in a spec yet, so ask before building. The last suggestion was A, then B, then Task 6. The author hasn't confirmed it.

**A. A new look.** They want it elegant and minimal, with a real design language: color roles, theme files, a good font and reusable components.

- What's weak today: grey on grey, borders around nearly everything, and all 20 patterns shown at once as large boxes.
- The last offer was three different looks of the Problems page to compare in the browser, or for the author to name an app they like. They haven't answered yet. Show options before rebuilding everything.
- Keep the token structure, both themes, keyboard use and readable contrast (at least 4.5:1). Write the rules down in a short design guide.

**B. Practicing inside the app.** They said an app without problems in it isn't useful to them.

- The suggestion: **original** problems with our own text, examples and tests, a JavaScript editor, and a Run button. When all tests pass, the problem is logged automatically.
- Start with 5 problems, then 1 or 2 for each of the 20 patterns.
- This brings part of Phase 3 forward and changes the plan's "no LeetCode clone" rule and PROB-6 in the spec, so update both. Never copy problem text from another site.
- The code-runner sandbox is a learning area. An editor library such as Monaco is a new dependency, so ask.

**C. Task 6, study sessions** (spec items STUDY-1 to STUDY-6, already approved).

- The table exists. Endpoints: `GET /study-sessions/current`, `POST /study-sessions/start`, `POST /study-sessions/stop`, `GET /study-sessions`, `POST /study-sessions`, `PATCH` and `DELETE /study-sessions/:id`.
- One timer runs at a time, stored on the server, visible on every page. `AppShell` passes `session={null}` to `TimerIndicator` today; pass the running session there.
- Stopping under 1 minute discards the session. Over 4 hours, ask the author to confirm the length. Over 600 minutes, it must be corrected.
- A manual entry without a start time begins at 12:00 in the user's timezone.
- `/sessions` lists sessions by week with totals and needs a searchable topic picker.

**Then the rest of Phase 1:** Task 7 (syllabus pages), Task 8 (notes; ask before adding a Markdown library, and never render raw HTML), Task 9 (dashboard; the author writes the SQL). Phase 1 is done when the author has logged every session and problem in the app for a full week.

**Later phases** (details in `docs/skillforge-project-plan.md`, section 8):

| Phase | Content                                                                        |
| ----- | ------------------------------------------------------------------------------ |
| 2     | GitHub login, flashcards with FSRS spaced repetition, XP, streaks, quests, PWA |
| 3     | Code editor and sandbox, pattern drill, Playwright tests                       |
| 4     | AI: provider adapter with fallback, hints, code review, card generator, evals  |
| 5     | Skill tree, mastery, SQL analytics, background worker                          |
| 6     | Search and "Ask my notes" (RAG)                                                |
| 7     | Interview simulators                                                           |
| 8     | Coach agent and MCP server                                                     |
| 9     | Production: monitoring, security review, deployment, launch                    |
| 10    | Only fixes; use the project in interviews                                      |

Each phase needs its own approved spec first. If a phase runs more than two weekends over, cut scope.

## 13. Known gaps and small jobs

- **Tests:** there are no component or end-to-end tests in the repository. The problem form was tested with a temporary browser script that isn't saved here.
- **Problem log:** a very long link (about 2,000 characters) with non-English characters would fail with a 500. Low priority.
- **`README.md` is out of date:** it still says Phase 0 and leaves out `pnpm db:seed`.
- **`docs/learn/README.md`** lists login under Phase 1; it moved to Phase 2.
- **Comment in `apps/web/src/app/problems/actions.ts`** above `findLoggedProblem`: when the search fails after the link or title changed, saving now stops and asks to try again.
- **`docs/journal.md`, Task 5:** "Each has a test that failed before the fix" should say "Each now has a test".
- **Decision records to write** (the author writes these): Fastify, Drizzle, and later login.
- **On GitHub, check with the author:** open Dependabot pull requests, and whether the rule that protects `main` requires both CI jobs.

## 14. Which file to read when

| When                                | Read                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| Every session                       | `CLAUDE.md` (the project rules; they apply to every AI tool)                   |
| Working in a package                | That package's `CLAUDE.md`                                                     |
| Building a Phase 1 feature          | `docs/specs/phase-1.md`                                                        |
| Writing code                        | `docs/conventions.md`                                                          |
| Finishing a task                    | `docs/definition-of-done.md`                                                   |
| Changing tables or endpoints        | `docs/data-model.md`                                                           |
| Asking "why is it built like this?" | `docs/architecture.md`, `docs/adr/`, `docs/journal.md`                         |
| Planning a later phase              | `docs/skillforge-project-plan.md`                                              |
| Explaining a technology             | `docs/learn/` (one guide each)                                                 |
| Reviewing code, or commit commands  | `.claude/skills/review-changes/SKILL.md`, `.claude/skills/git-commit/SKILL.md` |

`docs/suggested-plans.md` is early advice kept for history. Don't treat it as a plan.

## 15. Your first session

1. Read this file and `CLAUDE.md`.
2. Run `git status` and `git log --oneline -10`, and compare them with section 4.
3. Start the project (section 5) and run the checks. Report what passes and what doesn't.
4. Tell the author in a few plain sentences what the project is, where it stands, and what you recommend next.
5. Ask them to choose between A, B and C in section 12. **Don't change any files before they answer.**

When a task is finished, update sections 4, 12 and 13 of this file, so the next agent starts from the truth.
