// The Phase 1 schema's rules, tested against a real Postgres: each test tries to break one rule
// and expects the database itself to refuse. (Spec: docs/specs/phase-1.md, "Data model changes".)
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SINGLE_USER_ID } from "../modules/users/single-user.ts";
import { findUserById } from "../modules/users/users.repository.ts";
import { createDb, type Db } from "./client.ts";
import { runMigrations } from "./migrate.ts";
import {
  doneWhenChecks,
  doneWhenItems,
  modules,
  notes,
  problemAttempts,
  problems,
  problemTopics,
  sections,
  studySessions,
  topics,
  userTopicProgress,
  users,
} from "./schema.ts";
import { seedSingleUser } from "./seed.ts";

const POSTGRES_IMAGE = "pgvector/pgvector:pg18";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";

// Postgres error codes (SQLSTATE) for the rules under test.
const UNIQUE_VIOLATION = "23505";
const FOREIGN_KEY_VIOLATION = "23503"; // plain FK (ON DELETE NO ACTION) or a missing parent
const RESTRICT_VIOLATION = "23001"; // deleting a parent whose FK is ON DELETE RESTRICT
const CHECK_VIOLATION = "23514";
const INVALID_ENUM_VALUE = "22P02";

/** Drizzle wraps the driver error; the SQLSTATE code is on the cause. */
async function expectPgError(promise: Promise<unknown>, code: string) {
  const error: unknown = await promise.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(error, `expected Postgres error ${code}, but the query succeeded`).toBeDefined();
  const cause = (error as { cause?: { code?: string } }).cause;
  expect(cause?.code ?? (error as { code?: string }).code).toBe(code);
}

/** The single row a query returned; fails loudly instead of using a `!` non-null assertion. */
function one<T>(rows: T[]): T {
  const [row] = rows;
  if (row === undefined) throw new Error("Expected one row, got none");
  return row;
}

describe("Phase 1 schema rules (real Postgres via Testcontainers)", () => {
  let container: StartedPostgreSqlContainer | undefined;
  let db: Db;
  let closePool: () => Promise<void>;
  let topicId: string;
  let patternTopicId: string;
  let doneWhenItemId: string;

  beforeAll(async () => {
    const started = await new PostgreSqlContainer(POSTGRES_IMAGE).start();
    container = started;
    await runMigrations(started.getConnectionUri());
    const created = createDb(started.getConnectionUri());
    db = created.db;
    closePool = () => created.pool.end();

    await seedSingleUser(db, {
      DEFAULT_USER_NAME: "Author",
      DEFAULT_USER_TIMEZONE: "Asia/Kolkata",
    });
    await db.insert(users).values({ id: OTHER_USER_ID, name: "Other", timezone: "UTC" });

    const module = one(
      await db
        .insert(modules)
        .values({ number: 2, title: "Data Structures & Algorithms", sortOrder: 2 })
        .returning(),
    );
    const section = one(
      await db
        .insert(sections)
        .values({
          moduleId: module.id,
          number: "2.2",
          title: "Topics in Learning Order",
          sortOrder: 1,
        })
        .returning(),
    );
    const inserted = await db
      .insert(topics)
      .values([
        {
          moduleId: module.id,
          sectionId: section.id,
          slug: "two-pointers",
          title: "Two pointers",
          tier: "core",
          sortOrder: 1,
        },
        {
          moduleId: module.id,
          sectionId: section.id,
          slug: "sliding-window",
          title: "Sliding window",
          tier: "core",
          sortOrder: 2,
        },
      ])
      .returning();
    const [twoPointers, slidingWindow] = inserted;
    if (!twoPointers || !slidingWindow) throw new Error("Expected two topics");
    topicId = twoPointers.id;
    patternTopicId = slidingWindow.id;
    const item = one(
      await db
        .insert(doneWhenItems)
        .values({
          moduleId: module.id,
          slug: "solve-unseen-medium",
          text: "Solve an unseen medium in 25 minutes",
          sortOrder: 1,
        })
        .returning(),
    );
    doneWhenItemId = item.id;
  }, 120_000);

  afterAll(async () => {
    await closePool();
    await container?.stop();
  });

  describe("users (SU-1)", () => {
    it("seeding twice keeps one user and updates name and timezone", async () => {
      await seedSingleUser(db, {
        DEFAULT_USER_NAME: "Renamed",
        DEFAULT_USER_TIMEZONE: "Europe/Berlin",
      });

      const all = await db.select().from(users).where(eq(users.id, SINGLE_USER_ID));
      expect(all).toHaveLength(1);
      expect(await findUserById(db, SINGLE_USER_ID)).toMatchObject({
        name: "Renamed",
        timezone: "Europe/Berlin",
      });
    });
  });

  describe("syllabus content", () => {
    it("rejects a duplicate topic slug within a module (IMP-7)", async () => {
      const existing = one(await db.select().from(topics).where(eq(topics.id, topicId)));
      await expectPgError(
        db.insert(topics).values({ ...existing, id: undefined, title: "Two pointers again" }),
        UNIQUE_VIOLATION,
      );
    });

    it("rejects a topic whose section belongs to another module (composite FK)", async () => {
      const [existing] = await db.select().from(topics).where(eq(topics.id, topicId));
      const otherModule = one(
        await db.insert(modules).values({ number: 99, title: "Other", sortOrder: 99 }).returning(),
      );
      await expectPgError(
        db.insert(topics).values({
          ...one(existing ? [existing] : []),
          id: undefined,
          moduleId: otherModule.id, // the section (from module 2) is kept: mismatch
          slug: "misplaced",
        }),
        FOREIGN_KEY_VIOLATION,
      );
    });

    it("rejects an unknown tier (enum)", async () => {
      const existing = one(await db.select().from(topics).where(eq(topics.id, topicId)));
      await expectPgError(
        db.insert(topics).values({
          ...existing,
          id: undefined,
          slug: "x",
          tier: "expert" as "core",
        }),
        INVALID_ENUM_VALUE,
      );
    });

    it("refuses to delete a topic that progress points at (archive instead, IMP-8)", async () => {
      await db
        .insert(userTopicProgress)
        .values({ userId: SINGLE_USER_ID, topicId, status: "learning" });
      await expectPgError(db.delete(topics).where(eq(topics.id, topicId)), RESTRICT_VIOLATION);
    });
  });

  describe("progress", () => {
    it("keeps one status per user and topic", async () => {
      // Own setup (OTHER_USER_ID), so this test doesn't depend on any earlier test's rows.
      await db
        .insert(userTopicProgress)
        .values({ userId: OTHER_USER_ID, topicId: patternTopicId, status: "learning" });
      await expectPgError(
        db
          .insert(userTopicProgress)
          .values({ userId: OTHER_USER_ID, topicId: patternTopicId, status: "done" }),
        UNIQUE_VIOLATION,
      );
    });

    it("keeps one note per user and topic (NOTE-1)", async () => {
      await db.insert(notes).values({ userId: SINGLE_USER_ID, topicId, bodyMd: "# Two pointers" });
      await expectPgError(
        db.insert(notes).values({ userId: SINGLE_USER_ID, topicId, bodyMd: "again" }),
        UNIQUE_VIOLATION,
      );
    });

    it("rejects a note over 50,000 characters (NOTE-1)", async () => {
      await expectPgError(
        db.insert(notes).values({ userId: OTHER_USER_ID, topicId, bodyMd: "x".repeat(50_001) }),
        CHECK_VIOLATION,
      );
    });

    it("ticks a done-when item once per user (SYL-6)", async () => {
      await db.insert(doneWhenChecks).values({ userId: SINGLE_USER_ID, itemId: doneWhenItemId });
      await expectPgError(
        db.insert(doneWhenChecks).values({ userId: SINGLE_USER_ID, itemId: doneWhenItemId }),
        UNIQUE_VIOLATION,
      );
    });
  });

  describe("problem log (PROB-2)", () => {
    const base = { title: "Two Sum", normalizedTitle: "two sum", difficulty: "easy" as const };

    it("rejects the same normalized link twice for one user, but allows it for another", async () => {
      const link = {
        ...base,
        url: "https://leetcode.com/problems/two-sum",
        normalizedUrl: "https://leetcode.com/problems/two-sum",
      };
      await db.insert(problems).values({ ...link, userId: SINGLE_USER_ID });
      await expectPgError(
        db.insert(problems).values({ ...link, userId: SINGLE_USER_ID }),
        UNIQUE_VIOLATION,
      );
      await expect(
        db.insert(problems).values({ ...link, userId: OTHER_USER_ID }),
      ).resolves.toBeDefined();
    });

    it("rejects the same title twice for link-less problems", async () => {
      const linkless = {
        ...base,
        title: "Valid Parentheses",
        normalizedTitle: "valid parentheses",
      };
      await db.insert(problems).values({ ...linkless, userId: SINGLE_USER_ID });
      await expectPgError(
        db.insert(problems).values({ ...linkless, userId: SINGLE_USER_ID }),
        UNIQUE_VIOLATION,
      );
    });

    it("rejects a title over 200 characters and a summary over 280", async () => {
      await expectPgError(
        db.insert(problems).values({
          ...base,
          userId: SINGLE_USER_ID,
          title: "t".repeat(201),
          normalizedTitle: "long",
        }),
        CHECK_VIOLATION,
      );
      await expectPgError(
        db.insert(problems).values({
          ...base,
          userId: SINGLE_USER_ID,
          normalizedTitle: "with summary",
          summary: "s".repeat(281),
        }),
        CHECK_VIOLATION,
      );
    });

    it("rejects an attempt that pairs one user with another user's problem (composite FK)", async () => {
      const problem = one(
        await db
          .insert(problems)
          .values({ ...base, userId: SINGLE_USER_ID, title: "Owned", normalizedTitle: "owned" })
          .returning(),
      );
      await expectPgError(
        db
          .insert(problemAttempts)
          .values({ userId: OTHER_USER_ID, problemId: problem.id, attemptedOn: "2026-12-08" }),
        FOREIGN_KEY_VIOLATION,
      );
    });

    it("deleting a problem deletes its attempts and pattern links", async () => {
      const problem = one(
        await db
          .insert(problems)
          .values({
            ...base,
            userId: SINGLE_USER_ID,
            title: "Cascade me",
            normalizedTitle: "cascade me",
          })
          .returning(),
      );
      await db
        .insert(problemAttempts)
        .values({ userId: SINGLE_USER_ID, problemId: problem.id, attemptedOn: "2026-12-08" });
      await db.insert(problemTopics).values({ problemId: problem.id, topicId: patternTopicId });

      await db.delete(problems).where(eq(problems.id, problem.id));

      expect(
        await db.select().from(problemAttempts).where(eq(problemAttempts.problemId, problem.id)),
      ).toEqual([]);
      expect(
        await db.select().from(problemTopics).where(eq(problemTopics.problemId, problem.id)),
      ).toEqual([]);
    });
  });

  describe("study sessions (STUDY-1, STUDY-3)", () => {
    const start = new Date("2026-12-08T09:00:00Z");
    const minutesAfter = (m: number) => new Date(start.getTime() + m * 60_000);

    it("allows only one running timer per user", async () => {
      await db.insert(studySessions).values({ userId: SINGLE_USER_ID, topicId, startedAt: start });
      await expectPgError(
        db
          .insert(studySessions)
          .values({ userId: SINGLE_USER_ID, topicId, startedAt: minutesAfter(5) }),
        UNIQUE_VIOLATION,
      );
      // Another user's running timer is fine.
      await expect(
        db.insert(studySessions).values({ userId: OTHER_USER_ID, topicId, startedAt: start }),
      ).resolves.toBeDefined();
    });

    it("accepts finished sessions of 1-600 minutes and rejects the rest", async () => {
      for (const minutes of [1, 45, 600]) {
        await expect(
          db.insert(studySessions).values({
            userId: SINGLE_USER_ID,
            topicId,
            startedAt: start,
            endedAt: minutesAfter(minutes),
          }),
        ).resolves.toBeDefined();
      }
      for (const minutes of [0, 601, -30]) {
        await expectPgError(
          db.insert(studySessions).values({
            userId: SINGLE_USER_ID,
            topicId,
            startedAt: start,
            endedAt: minutesAfter(minutes),
          }),
          CHECK_VIOLATION,
        );
      }
    });
  });
});
