// Study sessions end to end: HTTP request → service → real Postgres (spec STUDY-1 to STUDY-6).
import type {
  CurrentStudySession,
  StartStudySessionResponse,
  StopStudySessionResponse,
  StudySessionItem,
  StudySessionList,
} from "@skillforge/shared";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../../app.ts";
import { createDb, type Db } from "../../db/client.ts";
import { runMigrations } from "../../db/migrate.ts";
import { modules, sections, studySessions, topics, users } from "../../db/schema.ts";
import { SINGLE_USER_ID } from "../users/single-user.ts";
import { createStudySessionsRepository } from "./study-sessions.repository.ts";
import { createStudySessionsService } from "./study-sessions.service.ts";

const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";

function one<T>(rows: T[]): T {
  const [row] = rows;
  if (row === undefined) throw new Error("Expected a row, got none");
  return row;
}

describe("study sessions (real Postgres via Testcontainers)", () => {
  let container: StartedPostgreSqlContainer | undefined;
  let db: Db;
  let closePool: (() => Promise<void>) | undefined;
  let clock = new Date("2026-12-26T10:00:00.000Z");
  let app: Awaited<ReturnType<typeof buildApp>> | undefined;
  let otherApp: Awaited<ReturnType<typeof buildApp>> | undefined;
  let topicIds: { pointers: string; window: string; archived: string };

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
    const mod = one(
      await db.insert(modules).values({ number: 2, title: "DSA", sortOrder: 0 }).returning(),
    );
    const sec = one(
      await db
        .insert(sections)
        .values({ moduleId: mod.id, number: "2.2", title: "Patterns", sortOrder: 0 })
        .returning(),
    );
    const addTopic = async (slug: string, sortOrder: number, archived = false) =>
      one(
        await db
          .insert(topics)
          .values({
            moduleId: mod.id,
            sectionId: sec.id,
            slug,
            title: slug,
            tier: "core",
            sortOrder,
            archivedAt: archived ? clock : null,
          })
          .returning(),
      ).id;
    topicIds = {
      pointers: await addTopic("two-pointers", 1),
      window: await addTopic("sliding-window", 2),
      archived: await addTopic("archived-topic", 3, true),
    };

    const service = createStudySessionsService(createStudySessionsRepository(db), () => clock);
    app = await buildApp({ checkDatabase: async () => undefined, studySessionsService: service });
    otherApp = await buildApp({
      checkDatabase: async () => undefined,
      currentUserId: OTHER_USER_ID,
      studySessionsService: service,
    });
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    await otherApp?.close();
    await closePool?.();
    await container?.stop();
  });

  beforeEach(async () => {
    clock = new Date("2026-12-26T10:00:00.000Z");
    await db.delete(studySessions);
  });

  it("starts, reads, switches, and stops a live timer", async () => {
    if (!app) throw new Error("App not initialized");
    const start1 = await app.inject({
      method: "POST",
      url: "/study-sessions/start",
      payload: { topicId: topicIds.pointers },
    });
    expect(start1.statusCode).toBe(201);
    expect(start1.json<StartStudySessionResponse>().previousOutcome).toBe("none");

    const current = await app.inject({ method: "GET", url: "/study-sessions/current" });
    expect(current.json<CurrentStudySession>().session?.topicId).toBe(topicIds.pointers);

    // Starting a second timer without stopCurrent returns 409.
    const conflict = await app.inject({
      method: "POST",
      url: "/study-sessions/start",
      payload: { topicId: topicIds.window },
    });
    expect(conflict.statusCode).toBe(409);

    // Advance 25 minutes and switch with stopCurrent: true.
    clock = new Date("2026-12-26T10:25:00.000Z");
    const switched = await app.inject({
      method: "POST",
      url: "/study-sessions/start",
      payload: { topicId: topicIds.window, stopCurrent: true },
    });
    expect(switched.statusCode).toBe(201);
    expect(switched.json<StartStudySessionResponse>().previousOutcome).toBe("saved");

    // Stop the second timer after 30 seconds → discarded.
    clock = new Date("2026-12-26T10:25:30.000Z");
    const discarded = await app.inject({
      method: "POST",
      url: "/study-sessions/stop",
      payload: {},
    });
    expect(discarded.statusCode).toBe(200);
    expect(discarded.json<StopStudySessionResponse>()).toEqual({
      outcome: "discarded",
      session: null,
    });

    const list = await app.inject({ method: "GET", url: "/study-sessions" });
    expect(list.json<StudySessionList>().weeks[0]?.totalMinutes).toBe(25);
  });

  it("creates, updates, filters, and deletes manual entries and keeps users isolated", async () => {
    if (!app || !otherApp) throw new Error("Apps not initialized");
    const created = await app.inject({
      method: "POST",
      url: "/study-sessions",
      payload: {
        topicId: topicIds.pointers,
        date: "2026-12-26",
        startTime: null,
        minutes: 45,
        note: "Focused practice",
      },
    });
    expect(created.statusCode).toBe(201);
    const item = created.json<StudySessionItem>();
    expect(item.localStartTime).toBe("12:00");

    // Archived topic is rejected with 400.
    const badTopic = await app.inject({
      method: "POST",
      url: "/study-sessions",
      payload: {
        topicId: topicIds.archived,
        date: "2026-12-26",
        startTime: "10:00",
        minutes: 30,
        note: null,
      },
    });
    expect(badTopic.statusCode).toBe(400);

    // Another user cannot see, edit, or delete it.
    const otherList = await otherApp.inject({ method: "GET", url: "/study-sessions" });
    expect(otherList.json<StudySessionList>().weeks).toHaveLength(0);
    const otherPatch = await otherApp.inject({
      method: "PATCH",
      url: `/study-sessions/${item.id}`,
      payload: {
        topicId: topicIds.window,
        date: "2026-12-26",
        startTime: "14:00",
        minutes: 60,
        note: null,
      },
    });
    expect(otherPatch.statusCode).toBe(404);
    const otherDelete = await otherApp.inject({
      method: "DELETE",
      url: `/study-sessions/${item.id}`,
    });
    expect(otherDelete.statusCode).toBe(404);

    // Owner updates and deletes cleanly.
    const updated = await app.inject({
      method: "PATCH",
      url: `/study-sessions/${item.id}`,
      payload: {
        topicId: topicIds.window,
        date: "2026-12-25",
        startTime: "09:15",
        minutes: 60,
        note: "Updated",
      },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.json<StudySessionItem>().topicId).toBe(topicIds.window);

    const removed = await app.inject({
      method: "DELETE",
      url: `/study-sessions/${item.id}`,
    });
    expect(removed.statusCode).toBe(204);
  });

  it("handles a timer running over 600 minutes via inline duration correction", async () => {
    if (!app) throw new Error("App not initialized");
    await app.inject({
      method: "POST",
      url: "/study-sessions/start",
      payload: { topicId: topicIds.pointers },
    });
    clock = new Date("2026-12-26T22:30:00.000Z"); // 750 min

    const blocked = await app.inject({
      method: "POST",
      url: "/study-sessions/stop",
      payload: {},
    });
    expect(blocked.statusCode).toBe(400);

    const fixed = await app.inject({
      method: "POST",
      url: "/study-sessions/stop",
      payload: { minutes: 120 },
    });
    expect(fixed.statusCode).toBe(200);
    expect(fixed.json<StopStudySessionResponse>().session?.minutes).toBe(120);
  });
});
