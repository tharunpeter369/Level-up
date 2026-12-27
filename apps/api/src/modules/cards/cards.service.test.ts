import type { CardFields, CardItem } from "@skillforge/shared";
import { describe, expect, it } from "vitest";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors.ts";
import { CARDS_PER_PAGE, createCardsService, type CardsRepository } from "./cards.service.ts";

const NOW = new Date("2026-12-27T12:00:00.000Z");
const USER_ID = "11111111-1111-4111-8111-111111111111";
const TOPIC_ID = "22222222-2222-4222-8222-222222222222";

function makeCard(overrides: Partial<CardItem> = {}): CardItem {
  return {
    id: "33333333-3333-4333-8333-333333333333",
    topicId: TOPIC_ID,
    topicTitle: "Two pointers",
    sectionNumber: "2.2",
    problemId: null,
    type: "concept",
    front: "When do inward two pointers work?",
    back: "On sorted arrays when moving one side rules out impossible pairs.",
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
    ...overrides,
  };
}

function makeRepo(overrides: Partial<CardsRepository> = {}): CardsRepository {
  return {
    topicExists: () => Promise.resolve(true),
    findById: () => Promise.resolve(undefined),
    list: () => Promise.resolve([]),
    createWithState: (_userId, fields, at) =>
      Promise.resolve(
        makeCard({
          ...fields,
          createdAt: at.toISOString(),
          updatedAt: at.toISOString(),
          state: { ...makeCard().state, dueAt: at.toISOString() },
        }),
      ),
    update: (_userId, id, fields, at) =>
      Promise.resolve(makeCard({ id, ...fields, updatedAt: at.toISOString() })),
    archive: (_userId, id, at) => Promise.resolve({ id, archivedAt: at.toISOString() }),
    ...overrides,
  };
}

const VALID_INPUT: CardFields = {
  topicId: TOPIC_ID,
  type: "concept",
  front: "What is a B-tree?",
  back: "Balanced multi-way search tree used for database indexes.",
};

describe("createCardsService", () => {
  it("creates a card with an initial state due now (CARD-3)", async () => {
    const service = createCardsService(makeRepo(), () => NOW);
    const created = await service.create(USER_ID, VALID_INPUT);
    expect(created.front).toBe(VALID_INPUT.front);
    expect(created.state.dueAt).toBe(NOW.toISOString());
    expect(created.state.reps).toBe(0);
  });

  it("rejects creating a card for an unknown or archived topic", async () => {
    const service = createCardsService(
      makeRepo({ topicExists: () => Promise.resolve(false) }),
      () => NOW,
    );
    await expect(service.create(USER_ID, VALID_INPUT)).rejects.toBeInstanceOf(ValidationError);
  });

  it("rejects editing archived cards and auto-generated resolve cards (CARD-4)", async () => {
    const archivedRepo = makeRepo({
      findById: () => Promise.resolve(makeCard({ archivedAt: NOW.toISOString() })),
    });
    await expect(
      createCardsService(archivedRepo, () => NOW).update(USER_ID, makeCard().id, VALID_INPUT),
    ).rejects.toBeInstanceOf(ConflictError);

    const resolveRepo = makeRepo({
      findById: () => Promise.resolve(makeCard({ type: "resolve" })),
    });
    await expect(
      createCardsService(resolveRepo, () => NOW).update(USER_ID, makeCard().id, VALID_INPUT),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("returns 404 when getting or archiving a missing card", async () => {
    const service = createCardsService(makeRepo(), () => NOW);
    await expect(service.get(USER_ID, makeCard().id)).rejects.toBeInstanceOf(NotFoundError);
    await expect(service.archive(USER_ID, makeCard().id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("returns existing archivedAt idempotently when archiving an already-archived card", async () => {
    const archivedAt = "2026-12-20T00:00:00.000Z";
    const service = createCardsService(
      makeRepo({ findById: () => Promise.resolve(makeCard({ archivedAt })) }),
      () => NOW,
    );
    await expect(service.archive(USER_ID, makeCard().id)).resolves.toEqual({
      id: makeCard().id,
      archivedAt,
    });
  });

  it("paginates cards with an opaque cursor and rejects invalid cursors", async () => {
    const rows = Array.from({ length: CARDS_PER_PAGE + 1 }, (_, i) => {
      const id = `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
      return {
        item: makeCard({ id }),
        position: { createdAt: NOW.toISOString(), id },
      };
    });
    const service = createCardsService(makeRepo({ list: () => Promise.resolve(rows) }), () => NOW);
    const page = await service.list(USER_ID, {});
    expect(page.items).toHaveLength(CARDS_PER_PAGE);
    expect(page.nextCursor).toBeTruthy();

    await expect(service.list(USER_ID, { cursor: "not-a-valid-cursor" })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });
});
