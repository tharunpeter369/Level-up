// The problem log end to end: HTTP request → service → real Postgres (spec PROB-1 to PROB-4).
import type { LogProblem, ProblemDetail, ProblemList } from "@skillforge/shared";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../../app.ts";
import { createDb, type Db } from "../../db/client.ts";
import { runMigrations } from "../../db/migrate.ts";
import { modules, problems, sections, topics, users } from "../../db/schema.ts";
import { NotFoundError } from "../../lib/errors.ts";
import { SINGLE_USER_ID } from "../users/single-user.ts";
import { createProblemsRepository } from "./problems.repository.ts";
import { createProblemsService, PROBLEMS_PER_PAGE } from "./problems.service.ts";

const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";
// 01:30 on the 29th in India, still the 28th in UTC.
const NOW = new Date("2026-12-28T20:00:00Z");
const TODAY = "2026-12-29";
const LINK = "https://leetcode.com/problems/two-sum";

type App = Awaited<ReturnType<typeof buildApp>>;

/** A page cursor like the API makes, with some values changed by hand. */
function cursor(changes: Record<string, string>): string {
  const position = {
    day: "2026-12-01",
    loggedAt: "2026-12-01T10:00:00.000000Z",
    id: OTHER_USER_ID,
    ...changes,
  };
  return Buffer.from(JSON.stringify(position)).toString("base64url");
}

function one<T>(rows: T[]): T {
  const [row] = rows;
  if (row === undefined) throw new Error("Expected a row, got none");
  return row;
}

describe("problem log (real Postgres via Testcontainers)", () => {
  let container: StartedPostgreSqlContainer | undefined;
  let db: Db;
  let closePool: (() => Promise<void>) | undefined;
  let app: App;
  let otherUsersApp: App;
  let patterns: { pointers: string; window: string; archived: string; notAPattern: string };

  beforeAll(async () => {
    container = await new PostgreSqlContainer("pgvector/pgvector:pg18").start();
    await runMigrations(container.getConnectionUri());
    const created = createDb(container.getConnectionUri());
    db = created.db;
    closePool = () => created.pool.end();

    await db.insert(users).values([
      { id: SINGLE_USER_ID, name: "Author", timezone: "Asia/Kolkata" },
      { id: OTHER_USER_ID, name: "Other", timezone: "UTC" },
    ]);
    const module = one(
      await db.insert(modules).values({ number: 2, title: "DSA", sortOrder: 0 }).returning(),
    );
    const addSection = async (number: string) =>
      one(
        await db
          .insert(sections)
          .values({ moduleId: module.id, number, title: number, sortOrder: 0 })
          .returning(),
      ).id;
    const addTopic = async (sectionId: string, slug: string, sortOrder: number, gone = false) =>
      one(
        await db
          .insert(topics)
          .values({
            moduleId: module.id,
            sectionId,
            slug,
            title: slug,
            tier: "core",
            sortOrder,
            archivedAt: gone ? NOW : null,
          })
          .returning(),
      ).id;
    const patternSection = await addSection("2.2");
    patterns = {
      pointers: await addTopic(patternSection, "pointers", 1),
      window: await addTopic(patternSection, "window", 2),
      archived: await addTopic(patternSection, "archived", 3, true),
      notAPattern: await addTopic(await addSection("2.1"), "big-o", 0),
    };

    const problemsService = createProblemsService(createProblemsRepository(db), () => NOW);
    const checkDatabase = () => Promise.resolve();
    app = await buildApp({ checkDatabase, problemsService });
    otherUsersApp = await buildApp({
      checkDatabase,
      problemsService,
      currentUserId: OTHER_USER_ID,
    });
  }, 120_000);

  afterAll(async () => {
    await closePool?.();
    await container?.stop();
  });

  beforeEach(async () => {
    await db.execute(sql`truncate ${problems} cascade`);
  });

  const entry = (changes: Partial<LogProblem> = {}): LogProblem => ({
    title: "Two Sum",
    url: LINK,
    difficulty: "easy",
    patternIds: [patterns.pointers],
    summary: null,
    attemptedOn: TODAY,
    solvedWithoutHelp: true,
    ...changes,
  });
  const post = (changes?: Partial<LogProblem>) =>
    app.inject({ method: "POST", url: "/problems", payload: entry(changes) });
  const log = async (changes?: Partial<LogProblem>) => {
    const res = await post(changes);
    expect(res.statusCode, res.body).toBe(201);
    return res.json<ProblemDetail>();
  };
  const list = async (query = "") =>
    (await app.inject({ url: `/problems${query}` })).json<ProblemList>();

  describe("form options (PROB-1)", () => {
    it("offers active section 2.2 topics, and today in the user's timezone", async () => {
      const res = await app.inject({ url: "/problems/form-options" });
      expect(res.json()).toEqual({
        patterns: [
          { id: patterns.pointers, title: "pointers" },
          { id: patterns.window, title: "window" },
        ],
        today: TODAY,
      });
    });
  });

  describe("logging (PROB-1, PROB-2)", () => {
    it("saves the problem with its patterns and first attempt", async () => {
      expect(
        await log({
          summary: "Map of seen numbers",
          patternIds: [patterns.window, patterns.pointers],
        }),
      ).toMatchObject({
        title: "Two Sum",
        url: LINK,
        summary: "Map of seen numbers",
        patterns: [{ title: "pointers" }, { title: "window" }],
        attempts: [{ attemptedOn: TODAY, solvedWithoutHelp: true }],
      });
    });

    it("adds an attempt, and updates the problem, when the link is a variant of a known one", async () => {
      const first = await log();
      const second = await log({
        url: "http://www.leetcode.com/problems/two-sum/description/?envType=study",
        difficulty: "medium",
        solvedWithoutHelp: false,
      });
      expect(second.id).toBe(first.id);
      expect(second.difficulty).toBe("medium");
      expect(second.attempts.map((a) => a.solvedWithoutHelp)).toEqual([false, true]);
    });

    it("matches by title when there is no link, and keeps the stored link", async () => {
      const first = await log();
      const second = await log({ url: null, title: " two  SUM" });
      expect(second.id).toBe(first.id);
      expect(second.url).toBe(LINK);
    });

    it("adds the link to a problem first logged without one", async () => {
      const first = await log({ url: null });
      const second = await log();
      expect(second.id).toBe(first.id);
      expect(second.url).toBe(LINK);
    });

    it("keeps problems with the same title but different links apart", async () => {
      const first = await log();
      const second = await log({ url: "https://neetcode.io/problems/two-sum" });
      expect(second.id).not.toBe(first.id);
    });

    it.each([
      ["a date after today", { attemptedOn: "2026-12-30" }, "body.attemptedOn"],
      ["an empty title", { title: "  " }, "body.title"],
      ["a link that isn't http(s)", { url: "javascript:alert(1)" }, "body.url"],
      ["no patterns", { patternIds: [] }, "body.patternIds"],
      ["a summary over 280 characters", { summary: "x".repeat(281) }, "body.summary"],
      ["a title Postgres can't store", { title: "Two\0Sum" }, "body.title"],
      ["a summary Postgres can't store", { summary: "a\0b" }, "body.summary"],
      ["a link Postgres can't store", { url: `${LINK}\0` }, "body.url"],
      ["a year that doesn't exist", { attemptedOn: "0000-01-01" }, "body.attemptedOn"],
    ])("rejects %s and names the field", async (_name, changes, field) => {
      const res = await post(changes);
      expect(res.statusCode).toBe(400);
      expect(res.json<{ error: { details: { field: string }[] } }>().error.details).toMatchObject([
        { field },
      ]);
    });

    it("reports a problem that was deleted just before saving, and saves nothing", async () => {
      const record = {
        ...entry(),
        normalizedUrl: LINK,
        normalizedTitle: "two sum",
      };
      const save = createProblemsRepository(db).saveWithAttempt(
        SINGLE_USER_ID,
        "33333333-3333-4333-8333-333333333333",
        record,
        { attemptedOn: TODAY, solvedWithoutHelp: true },
      );
      await expect(save).rejects.toThrow(NotFoundError);
      expect((await list()).items).toEqual([]);
    });

    it("rejects topics that aren't active patterns", async () => {
      for (const id of [patterns.archived, patterns.notAPattern]) {
        expect((await post({ patternIds: [id] })).statusCode).toBe(400);
      }
      expect((await list()).items).toEqual([]);
    });
  });

  describe("finding a logged problem while typing (PROB-2)", () => {
    const match = async (query: Record<string, string>) =>
      (await app.inject({ url: "/problems/match", query })).json<{
        problem: ProblemDetail | null;
      }>().problem;

    it("finds it by link or title, and returns null for anything else", async () => {
      const { id } = await log();
      expect((await match({ url: `${LINK}/` }))?.id).toBe(id);
      expect((await match({ title: "two sum" }))?.id).toBe(id);
      expect(await match({ title: "three sum" })).toBeNull();
      expect(await match({ url: "leetco" })).toBeNull();
      expect(await match({})).toBeNull();
    });

    it("rejects a title Postgres can't search for", async () => {
      expect((await app.inject({ url: "/problems/match?title=%00" })).statusCode).toBe(400);
    });
  });

  describe("the list (PROB-3)", () => {
    it("orders by newest attempt and describes the latest one", async () => {
      await log({ title: "Old", url: null, attemptedOn: "2026-12-01" });
      await log({ title: "New", url: null, attemptedOn: "2026-12-20" });
      await log({ title: "Old", url: null, attemptedOn: "2026-12-25", solvedWithoutHelp: false });
      expect((await list()).items).toMatchObject([
        {
          title: "Old",
          attemptCount: 2,
          lastAttemptedOn: "2026-12-25",
          lastSolvedWithoutHelp: false,
        },
        { title: "New", attemptCount: 1 },
      ]);
    });

    it("filters by pattern, difficulty and the latest result", async () => {
      await log({ title: "A", url: null, patternIds: [patterns.window], solvedWithoutHelp: false });
      await log({ title: "B", url: null, difficulty: "hard" });
      const titles = async (query: string) => (await list(query)).items.map((i) => i.title);
      expect(await titles(`?patternId=${patterns.window}`)).toEqual(["A"]);
      expect(await titles("?difficulty=hard")).toEqual(["B"]);
      expect(await titles("?solvedWithoutHelp=no")).toEqual(["A"]);
      expect(await titles("?solvedWithoutHelp=yes&difficulty=easy")).toEqual([]);
    });

    it("pages through everything once, even when all attempts are on the same day", async () => {
      for (let i = 0; i < PROBLEMS_PER_PAGE + 3; i++) {
        await log({ title: `P${String(i)}`, url: null });
      }
      const first = await list();
      const second = await list(`?cursor=${first.nextCursor ?? ""}`);
      expect(first.items).toHaveLength(PROBLEMS_PER_PAGE);
      expect(second.items.map((i) => i.title)).toEqual(["P2", "P1", "P0"]);
      expect(second.nextCursor).toBeNull();
    });

    it.each([
      ["nonsense", "nonsense"],
      ["a time Postgres can't read", cursor({ loggedAt: "1" })],
      ["a day in a month that is shorter", cursor({ loggedAt: "2026-02-31T10:00:00.000000Z" })],
      ["a year that doesn't exist", cursor({ day: "0000-01-01" })],
    ])("rejects a broken cursor: %s", async (_name, value) => {
      const res = await app.inject({ url: "/problems", query: { cursor: value } });
      expect(res.statusCode).toBe(400);
    });
  });

  describe("editing and deleting (PROB-4)", () => {
    const fields = (changes: Partial<LogProblem> = {}) => {
      const { title, url, difficulty, patternIds, summary } = entry(changes);
      return { title, url, difficulty, patternIds, summary };
    };

    it("updates a problem, and can remove its link", async () => {
      const { id } = await log();
      const res = await app.inject({
        method: "PATCH",
        url: `/problems/${id}`,
        payload: fields({ title: "2Sum", url: null, patternIds: [patterns.window] }),
      });
      expect(res.json()).toMatchObject({
        title: "2Sum",
        url: null,
        patterns: [{ title: "window" }],
      });
    });

    it("answers 409 when the new link belongs to another problem", async () => {
      await log();
      const other = await log({ title: "Other", url: "https://leetcode.com/problems/other" });
      const res = await app.inject({
        method: "PATCH",
        url: `/problems/${other.id}`,
        payload: fields({ title: "Other" }),
      });
      expect(res.statusCode).toBe(409);
    });

    it("updates an attempt, but not to a future date", async () => {
      const { id, attempts } = await log();
      const patch = (attemptedOn: string) =>
        app.inject({
          method: "PATCH",
          url: `/attempts/${one(attempts).id}`,
          payload: { attemptedOn, solvedWithoutHelp: false },
        });
      expect((await patch("2026-12-05")).statusCode).toBe(204);
      expect((await patch("2027-01-01")).statusCode).toBe(400);
      expect((await app.inject({ url: `/problems/${id}` })).json()).toMatchObject({
        attempts: [{ attemptedOn: "2026-12-05", solvedWithoutHelp: false }],
      });
    });

    it("deletes the problem together with its last attempt", async () => {
      await log();
      const { id, attempts } = await log();
      const remove = async (attemptId = "") =>
        (await app.inject({ method: "DELETE", url: `/attempts/${attemptId}` })).json<unknown>();
      expect(await remove(attempts[0]?.id)).toEqual({ problemDeleted: false });
      expect(await remove(attempts[1]?.id)).toEqual({ problemDeleted: true });
      expect((await app.inject({ url: `/problems/${id}` })).statusCode).toBe(404);
    });

    it("deletes the problem when its last two attempts are deleted at the same moment", async () => {
      // Several rounds, because the timing differs each time.
      for (let round = 0; round < 10; round++) {
        await log();
        const { id, attempts } = await log();
        await Promise.all(
          attempts.map((a) => app.inject({ method: "DELETE", url: `/attempts/${a.id}` })),
        );
        expect((await app.inject({ url: `/problems/${id}` })).statusCode).toBe(404);
      }
    });

    it("deletes a problem", async () => {
      const { id } = await log();
      const remove = () => app.inject({ method: "DELETE", url: `/problems/${id}` });
      expect((await remove()).statusCode).toBe(204);
      expect((await remove()).statusCode).toBe(404);
    });
  });

  it("never shows or changes another user's data (SU-3)", async () => {
    const { id, attempts } = await log();
    const attemptUrl = `/attempts/${one(attempts).id}`;
    const { attemptedOn, solvedWithoutHelp, ...problemFields } = entry();
    const attempt = { attemptedOn: "2026-12-01", solvedWithoutHelp };
    const as = otherUsersApp;

    expect((await as.inject({ url: "/problems" })).json()).toMatchObject({ items: [] });
    expect((await as.inject({ url: "/problems/match?title=two+sum" })).json()).toEqual({
      problem: null,
    });
    const statuses = [
      await as.inject({ url: `/problems/${id}` }),
      await as.inject({ method: "PATCH", url: `/problems/${id}`, payload: problemFields }),
      await as.inject({ method: "DELETE", url: `/problems/${id}` }),
      await as.inject({ method: "PATCH", url: attemptUrl, payload: attempt }),
      await as.inject({ method: "DELETE", url: attemptUrl }),
    ].map((res) => res.statusCode);
    expect(statuses).toEqual([404, 404, 404, 404, 404]);
    expect((await app.inject({ url: `/problems/${id}` })).json()).toMatchObject({
      attempts: [{ attemptedOn }],
    });
  });
});
