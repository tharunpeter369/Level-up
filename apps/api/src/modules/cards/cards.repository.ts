// All SQL for flashcards CRUD (spec: docs/specs/phase-2.md, CARD-1 to CARD-5).
// Every user query filters by userId (SU-3).
import type { CardItem } from "@skillforge/shared";
import { and, desc, eq, gt, isNull, lt, lte, or, type SQL } from "drizzle-orm";
import type { Db } from "../../db/client.ts";
import { cards, cardStates, sections, topics } from "../../db/schema.ts";
import type { CardsRepository } from "./cards.service.ts";

interface CardRow {
  id: string;
  topicId: string;
  topicTitle: string;
  sectionNumber: string;
  problemId: string | null;
  type: CardItem["type"];
  front: string;
  back: string;
  source: CardItem["source"];
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  dueAt: Date;
  stability: number | null;
  difficulty: number | null;
  reps: number;
  lapses: number;
  state: number;
  lastReviewAt: Date | null;
}

function toCardItem(row: CardRow): CardItem {
  return {
    id: row.id,
    topicId: row.topicId,
    topicTitle: row.topicTitle,
    sectionNumber: row.sectionNumber,
    problemId: row.problemId,
    type: row.type,
    front: row.front,
    back: row.back,
    source: row.source,
    archivedAt: row.archivedAt ? row.archivedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    state: {
      dueAt: row.dueAt.toISOString(),
      stability: row.stability,
      difficulty: row.difficulty,
      reps: row.reps,
      lapses: row.lapses,
      state: row.state,
      lastReviewAt: row.lastReviewAt ? row.lastReviewAt.toISOString() : null,
    },
  };
}

export function createCardsRepository(db: Db): CardsRepository {
  async function selectCard(userId: string, id: string): Promise<CardRow | undefined> {
    const [row] = await db
      .select({
        id: cards.id,
        topicId: cards.topicId,
        topicTitle: topics.title,
        sectionNumber: sections.number,
        problemId: cards.problemId,
        type: cards.type,
        front: cards.front,
        back: cards.back,
        source: cards.source,
        archivedAt: cards.archivedAt,
        createdAt: cards.createdAt,
        updatedAt: cards.updatedAt,
        dueAt: cardStates.dueAt,
        stability: cardStates.stability,
        difficulty: cardStates.difficulty,
        reps: cardStates.reps,
        lapses: cardStates.lapses,
        state: cardStates.state,
        lastReviewAt: cardStates.lastReviewAt,
      })
      .from(cards)
      .innerJoin(cardStates, eq(cardStates.cardId, cards.id))
      .innerJoin(topics, eq(topics.id, cards.topicId))
      .innerJoin(sections, eq(sections.id, topics.sectionId))
      .where(and(eq(cards.userId, userId), eq(cards.id, id)));
    return row;
  }

  return {
    async topicExists(topicId) {
      const [row] = await db
        .select({ id: topics.id })
        .from(topics)
        .where(and(eq(topics.id, topicId), isNull(topics.archivedAt)));
      return row !== undefined;
    },

    async findById(userId, id) {
      const row = await selectCard(userId, id);
      return row ? toCardItem(row) : undefined;
    },

    async list(userId, filters) {
      const conditions: (SQL | undefined)[] = [eq(cards.userId, userId)];
      if (!filters.includeArchived) conditions.push(isNull(cards.archivedAt));
      if (filters.topicId !== undefined) conditions.push(eq(cards.topicId, filters.topicId));
      if (filters.type !== undefined) conditions.push(eq(cards.type, filters.type));
      if (filters.due === true) conditions.push(lte(cardStates.dueAt, filters.now));
      if (filters.due === false) conditions.push(gt(cardStates.dueAt, filters.now));
      if (filters.after) {
        const afterDate = new Date(filters.after.createdAt);
        conditions.push(
          or(
            lt(cards.createdAt, afterDate),
            and(eq(cards.createdAt, afterDate), lt(cards.id, filters.after.id)),
          ),
        );
      }

      const rows = await db
        .select({
          id: cards.id,
          topicId: cards.topicId,
          topicTitle: topics.title,
          sectionNumber: sections.number,
          problemId: cards.problemId,
          type: cards.type,
          front: cards.front,
          back: cards.back,
          source: cards.source,
          archivedAt: cards.archivedAt,
          createdAt: cards.createdAt,
          updatedAt: cards.updatedAt,
          dueAt: cardStates.dueAt,
          stability: cardStates.stability,
          difficulty: cardStates.difficulty,
          reps: cardStates.reps,
          lapses: cardStates.lapses,
          state: cardStates.state,
          lastReviewAt: cardStates.lastReviewAt,
        })
        .from(cards)
        .innerJoin(cardStates, eq(cardStates.cardId, cards.id))
        .innerJoin(topics, eq(topics.id, cards.topicId))
        .innerJoin(sections, eq(sections.id, topics.sectionId))
        .where(and(...conditions))
        .orderBy(desc(cards.createdAt), desc(cards.id))
        .limit(filters.limit);

      return rows.map((row) => ({
        item: toCardItem(row),
        position: { createdAt: row.createdAt.toISOString(), id: row.id },
      }));
    },

    async createWithState(userId, fields, now) {
      const cardId = await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(cards)
          .values({
            userId,
            topicId: fields.topicId,
            type: fields.type,
            front: fields.front,
            back: fields.back,
            source: "manual",
            createdAt: now,
            updatedAt: now,
          })
          .returning({ id: cards.id });
        if (!created) throw new Error("Card was not saved");

        await tx.insert(cardStates).values({
          cardId: created.id,
          userId,
          dueAt: now,
          reps: 0,
          lapses: 0,
          state: 0,
          updatedAt: now,
        });

        return created.id;
      });

      const row = await selectCard(userId, cardId);
      if (!row) throw new Error("Saved card could not be loaded");
      return toCardItem(row);
    },

    async update(userId, id, fields, now) {
      const [updated] = await db
        .update(cards)
        .set({
          topicId: fields.topicId,
          type: fields.type,
          front: fields.front,
          back: fields.back,
          updatedAt: now,
        })
        .where(and(eq(cards.userId, userId), eq(cards.id, id), isNull(cards.archivedAt)))
        .returning({ id: cards.id });
      if (!updated) return undefined;
      const row = await selectCard(userId, updated.id);
      return row ? toCardItem(row) : undefined;
    },

    async archive(userId, id, now) {
      const [archived] = await db
        .update(cards)
        .set({ archivedAt: now, updatedAt: now })
        .where(and(eq(cards.userId, userId), eq(cards.id, id), isNull(cards.archivedAt)))
        .returning({ id: cards.id, archivedAt: cards.archivedAt });
      if (!archived?.archivedAt) return undefined;
      return { id: archived.id, archivedAt: archived.archivedAt.toISOString() };
    },
  };
}
