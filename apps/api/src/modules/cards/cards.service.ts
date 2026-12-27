// Flashcards CRUD rules (spec: docs/specs/phase-2.md, CARD-1 to CARD-5).
// Pure service layer: no Fastify or Drizzle imports.
import {
  DaySchema,
  type CardArchiveResponse,
  type CardFields,
  type CardItem,
  type CardList,
  type CardListQuery,
} from "@skillforge/shared";
import { z } from "zod";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors.ts";

export const CARDS_PER_PAGE = 50;

export interface CardListPosition {
  createdAt: string;
  id: string;
}

export interface CardListFilters {
  topicId?: string;
  type?: CardListQuery["type"];
  due?: boolean;
  includeArchived: boolean;
  now: Date;
  after: CardListPosition | null;
  limit: number;
}

export interface CardsRepository {
  topicExists(topicId: string): Promise<boolean>;
  findById(userId: string, id: string): Promise<CardItem | undefined>;
  list(
    userId: string,
    filters: CardListFilters,
  ): Promise<{ item: CardItem; position: CardListPosition }[]>;
  /** Inserts card and its initial `card_states` row in a single transaction (CARD-3). */
  createWithState(userId: string, fields: CardFields, now: Date): Promise<CardItem>;
  /** Updates card fields without resetting its FSRS schedule (CARD-4). */
  update(userId: string, id: string, fields: CardFields, now: Date): Promise<CardItem | undefined>;
  /** Soft-archives a card so `review_logs` history is preserved (CARD-4). */
  archive(userId: string, id: string, now: Date): Promise<CardArchiveResponse | undefined>;
}

const CardPositionSchema = z.object({
  createdAt: z.iso.datetime().refine((time) => DaySchema.safeParse(time.slice(0, 10)).success),
  id: z.uuid(),
});

function encodeCursor(position: CardListPosition): string {
  return Buffer.from(JSON.stringify(position)).toString("base64url");
}

function decodeCursor(cursor: string): CardListPosition {
  try {
    return CardPositionSchema.parse(JSON.parse(Buffer.from(cursor, "base64url").toString()));
  } catch {
    throw new ValidationError("This page link is no longer valid");
  }
}

export function createCardsService(repository: CardsRepository, now: () => Date) {
  async function requireTopic(topicId: string): Promise<void> {
    if (!(await repository.topicExists(topicId))) {
      const message = "Choose an active topic";
      throw new ValidationError(message, [{ field: "body.topicId", message }]);
    }
  }

  return {
    async list(userId: string, query: CardListQuery): Promise<CardList> {
      const rows = await repository.list(userId, {
        topicId: query.topicId,
        type: query.type,
        due: query.due === undefined ? undefined : query.due === "true",
        includeArchived: query.includeArchived === "true",
        now: now(),
        after: query.cursor === undefined ? null : decodeCursor(query.cursor),
        limit: CARDS_PER_PAGE + 1,
      });
      const page = rows.slice(0, CARDS_PER_PAGE);
      const last = page.at(-1);
      return {
        items: page.map((row) => row.item),
        nextCursor: rows.length > page.length && last ? encodeCursor(last.position) : null,
      };
    },

    async get(userId: string, id: string): Promise<CardItem> {
      const card = await repository.findById(userId, id);
      if (!card) throw new NotFoundError("Card not found");
      return card;
    },

    async create(userId: string, fields: CardFields): Promise<CardItem> {
      await requireTopic(fields.topicId);
      return repository.createWithState(userId, fields, now());
    },

    async update(userId: string, id: string, fields: CardFields): Promise<CardItem> {
      const existing = await repository.findById(userId, id);
      if (!existing) throw new NotFoundError("Card not found");
      if (existing.archivedAt !== null) {
        throw new ConflictError("Archived cards can't be edited");
      }
      if (existing.type === "resolve") {
        throw new ValidationError("Resolve cards are managed automatically from the problem log");
      }
      await requireTopic(fields.topicId);
      const updated = await repository.update(userId, id, fields, now());
      if (!updated) throw new NotFoundError("Card not found");
      return updated;
    },

    async archive(userId: string, id: string): Promise<CardArchiveResponse> {
      const existing = await repository.findById(userId, id);
      if (!existing) throw new NotFoundError("Card not found");
      if (existing.archivedAt !== null) {
        return { id: existing.id, archivedAt: existing.archivedAt };
      }
      const archived = await repository.archive(userId, id, now());
      if (!archived) throw new NotFoundError("Card not found");
      return archived;
    },
  };
}

export type CardsService = ReturnType<typeof createCardsService>;
