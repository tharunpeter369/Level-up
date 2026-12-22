# Drizzle ORM and Migrations

## What is an ORM, and what is Drizzle?

An **ORM** (Object-Relational Mapper) lets you work with database tables from code. You know **Mongoose**: you define a schema, get a model, and call `User.find()`. Drizzle plays the same role for SQL databases, with a different philosophy:

|                   | Mongoose (MongoDB)               | Drizzle (Postgres)                                     |
| ----------------- | -------------------------------- | ------------------------------------------------------ |
| Define structure  | `new Schema({ ... })`            | `pgTable("users", { ... })` in TypeScript              |
| Query style       | Its own API (`find`, `populate`) | **Looks like SQL** (`select().from(users).where(...)`) |
| Types             | Partly inferred                  | **Fully inferred** from the table definition           |
| Structure changes | Schema-less DB, no migrations    | **Migrations**: versioned SQL files                    |
| Escape hatch      | Raw Mongo queries                | `` sql`...` `` template for raw SQL                    |

Why Drizzle for this project: it's **thin** (close to real SQL, so you actually learn SQL), fully type-safe, and fast. Heavier ORMs (Prisma, TypeORM) hide the SQL; Drizzle shows it.

## Key pieces

### 1. The driver: `pg`

Drizzle doesn't talk to Postgres itself; a **driver** does. We use **`pg`** (node-postgres), the most widely used one. It gives us a **connection pool**: a set of open connections the app reuses, because opening a new connection per query is slow (~20–50 ms each).

```ts
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";

const pool = new pg.Pool({ connectionString: config.DATABASE_URL });
export const db = drizzle({ client: pool });
```

### 2. Schema in TypeScript (from Phase 1)

```ts
export const problems = pgTable("problems", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  difficulty: text("difficulty").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
```

And queries are typed from it:

```ts
const hard = await db.select().from(problems).where(eq(problems.difficulty, "hard"));
//    ^? { id: string; title: string; difficulty: string; createdAt: Date }[]
```

### 2b. Designing the schema: let the database enforce the rules

In MongoDB, rules usually live in app code (or a Mongoose schema that only runs in Node). In Postgres, the **database itself** can refuse bad data, so even a buggy endpoint, a script, or you in `psql` can't break the rules. SkillForge's Phase 1 schema (`apps/api/src/db/schema.ts`) uses these tools:

| Tool                                 | What it guarantees                                  | Example in SkillForge                                                                                                       |
| ------------------------------------ | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `NOT NULL`                           | The value is always present                         | every `user_id` (spec SU-3)                                                                                                 |
| **Foreign key** (`references`)       | Points to a row that exists                         | an attempt's `problem_id` must be a real problem                                                                            |
| `ON DELETE CASCADE` / `RESTRICT`     | What happens to children when the parent is deleted | deleting a problem deletes its attempts; a topic can't be deleted while progress points at it (topics are archived instead) |
| **Unique** constraint                | No duplicates                                       | one note per (user, topic)                                                                                                  |
| **Composite primary key**            | One row per pair                                    | `user_topic_progress (user_id, topic_id)`                                                                                   |
| **Partial unique index** (`WHERE …`) | Unique only for rows matching a condition           | at most one session per user `WHERE ended_at IS NULL`: one running timer                                                    |
| **Check** constraint                 | A row-level rule                                    | a session lasts 1–600 minutes                                                                                               |
| **Enum** type                        | Only listed values                                  | `difficulty` is `easy`, `medium` or `hard`                                                                                  |

**`date` vs `timestamptz`:** a _moment_ (a timer started at 09:14 UTC) is a `timestamptz`. A _calendar day the user picked_ ("I solved this on Dec 8") is a `date`: it has no time or timezone, so it can't shift to Dec 7 when converted. Problem attempts use `date`; study sessions use `timestamptz`.

**Indexes speed up reads, cost writes.** Every foreign key gets an index (to find "all attempts of this problem" without scanning the whole table), and so do the columns the dashboard filters on, like `(user_id, started_at)`.

**Enums vs text + check:** a Postgres enum is a named type. Adding a value later needs a migration (`ALTER TYPE … ADD VALUE`), which is fine for stable lists like difficulty.

### 3. Migrations: git commits for your database

The database structure must change over time (add a table, add a column). A **migration** is a numbered SQL file describing one change:

```
apps/api/drizzle/
  0000_enable_pgvector.sql     CREATE EXTENSION IF NOT EXISTS vector;
  0001_create_problems.sql     CREATE TABLE problems (...);   ← Phase 1
  meta/_journal.json           the ordered list of migrations
```

The workflow:

1. Edit `src/db/schema.ts` (add a table).
2. `pnpm db:generate`: **drizzle-kit** compares your schema to the last snapshot and **writes the SQL** for the difference. Read it before applying!
3. `pnpm db:migrate`: applies new migrations, in order, to the database.

How does it know what's already applied? It keeps a table, `drizzle.__drizzle_migrations`, recording each applied migration's hash. Running `migrate` twice is safe: already-applied files are skipped.

**The golden rule** (also in `CLAUDE.md`): **never edit a migration that was already applied.** Other databases (CI, production, a teammate's laptop) have already run the old version, and they'd never see your edit. Write a new migration instead.

**Custom migrations**: some changes aren't table definitions, like enabling an extension. `drizzle-kit generate --custom` creates an empty SQL file you write yourself. That's our first migration.

### 4. Two tools, two jobs

| Package       | When it runs               | Job                                                                                     |
| ------------- | -------------------------- | --------------------------------------------------------------------------------------- |
| `drizzle-orm` | Inside the app, at runtime | Queries, plus `migrate()` to apply migrations                                           |
| `drizzle-kit` | On your laptop, as a CLI   | Generates migration files from schema changes (also `drizzle-kit studio`, a DB browser) |

We apply migrations with **our own script** (`src/db/migrate.ts`, which calls `drizzle-orm`'s `migrate()`), so the exact same code runs on your laptop, in tests, in CI and in production.

## Try it yourself

1. `pnpm db:migrate`, then `docker compose exec postgres psql -U skillforge -c '\dt drizzle.*'`. Find the migrations table and look inside: `select * from drizzle.__drizzle_migrations;`
2. Run `pnpm db:migrate` again. Nothing new is applied. Why?
3. Read `apps/api/drizzle/0000_enable_pgvector.sql` and `meta/_journal.json`.

## Common mistakes

- **Editing an applied migration** instead of adding a new one.
- **Not reading generated SQL**: renames can be generated as "drop column + add column", which **deletes data**.
- **Creating a new pool per request**: create one pool at startup, close it at shutdown.
- **No `'error'` listener on the pool**: when Postgres restarts, idle pooled connections die and the pool emits `'error'`. In Node, an `'error'` event nobody listens to **crashes the process**. We hit exactly this in Task 4; `createDb()` now always attaches a listener (and an integration test kills a connection on purpose to prove it).
- **Forgetting the migrations in production**: the deploy must run `db:migrate` before starting the new code.

## Check yourself

1. How is Drizzle similar to Mongoose, and how is it different?
2. What is a connection pool and why does it matter?
3. What does `pnpm db:generate` do, and what does `pnpm db:migrate` do?
4. How does Drizzle know which migrations were already applied?
5. Why must you never edit an applied migration?
