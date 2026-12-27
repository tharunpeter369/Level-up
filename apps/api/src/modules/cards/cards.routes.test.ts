import type { CardItem } from "@skillforge/shared";
import { describe, expect, it } from "vitest";
import { buildApp } from "../../app.ts";
import { createCardsService, type CardsRepository } from "./cards.service.ts";

const NOW = new Date("2026-12-27T12:00:00.000Z");
const TOPIC_ID = "22222222-2222-4222-8222-222222222222";
const CARD_ID = "33333333-3333-4333-8333-333333333333";

function makeCard(): CardItem {
  return {
    id: CARD_ID,
    topicId: TOPIC_ID,
    topicTitle: "Two pointers",
    sectionNumber: "2.2",
    problemId: null,
    type: "concept",
    front: "Q",
    back: "A",
    source: "manual",
    archivedAt: null,
    createdAt: NOW.toISOString(),
    updatedAt: NOW.toISOString(),
    state: {
      dueAt: NOW.toISOString(),
      stability: null,
      difficulty: null,
      reps: 0,
      lapses: 0,
      state: 0,
      lastReviewAt: null,
    },
  };
}

function makeFakeRepo(): CardsRepository {
  return {
    topicExists: () => Promise.resolve(true),
    findById: (_userId, id) => Promise.resolve(id === CARD_ID ? makeCard() : undefined),
    list: () =>
      Promise.resolve([
        { item: makeCard(), position: { createdAt: NOW.toISOString(), id: CARD_ID } },
      ]),
    createWithState: (_userId, fields) => Promise.resolve({ ...makeCard(), ...fields }),
    update: (_userId, id, fields) => Promise.resolve({ ...makeCard(), id, ...fields }),
    archive: (_userId, id) => Promise.resolve({ id, archivedAt: NOW.toISOString() }),
  };
}

describe("cards routes validation (app.inject)", () => {
  it("validates POST /cards payload and rejects auto-only resolve type", async () => {
    const app = await buildApp({
      checkDatabase: () => Promise.resolve(),
      cardsService: createCardsService(makeFakeRepo(), () => NOW),
    });

    const badType = await app.inject({
      method: "POST",
      url: "/cards",
      payload: { topicId: TOPIC_ID, type: "resolve", front: "Q", back: "A" },
    });
    expect(badType.statusCode).toBe(400);

    const ok = await app.inject({
      method: "POST",
      url: "/cards",
      payload: { topicId: TOPIC_ID, type: "concept", front: "Front", back: "Back" },
    });
    expect(ok.statusCode).toBe(201);
    expect(ok.json<CardItem>().front).toBe("Front");

    await app.close();
  });

  it("returns 200 list and 400 on malformed id params", async () => {
    const app = await buildApp({
      checkDatabase: () => Promise.resolve(),
      cardsService: createCardsService(makeFakeRepo(), () => NOW),
    });

    expect((await app.inject({ method: "GET", url: "/cards" })).statusCode).toBe(200);
    expect((await app.inject({ method: "GET", url: "/cards/not-a-uuid" })).statusCode).toBe(400);

    await app.close();
  });
});
