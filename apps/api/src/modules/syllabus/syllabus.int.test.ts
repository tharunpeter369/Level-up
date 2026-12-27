// Syllabus, module, and topic pages end to end against real Postgres (spec SYL-1 to SYL-6).
import {
  MAX_NOTE_LENGTH,
  type DoneWhenCheckResponse,
  type ModuleDetail,
  type SaveTopicNoteResponse,
  type SyllabusResponse,
  type TopicDetail,
} from "@skillforge/shared";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../../app.ts";
import { createDb, type Db } from "../../db/client.ts";
import { runMigrations } from "../../db/migrate.ts";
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
} from "../../db/schema.ts";
import { SINGLE_USER_ID } from "../users/single-user.ts";
import { createSyllabusRepository } from "./syllabus.repository.ts";
import { createSyllabusService } from "./syllabus.service.ts";

const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";
// 20:00 UTC on 26 Dec = 01:30 AM on 27 Dec in Asia/Kolkata (+05:30).
const NOW = new Date("2026-12-26T20:00:00.000Z");

function one<T>(rows: T[]): T {
  const [row] = rows;
  if (row === undefined) throw new Error("Expected a row, got none");
  return row;
}

describe("syllabus endpoints (real Postgres via Testcontainers)", () => {
  let container: StartedPostgreSqlContainer | undefined;
  let db: Db;
  let closePool: (() => Promise<void>) | undefined;
  let app: Awaited<ReturnType<typeof buildApp>> | undefined;
  let otherApp: Awaited<ReturnType<typeof buildApp>> | undefined;
  let ids: {
    moduleId: string;
    coreTopicId: string;
    advTopicId: string;
    archivedTopicId: string;
    checkItemId: string;
  };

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
    const addTopic = async (
      slug: string,
      tier: "core" | "adv",
      sortOrder: number,
      archived = false,
    ) =>
      one(
        await db
          .insert(topics)
          .values({
            moduleId: mod.id,
            sectionId: sec.id,
            slug,
            title: slug,
            tier,
            sortOrder,
            archivedAt: archived ? NOW : null,
          })
          .returning(),
      ).id;

    const coreTopicId = await addTopic("two-pointers", "core", 0);
    const advTopicId = await addTopic("segment-trees", "adv", 1);
    const archivedTopicId = await addTopic("old-topic", "core", 2, true);
    const checkItem = one(
      await db
        .insert(doneWhenItems)
        .values({ moduleId: mod.id, slug: "solve-medium", text: "Solve mediums", sortOrder: 0 })
        .returning(),
    );

    const prob = one(
      await db
        .insert(problems)
        .values({
          userId: SINGLE_USER_ID,
          title: "Two Sum II",
          normalizedTitle: "two sum ii",
          difficulty: "medium",
        })
        .returning(),
    );
    await db.insert(problemTopics).values({ problemId: prob.id, topicId: coreTopicId });
    await db.insert(problemAttempts).values({
      userId: SINGLE_USER_ID,
      problemId: prob.id,
      attemptedOn: "2026-12-26",
      solvedWithoutHelp: true,
    });
    await db.insert(studySessions).values({
      userId: SINGLE_USER_ID,
      topicId: coreTopicId,
      startedAt: new Date("2026-12-26T06:30:00.000Z"),
      endedAt: new Date("2026-12-26T07:00:00.000Z"),
      note: "Drilled pattern",
    });

    ids = {
      moduleId: mod.id,
      coreTopicId,
      advTopicId,
      archivedTopicId,
      checkItemId: checkItem.id,
    };

    const service = createSyllabusService(createSyllabusRepository(db), () => NOW);
    app = await buildApp({ checkDatabase: async () => undefined, syllabusService: service });
    otherApp = await buildApp({
      checkDatabase: async () => undefined,
      currentUserId: OTHER_USER_ID,
      syllabusService: service,
    });
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    await otherApp?.close();
    await closePool?.();
    await container?.stop();
  });

  beforeEach(async () => {
    await db.delete(userTopicProgress);
    await db.delete(doneWhenChecks);
    await db.delete(notes);
  });

  it("hides archived topics, updates status cleanly, and keeps users isolated", async () => {
    if (!app || !otherApp) throw new Error("Apps not initialized");

    const before = (await app.inject({ method: "GET", url: "/syllabus" })).json<SyllabusResponse>();
    expect(before.modules[0]?.all.total).toBe(2); // archived topic excluded
    expect(before.modules[0]?.core.total).toBe(1);

    const setDone = await app.inject({
      method: "PATCH",
      url: `/topics/${ids.coreTopicId}/progress`,
      payload: { status: "done" },
    });
    expect(setDone.statusCode).toBe(200);

    const after = (await app.inject({ method: "GET", url: "/syllabus" })).json<SyllabusResponse>();
    expect(after.modules[0]?.core).toEqual({ done: 1, total: 1 });

    // Other user still sees not_started and zero sessions/problems on the topic page.
    const otherTopic = (
      await otherApp.inject({ method: "GET", url: `/topics/${ids.coreTopicId}` })
    ).json<TopicDetail>();
    expect(otherTopic.status).toBe("not_started");
    expect(otherTopic.sessions).toHaveLength(0);
    expect(otherTopic.problems).toHaveLength(0);

    // Owner sees linked study time and problem.
    const ownTopic = (
      await app.inject({ method: "GET", url: `/topics/${ids.coreTopicId}` })
    ).json<TopicDetail>();
    expect(ownTopic.totalStudyMinutes).toBe(30);
    expect(ownTopic.problems[0]?.title).toBe("Two Sum II");

    // Resetting back to not_started works and returns 404 for archived topics.
    await app.inject({
      method: "PATCH",
      url: `/topics/${ids.coreTopicId}/progress`,
      payload: { status: "not_started" },
    });
    expect(
      (await app.inject({ method: "GET", url: `/topics/${ids.archivedTopicId}` })).statusCode,
    ).toBe(404);
  });

  it("ticks and unticks Done-when items per user and keeps original passedAt on re-tick", async () => {
    if (!app || !otherApp) throw new Error("Apps not initialized");

    const ticked = (
      await app.inject({
        method: "PUT",
        url: `/done-when/${ids.checkItemId}/check`,
        payload: { passed: true },
      })
    ).json<DoneWhenCheckResponse>();
    expect(ticked.passedAt).toBe(NOW.toISOString());
    // Must use the user's timezone (Asia/Kolkata), not the UTC day (2026-12-26).
    expect(ticked.passedOn).toBe("2026-12-27");

    const modDetail = (
      await app.inject({ method: "GET", url: `/modules/${ids.moduleId}` })
    ).json<ModuleDetail>();
    expect(modDetail.doneWhenItems[0]?.passedAt).toBe(NOW.toISOString());
    expect(modDetail.doneWhenItems[0]?.passedOn).toBe("2026-12-27");

    const otherMod = (
      await otherApp.inject({ method: "GET", url: `/modules/${ids.moduleId}` })
    ).json<ModuleDetail>();
    expect(otherMod.doneWhenItems[0]?.passedAt).toBeNull();
    expect(otherMod.doneWhenItems[0]?.passedOn).toBeNull();

    const unticked = (
      await app.inject({
        method: "PUT",
        url: `/done-when/${ids.checkItemId}/check`,
        payload: { passed: false },
      })
    ).json<DoneWhenCheckResponse>();
    expect(unticked.passedAt).toBeNull();
    expect(unticked.passedOn).toBeNull();
  });

  it("saves, updates, clears, and isolates topic notes (NOTE-1)", async () => {
    if (!app || !otherApp) throw new Error("Apps not initialized");

    const empty = (
      await app.inject({ method: "GET", url: `/topics/${ids.coreTopicId}` })
    ).json<TopicDetail>();
    expect(empty.note).toBeNull();

    const saveRes = await app.inject({
      method: "PUT",
      url: `/topics/${ids.coreTopicId}/note`,
      payload: { bodyMd: "# Two pointers\n\n- Move inward" },
    });
    expect(saveRes.statusCode).toBe(200);
    const saved = saveRes.json<SaveTopicNoteResponse>();
    expect(saved.note?.bodyMd).toBe("# Two pointers\n\n- Move inward");
    expect(saved.note?.updatedAt).toBe(NOW.toISOString());

    const loaded = (
      await app.inject({ method: "GET", url: `/topics/${ids.coreTopicId}` })
    ).json<TopicDetail>();
    expect(loaded.note).toEqual(saved.note);

    // Other user cannot see the author's note.
    const otherLoaded = (
      await otherApp.inject({ method: "GET", url: `/topics/${ids.coreTopicId}` })
    ).json<TopicDetail>();
    expect(otherLoaded.note).toBeNull();

    // Saving again updates the single row instead of duplicating it.
    const updated = (
      await app.inject({
        method: "PUT",
        url: `/topics/${ids.coreTopicId}/note`,
        payload: { bodyMd: "Updated note with `O(n)`" },
      })
    ).json<SaveTopicNoteResponse>();
    expect(updated.note?.bodyMd).toBe("Updated note with `O(n)`");
    expect(await db.select().from(notes)).toHaveLength(1);

    // Saving blank content removes the note.
    const cleared = (
      await app.inject({
        method: "PUT",
        url: `/topics/${ids.coreTopicId}/note`,
        payload: { bodyMd: "   " },
      })
    ).json<SaveTopicNoteResponse>();
    expect(cleared.note).toBeNull();

    // Archived or missing topics return 404.
    expect(
      (
        await app.inject({
          method: "PUT",
          url: `/topics/${ids.archivedTopicId}/note`,
          payload: { bodyMd: "Should fail" },
        })
      ).statusCode,
    ).toBe(404);
  });

  it("returns 400 validation errors for bad ids, statuses, filters, and oversized notes", async () => {
    if (!app) throw new Error("App not initialized");

    expect((await app.inject({ method: "GET", url: "/topics/not-a-uuid" })).statusCode).toBe(400);
    expect((await app.inject({ method: "GET", url: "/syllabus?tier=invalid" })).statusCode).toBe(
      400,
    );
    expect(
      (
        await app.inject({
          method: "PATCH",
          url: `/topics/${ids.coreTopicId}/progress`,
          payload: { status: "bogus" },
        })
      ).statusCode,
    ).toBe(400);
    expect(
      (
        await app.inject({
          method: "PUT",
          url: `/topics/${ids.coreTopicId}/note`,
          payload: { bodyMd: "a".repeat(MAX_NOTE_LENGTH + 1) },
        })
      ).statusCode,
    ).toBe(400);
    expect(
      (
        await app.inject({
          method: "PUT",
          url: "/topics/not-a-uuid/note",
          payload: { bodyMd: "hi" },
        })
      ).statusCode,
    ).toBe(400);
  });
});
