# apps/api: Fastify API

Node 24 runs the TypeScript source directly (type stripping): no build step, no tsx. Package name `@skillforge/api`.

## Commands (from repo root)

- `pnpm dev`: `node --watch` on `src/server.ts`, port 3001, pretty logs. Needs `pnpm db:up`.
- `pnpm --filter @skillforge/api test`: unit tests (no Docker) · `pnpm test:int`: Testcontainers tests (Docker)
- `pnpm db:generate`: diff `src/db/schema.ts` → new SQL in `drizzle/` · `pnpm db:migrate`: apply pending migrations · `pnpm db:seed`: create/update the single user from `.env` (`DEFAULT_USER_NAME`, `DEFAULT_USER_TIMEZONE`) and import the syllabus; run it again after editing the Markdown

## File map

```
src/
  server.ts          entry: loadConfig → createDb → buildApp → listen; warns if the single user isn't seeded; graceful shutdown
  app.ts             buildApp(deps): Zod type provider, error handling, current user (deps.currentUserId), route plugins. No listen → tests use app.inject()
  config.ts          Zod-validated env (NODE_ENV, API_HOST, API_PORT, LOG_LEVEL, DATABASE_URL). New env var: add here + .env.example
  config.test.ts
  lib/
    errors.ts        AppError + NotFoundError, ValidationError (with details), ConflictError, ForbiddenError: services throw these
    error-handler.ts registerErrorHandling(app): every error → { error: { code, message, details? } }; unknown → logged + generic 500
    error-handler.test.ts  one test per error path (test-only routes added before inject)
    api-secret.ts    registerApiSecretCheck(app, secret): 401 on every route except /health without API_SECRET (REL-2; required in production)
    calendar-day.ts  the calendar day (YYYY-MM-DD) in the user's time zone; test next to it
    timezone-time.ts UTC ↔ local date/time & Monday-start week helpers (pure Intl); test next to it
  db/
    client.ts        createDb(url, { onIdleClientError }) → { db, pool }: pg.Pool (max 10, connect timeout 5s,
                     statement_timeout 10s) + Drizzle. Always has a pool 'error' listener (see Gotchas)
    schema.ts        Phase 1 tables + enums; the DB enforces the spec's rules (unique, check, partial unique, composite FK). See docs/data-model.md
    seed.ts          seedSingleUser (idempotent upsert, SU-1), loadSeedConfig, isValidTimeZone (IANA names only, not "IST")
    run-seed.ts      CLI entry for `pnpm db:seed`: user + syllabus import
    seed.test.ts
    seed-demo.ts     deterministic generator for 1,000 demo problems & 2,000 sessions (DASH-7; never run on real data)
    run-seed-demo.ts CLI entry for `pnpm db:seed:demo` (requires `--confirm-demo`, refuses production)
    seed-demo.test.ts
    schema.int.test.ts  Testcontainers: each test tries to break one schema rule and expects Postgres to refuse
    migrate.ts       runMigrations(url): the only migration code path (CLI, tests, CI, prod)
    run-migrations.ts  CLI entry for `pnpm db:migrate`
    db.int.test.ts   Testcontainers: pgvector enabled, idempotent migrations, survives dropped idle connection,
                     /health/ready against real DB
  modules/
    health/          GET /health (liveness, never touches DB), GET /health/ready (select 1 → 200 or 503 + warn log)
      health.routes.ts  health.repository.ts (pingDatabase)  health.test.ts
    problems/          the problem log (spec PROB-1..6); the example to copy for new modules
      problems.routes.ts      /problems, /problems/form-options, /problems/match, /problems/:id, /attempts/:id
      problems.service.ts     rules: same problem → new attempt, no future dates, page cursor. Declares the repository interface it needs
      problems.repository.ts  Drizzle queries, all filtered by user; unique violation → ConflictError
      normalize.ts            link/title → the form used to recognize the same problem
      problems.service.test.ts  the rules with a fake repository (no database)
      problems.int.test.ts    every endpoint against real Postgres
    study-sessions/    live timer & manual study sessions (spec STUDY-1..6); locked start/stop, Mon-Sun week pagination
      study-sessions.routes.ts  study-sessions.service.ts  study-sessions.repository.ts  tests next to them
    syllabus/
      import-syllabus.ts  importSyllabus(db, parsed, now): compares with stored rows; create/update/archive in one transaction
      import-syllabus.int.test.ts  re-import, archive/restore, rollback, real syllabus
      syllabus.routes.ts  syllabus.service.ts  syllabus.repository.ts  tests next to them (spec SYL-1..6, NOTE-1)
    dashboard/       GET /me/dashboard (DASH-1..6); raw SQL in dashboard.repository.ts: cast counts with `::int` and return dates as text
      dashboard.routes.ts  dashboard.service.ts  dashboard.repository.ts  tests next to them
    users/
      single-user.ts   SINGLE_USER_ID + registerCurrentUser(app, id): sets request.userId on every request (SU-2)
      users.repository.ts  upsertUser, findUserById
      single-user.test.ts
drizzle/
  0000_enable_pgvector.sql   custom migration
  0001_phase1_core_schema.sql  Phase 1 tables (generated from schema.ts); meta/ = drizzle-kit journal + snapshots (generated, don't hand-edit)
drizzle.config.ts    drizzle-kit config (generate only)
```

## Adding a feature module (copy `problems`)

1. `src/modules/<name>/`: `<name>.routes.ts` (FastifyPluginAsyncZod, Zod schemas from `@skillforge/shared`), `<name>.service.ts` (pure logic, no Fastify/Drizzle imports), `<name>.repository.ts` (Drizzle), tests next to each. Add a controller only when handlers do more than call the service.
2. Pass dependencies in through `buildApp()` / plugin options (like `checkDatabase`) so unit tests can use fakes.
3. Register the plugin in `app.ts`. Add request/response schemas to `packages/shared`.
4. Tables: edit `src/db/schema.ts` → `pnpm db:generate` → read the SQL → `pnpm db:migrate`; update `docs/data-model.md`.

## Gotchas

- Relative imports end in `.ts`. No `enum`/`namespace`/parameter properties (`erasableSyntaxOnly`).
- Env comes from the root `.env` via `--env-file-if-exists=../../.env`; `loadConfig()` fails fast on bad values.
- Log with `request.log` / `app.log` (pino), never `console`. Errors: log the cause server-side, return a generic body.
- Every `pg.Pool` needs an `'error'` listener: when Postgres drops an idle connection the pool emits 'error', and an
  unhandled 'error' event crashes Node. `createDb()` always attaches one; never create a raw `pg.Pool` elsewhere.
- Unit tests must not need Docker; anything touching Postgres is `*.int.test.ts`.
- **Errors:** never build error responses by hand. Throw an `AppError` subclass (from services too: they know nothing about HTTP) and let the error handler format it. Unexpected errors are logged in full and answered with a generic 500; never put internals in a message.
- `registerErrorHandling(app)` must run before any route plugin is registered (plugins inherit the handler that exists when they register).
- **Every user-owned query filters by `request.userId`** (SU-3). Never take a user id from the request body or params.
- Postgres constraint violations surface as `DrizzleQueryError` with the SQLSTATE on `.cause.code` (23505 unique, 23503 foreign key, 23514 check). Repositories should translate the expected ones into `ConflictError`/`ValidationError`.
- Production: use Neon's direct URL, not the `-pooler` one (`createDb` sets `statement_timeout` when it connects). Nothing may call the database on a schedule, or Neon never sleeps.
- Not built yet: auth/sessions (Phase 2; replaces `registerCurrentUser`).
