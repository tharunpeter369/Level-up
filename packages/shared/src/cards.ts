// Contracts for flashcards CRUD (spec: docs/specs/phase-2.md, CARD-1 to CARD-5).
import { z } from "zod";

export const CardTypeSchema = z.enum(
  ["concept", "pattern", "complexity", "output", "cloze", "resolve"],
  { error: "Choose a card type" },
);
export type CardType = z.infer<typeof CardTypeSchema>;

/** Manual card creation supports every type except auto-generated `resolve` cards. */
export const ManualCardTypeSchema = z.enum(
  ["concept", "pattern", "complexity", "output", "cloze"],
  { error: "Choose a card type" },
);
export type ManualCardType = z.infer<typeof ManualCardTypeSchema>;

export const CardSourceSchema = z.enum(["manual", "ai"]);
export type CardSource = z.infer<typeof CardSourceSchema>;

export const MAX_CARD_FRONT_LENGTH = 2_000;
export const MAX_CARD_BACK_LENGTH = 5_000;

export const CardFieldsSchema = z.object({
  topicId: z.uuid({ error: "Choose a topic" }),
  type: ManualCardTypeSchema,
  front: z
    .string()
    .trim()
    .min(1, { error: "Enter the card front" })
    .max(MAX_CARD_FRONT_LENGTH, {
      error: `Card front must be at most ${String(MAX_CARD_FRONT_LENGTH)} characters`,
    }),
  back: z
    .string()
    .trim()
    .min(1, { error: "Enter the card back" })
    .max(MAX_CARD_BACK_LENGTH, {
      error: `Card back must be at most ${String(MAX_CARD_BACK_LENGTH)} characters`,
    }),
});
export type CardFields = z.infer<typeof CardFieldsSchema>;

export const CardListQuerySchema = z.object({
  topicId: z.uuid().optional(),
  type: CardTypeSchema.optional(),
  due: z.enum(["true", "false"]).optional(),
  includeArchived: z.enum(["true", "false"]).optional(),
  cursor: z.string().min(1).optional(),
});
export type CardListQuery = z.infer<typeof CardListQuerySchema>;

export const CardStateSummarySchema = z.object({
  dueAt: z.iso.datetime(),
  stability: z.number().nullable(),
  difficulty: z.number().nullable(),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  state: z.number().int().nonnegative(),
  lastReviewAt: z.iso.datetime().nullable(),
});
export type CardStateSummary = z.infer<typeof CardStateSummarySchema>;

export const CardItemSchema = z.object({
  id: z.uuid(),
  topicId: z.uuid(),
  topicTitle: z.string(),
  sectionNumber: z.string(),
  problemId: z.uuid().nullable(),
  type: CardTypeSchema,
  front: z.string(),
  back: z.string(),
  source: CardSourceSchema,
  archivedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  state: CardStateSummarySchema,
});
export type CardItem = z.infer<typeof CardItemSchema>;

export const CardListSchema = z.object({
  items: z.array(CardItemSchema),
  nextCursor: z.string().nullable(),
});
export type CardList = z.infer<typeof CardListSchema>;

export const CardArchiveResponseSchema = z.object({
  id: z.uuid(),
  archivedAt: z.iso.datetime(),
});
export type CardArchiveResponse = z.infer<typeof CardArchiveResponseSchema>;
