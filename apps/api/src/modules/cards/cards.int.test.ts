// Flashcards CRUD end to end against real Postgres (spec: docs/specs/phase-2.md, CARD-1..CARD-5).
import type { CardArchiveResponse, CardItem, CardList } from "@skillforge/shared";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../../app.ts";
import { createDb, type Db } from "../../db/client.ts";
import { runMigrations } from "../../db/migrate.ts";
import { cards, cardStates, modules, sections, topics, users } from "../../db/schema.ts";
import { SINGLE_USER_ID } from "../users/single-user.ts";
import { createCardsRepository } from "./cards.repository.ts";
import { createCardsService } from "./cards.service.ts";

const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";
const NOW = new Date("2026-12-27T12:00:00.000Z");

function one<T>(rows: T[]): T {
  const [row] = rows;
  if (row === undefined) throw new Error("Expected a row, got none");
  return row;
}

describe("cards endpoints (real Postgres via Testcontainers)", () => {
  let container: StartedPostgreSqlContainer | undefined;
  let db: Db;
  let closePool: (() => Promise<void>) | undefined;
  let app: Awaited<ReturnType<typeof buildApp>> | undefined;
  let otherApp: Awaited<ReturnType<typeof buildApp>> | undefined;
  let topicId: string;
  let archivedTopicId: string;

  beforeAll(async () => {
    container = await new PostgreSqlContainer("pgvector/pgvector:pg18").start();
    await runMigrations(container.getConnectionUri());
    const created = createDb(container.getConnectionUri());
    db = created.db;
    closePool = () => created.pool.end();

    const service = createCardsService(createCardsRepository(db), () => NOW);
    app = await buildApp({
      checkDatabase: () => Promise.resolve(),
      currentUserId: SINGLE_USER_ID,
      cardsService: service,
    });
    otherApp = await buildApp({
      checkDatabase: () => Promise.resolve(),
      currentUserId: OTHER_USER_ID,
      cardsService: service,
    });
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    await otherApp?.close();
    await closePool?.();
    await container?.stop();
  });

  beforeEach(async () => {
    await db.delete(cardStates);
    await db.delete(cards);
    await db.delete(topics);
    await db.delete(sections);
    await db.delete(modules);
    await db.delete(users);

    await db.insert(users).values([
      { id: SINGLE_USER_ID, name: "Owner", timezone: "Asia/Kolkata" },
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
    topicId = one(
      await db
        .insert(topics)
        .values({
          moduleId: mod.id,
          sectionId: sec.id,
          slug: "two-pointers",
          title: "Two pointers",
          tier: "core",
          sortOrder: 0,
        })
        .returning(),
    ).id;
    archivedTopicId = one(
      await db
        .insert(topics)
        .values({
          moduleId: mod.id,
          sectionId: sec.id,
          slug: "old-topic",
          title: "Old topic",
          tier: "adv",
          sortOrder: 1,
          archivedAt: NOW,
        })
        .returning(),
    ).id;
  });

  it("creates, reads, edits without resetting schedule, filters due, and soft-archives", async () => {
    if (!app || !otherApp) throw new Error("Apps not initialized");

    const badTopicRes = await app.inject({
      method: "POST",
      url: "/cards",
      payload: { topicId: archivedTopicId, type: "concept", front: "Q", back: "A" },
    });
    expect(badTopicRes.statusCode).toBe(400);

    const createRes = await app.inject({
      method: "POST",
      url: "/cards",
      payload: {
        topicId,
        type: "concept",
        front: "Why two pointers?",
        back: "O(n) on sorted data.",
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = createRes.json<CardItem>();
    expect(created.state.dueAt).toBe(NOW.toISOString());

    // Push due date into the future to prove PATCH does not reset FSRS state.
    const futureDue = new Date("2027-01-10T00:00:00.000Z");
    await db
      .update(cardStates)
      .set({ dueAt: futureDue, reps: 3, stability: 4.5 })
      .where(eq(cardStates.cardId, created.id));

    const updateRes = await app.inject({
      method: "PATCH",
      url: `/cards/${created.id}`,
      payload: {
        topicId,
        type: "pattern",
        front: "When to use two pointers?",
        back: "Sorted array pair sums.",
      },
    });
    expect(updateRes.statusCode).toBe(200);
    const updated = updateRes.json<CardItem>();
    expect(updated.type).toBe("pattern");
    expect(updated.state.dueAt).toBe(futureDue.toISOString());
    expect(updated.state.reps).toBe(3);

    // Other user cannot read, edit, or archive owner's card.
    expect((await otherApp.inject({ method: "GET", url: `/cards/${created.id}` })).statusCode).toBe(
      404,
    );
    expect(
      (
        await otherApp.inject({
          method: "DELETE",
          url: `/cards/${created.id}`,
        })
      ).statusCode,
    ).toBe(404);

    // Due filter separates future cards from due cards.
    const dueRes = await app.inject({ method: "GET", url: "/cards?due=true" });
    expect(dueRes.statusCode).toBe(200);
    expect(dueRes.json<CardList>().items).toHaveLength(0);

    const notDueRes = await app.inject({ method: "GET", url: "/cards?due=false" });
    expect(notDueRes.json<CardList>().items).toHaveLength(1);

    // Archive hides the card by default while keeping it visible with includeArchived=true.
    const archiveRes = await app.inject({ method: "DELETE", url: `/cards/${created.id}` });
    expect(archiveRes.statusCode).toBe(200);
    expect(archiveRes.json<CardArchiveResponse>().archivedAt).toBe(NOW.toISOString());

    const activeList = await app.inject({ method: "GET", url: "/cards" });
    expect(activeList.json<CardList>().items).toHaveLength(0);

    const allList = await app.inject({ method: "GET", url: "/cards?includeArchived=true" });
    expect(allList.json<CardList>().items).toHaveLength(1);
  });
});
