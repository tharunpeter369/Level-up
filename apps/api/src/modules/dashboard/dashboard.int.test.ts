// Dashboard endpoint against real Postgres (spec DASH-1 to DASH-7, Issue #22).
import { DashboardResponseSchema, type DashboardResponse } from "@skillforge/shared";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../app.ts";
import { createDb, type Db } from "../../db/client.ts";
import { runMigrations } from "../../db/migrate.ts";
import {
  modules,
  problemAttempts,
  problems,
  problemTopics,
  sections,
  studySessions,
  topics,
  users,
  userTopicProgress,
} from "../../db/schema.ts";
import { SINGLE_USER_ID } from "../users/single-user.ts";
import { createDashboardRepository } from "./dashboard.repository.ts";
import { createDashboardService } from "./dashboard.service.ts";

// 01:30 on Sunday 2026-12-27 in India, so the current week started on Monday 2026-12-21.
const NOW = new Date("2026-12-26T20:00:00.000Z");
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";

describe("dashboard endpoint (real Postgres via Testcontainers)", () => {
  let container: StartedPostgreSqlContainer | undefined;
  let db: Db;
  let closePool: (() => Promise<void>) | undefined;
  let app: Awaited<ReturnType<typeof buildApp>> | undefined;

  beforeAll(async () => {
    container = await new PostgreSqlContainer("pgvector/pgvector:pg18").start();
    await runMigrations(container.getConnectionUri());
    const created = createDb(container.getConnectionUri());
    db = created.db;
    closePool = () => created.pool.end();

    await db.insert(users).values({
      id: SINGLE_USER_ID,
      name: "Author",
      timezone: "Asia/Kolkata",
    });

    app = await buildApp({
      checkDatabase: () => Promise.resolve(),
      dashboardService: createDashboardService(createDashboardRepository(db), () => NOW),
    });
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    await closePool?.();
    await container?.stop();
  });

  it("returns a valid empty DashboardResponse matching the shared Zod schema", async () => {
    if (!app) throw new Error("App not ready");
    const response = await app.inject({ method: "GET", url: "/me/dashboard" });

    expect(response.statusCode).toBe(200);
    const body = DashboardResponseSchema.parse(response.json());
    expect(body.timezone).toBe("Asia/Kolkata");
    expect(body.today).toBe("2026-12-27");
    expect(body.weeklyStudy).toHaveLength(5);
    expect(body.modules).toEqual([]);
    expect(body.patterns).toEqual([]);
    expect(body.recentActivity).toEqual([]);
  });

  describe("with data", () => {
    let data: DashboardResponse;
    /** Topic ids by slug. */
    const topicIds = new Map<string, string>();

    const topicId = (slug: string) => {
      const id = topicIds.get(slug);
      if (!id) throw new Error(`Unknown topic ${slug}`);
      return id;
    };

    async function addModule(number: number, archived = false) {
      const archivedAt = archived ? NOW : null;
      // Sorted in reverse, so a query ordering by number instead of sort_order fails.
      const [row] = await db
        .insert(modules)
        .values({ number, title: `Module ${String(number)}`, sortOrder: 10 - number, archivedAt })
        .returning({ id: modules.id });
      if (!row) throw new Error("Module not created");
      return row.id;
    }

    async function addSection(moduleId: string, number: string, archived = false) {
      const archivedAt = archived ? NOW : null;
      const [row] = await db
        .insert(sections)
        .values({ moduleId, number, title: number, sortOrder: 1, archivedAt })
        .returning({ id: sections.id });
      if (!row) throw new Error("Section not created");
      return { moduleId, sectionId: row.id };
    }

    async function addTopic(
      place: { moduleId: string; sectionId: string },
      slug: string,
      { tier = "core", archived = false }: { tier?: "core" | "adv"; archived?: boolean } = {},
    ) {
      const archivedAt = archived ? NOW : null;
      const [row] = await db
        .insert(topics)
        .values({ ...place, slug, title: slug, tier, sortOrder: 1, archivedAt })
        .returning({ id: topics.id });
      if (!row) throw new Error("Topic not created");
      topicIds.set(slug, row.id);
    }

    async function addProblem(
      userId: string,
      title: string,
      patterns: string[],
      attempts: { on: string; alone: boolean; loggedAt: string }[],
    ) {
      const [row] = await db
        .insert(problems)
        .values({ userId, title, normalizedTitle: title, difficulty: "medium" })
        .returning({ id: problems.id });
      if (!row) throw new Error("Problem not created");
      const problemId = row.id;
      await db
        .insert(problemTopics)
        .values(patterns.map((slug) => ({ problemId, topicId: topicId(slug) })));
      await db.insert(problemAttempts).values(
        attempts.map(({ on, alone, loggedAt }) => ({
          userId,
          problemId,
          attemptedOn: on,
          solvedWithoutHelp: alone,
          createdAt: new Date(loggedAt),
        })),
      );
    }

    async function addSession(userId: string, slug: string, start: string, seconds: number | null) {
      const startedAt = new Date(start);
      const endedAt = seconds === null ? null : new Date(startedAt.getTime() + seconds * 1000);
      await db.insert(studySessions).values({ userId, topicId: topicId(slug), startedAt, endedAt });
    }

    beforeAll(async () => {
      if (!app) throw new Error("App not ready");
      await db.insert(users).values({ id: OTHER_USER_ID, name: "Other", timezone: "UTC" });

      const basics = await addSection(await addModule(1), "1.1");
      const algorithmsId = await addModule(2);
      const patterns = await addSection(algorithmsId, "2.2");
      const removedSection = await addSection(algorithmsId, "2.9", true);
      await addModule(3);
      await addModule(4, true);

      await addTopic(basics, "processes");
      await addTopic(basics, "memory");
      await addTopic(basics, "files", { tier: "adv" });
      await addTopic(basics, "old-topic", { archived: true });
      await addTopic(patterns, "two-pointers");
      await addTopic(patterns, "sliding-window");
      await addTopic(patterns, "heaps");
      await addTopic(patterns, "backtracking");
      await addTopic(patterns, "old-pattern", { archived: true });
      await addTopic(removedSection, "in-removed-section");

      const progress = (userId: string, slug: string, status: "done" | "learning") => ({
        userId,
        topicId: topicId(slug),
        status,
      });
      await db
        .insert(userTopicProgress)
        .values([
          progress(SINGLE_USER_ID, "processes", "done"),
          progress(SINGLE_USER_ID, "memory", "learning"),
          progress(SINGLE_USER_ID, "files", "done"),
          progress(SINGLE_USER_ID, "old-topic", "done"),
          progress(SINGLE_USER_ID, "in-removed-section", "done"),
          progress(OTHER_USER_ID, "processes", "done"),
          progress(OTHER_USER_ID, "memory", "done"),
        ]);

      // Needed help first, solved alone later: the latest attempt counts.
      await addProblem(
        SINGLE_USER_ID,
        "Improved",
        ["two-pointers", "sliding-window"],
        [
          { on: "2026-12-20", alone: false, loggedAt: "2026-12-20T10:00:00Z" },
          { on: "2026-12-26", alone: true, loggedAt: "2026-12-26T10:00:00Z" },
        ],
      );
      // Solved alone first, needed help later. Logged on the 26th for the 24th.
      await addProblem(
        SINGLE_USER_ID,
        "Forgotten",
        ["two-pointers"],
        [
          { on: "2026-12-22", alone: true, loggedAt: "2026-12-22T10:00:00Z" },
          { on: "2026-12-24", alone: false, loggedAt: "2026-12-26T11:00:00Z" },
        ],
      );
      await addProblem(
        OTHER_USER_ID,
        "Not yours",
        ["two-pointers", "heaps"],
        [{ on: "2026-12-26", alone: true, loggedAt: "2026-12-26T12:00:00Z" }],
      );

      // Sunday 18:31 UTC is already Monday 00:01 in India; one minute earlier is still Sunday.
      await addSession(SINGLE_USER_ID, "processes", "2026-12-20T18:31:00Z", 30 * 60);
      await addSession(SINGLE_USER_ID, "processes", "2026-12-20T18:29:00Z", 20 * 60);
      // 10 min 40 s rounds to 11, like the sessions page.
      await addSession(SINGLE_USER_ID, "memory", "2026-12-25T05:00:00Z", 640);
      // The first minute of the five weeks, and the minute before it.
      await addSession(SINGLE_USER_ID, "memory", "2026-11-22T18:30:00Z", 5 * 60);
      await addSession(SINGLE_USER_ID, "memory", "2026-11-22T18:29:00Z", 7 * 60);
      // A running timer.
      await addSession(SINGLE_USER_ID, "memory", "2026-12-26T19:00:00Z", null);
      await addSession(OTHER_USER_ID, "processes", "2026-12-26T09:00:00Z", 60 * 60);

      const response = await app.inject({ method: "GET", url: "/me/dashboard" });
      expect(response.statusCode).toBe(200);
      data = DashboardResponseSchema.parse(response.json());
    });

    it("DASH-2: counts core and total done topics per module, ignoring archived topics", () => {
      expect(data.modules.map(({ number, core, all }) => ({ number, core, all }))).toEqual([
        { number: 3, core: { done: 0, total: 0 }, all: { done: 0, total: 0 } },
        { number: 2, core: { done: 0, total: 4 }, all: { done: 0, total: 4 } },
        { number: 1, core: { done: 1, total: 2 }, all: { done: 2, total: 3 } },
      ]);
    });

    it("DASH-3: includes 0-count Module 2.2 patterns and solo-solve counts", () => {
      const rows = data.patterns.map((p) => [p.title, p.problemCount, p.solvedWithoutHelpCount]);
      expect(rows).toEqual([
        ["two-pointers", 2, 1],
        ["sliding-window", 1, 1],
        ["backtracking", 0, 0],
        ["heaps", 0, 0],
      ]);
    });

    it("counts a problem with two patterns once in the total", () => {
      expect(data.summary.totalProblems).toBe(2);
    });

    it("DASH-4: buckets finished sessions by Monday week in the user's timezone", () => {
      expect(data.weeklyStudy.map((week) => [week.weekStart, week.minutes])).toEqual([
        ["2026-11-23", 5],
        ["2026-11-30", 0],
        ["2026-12-07", 0],
        ["2026-12-14", 20],
        ["2026-12-21", 41],
      ]);
    });

    it("DASH-5: merges problems and sessions newest-first, each on its local day", () => {
      const rows = data.recentActivity.map((item) => [
        item.kind === "problem" ? item.title : item.topicTitle,
        item.occurredAt,
        item.localDate,
      ]);
      expect(rows).toEqual([
        ["Improved", "2026-12-26T10:00:00.000Z", "2026-12-26"],
        ["memory", "2026-12-25T05:00:00.000Z", "2026-12-25"],
        // Logged two days later, so it counts as noon in India on the day it was solved.
        ["Forgotten", "2026-12-24T06:30:00.000Z", "2026-12-24"],
        ["processes", "2026-12-20T18:31:00.000Z", "2026-12-21"],
        ["processes", "2026-12-20T18:29:00.000Z", "2026-12-20"],
        ["memory", "2026-11-22T18:30:00.000Z", "2026-11-23"],
        ["memory", "2026-11-22T18:29:00.000Z", "2026-11-22"],
      ]);
      expect(data.recentActivity[0]).toMatchObject({ kind: "problem", solvedWithoutHelp: true });
      expect(data.recentActivity[1]).toMatchObject({ kind: "session", minutes: 11 });
    });

    it("DASH-5: caps the list at the newest rows", async () => {
      const newest = await createDashboardRepository(db).getRecentActivity(SINGLE_USER_ID, 2);
      expect(newest.map((item) => item.localDate)).toEqual(["2026-12-26", "2026-12-25"]);
    });

    it("SU-3: never leaks another user's progress, problems, or study sessions", async () => {
      const repo = createDashboardRepository(db);
      const modulesOfOther = await repo.getModuleProgress(OTHER_USER_ID);
      expect(modulesOfOther.find((m) => m.number === 1)?.core).toEqual({ done: 2, total: 2 });
      expect(await repo.countProblems(OTHER_USER_ID)).toBe(1);
      expect(
        await repo.getWeeklyStudyMinutes(OTHER_USER_ID, new Date("2026-12-01T00:00:00Z"), "UTC"),
      ).toEqual([{ weekStart: "2026-12-21", minutes: 60 }]);
      const activity = await repo.getRecentActivity(OTHER_USER_ID, 10);
      expect(activity.map((item) => item.kind)).toEqual(["problem", "session"]);
      // The author's own numbers, with the other user's rows in the same tables, are checked above.
    });
  });
});
