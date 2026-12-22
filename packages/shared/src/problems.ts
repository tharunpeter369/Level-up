// Contracts for the problem log (spec PROB-1 to PROB-6).
import { z } from "zod";

export const DifficultySchema = z.enum(["easy", "medium", "hard"], {
  error: "Choose a difficulty",
});
export type Difficulty = z.infer<typeof DifficultySchema>;

/** A calendar day, "2026-12-28". No time or timezone. */
export const DaySchema = z.iso
  .date({ error: "Enter a date" })
  // The calendar starts at year 1; Postgres refuses year 0.
  .refine((day) => day >= "0001-01-01", { error: "Enter a date" });

/** Postgres can't store the invisible "null" character in text. */
const hasNoNullCharacter = (text: string) => !text.includes("\0");
const nullCharacterError = { error: "Remove the invisible characters" };

// ── What clients send ────────────────────────────────────────────────────────

/** Fields that belong to the problem itself (PROB-2, field ownership). */
export const ProblemFieldsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: "Enter a title" })
    .max(200, { error: "Use at most 200 characters" })
    .refine(hasNoNullCharacter, nullCharacterError),
  url: z
    .url({ protocol: /^https?$/, error: "Enter a full link, starting with https://" })
    .max(2000, { error: "This link is too long" })
    .refine(hasNoNullCharacter, nullCharacterError)
    .nullable(),
  difficulty: DifficultySchema,
  patternIds: z
    .array(z.uuid())
    .min(1, { error: "Choose at least one pattern" })
    .max(3, { error: "Choose at most 3 patterns" })
    .refine((ids) => new Set(ids).size === ids.length, { error: "Choose each pattern once" }),
  /** Your own words only, never the problem statement (PROB-6). */
  summary: z
    .string()
    .trim()
    .max(280, { error: "Use at most 280 characters" })
    .refine(hasNoNullCharacter, nullCharacterError)
    .nullable(),
});
export type ProblemFields = z.infer<typeof ProblemFieldsSchema>;

/** Fields that belong to one attempt. */
export const AttemptFieldsSchema = z.object({
  attemptedOn: DaySchema,
  solvedWithoutHelp: z.boolean(),
});
export type AttemptFields = z.infer<typeof AttemptFieldsSchema>;

export const LogProblemSchema = z.object({
  ...ProblemFieldsSchema.shape,
  ...AttemptFieldsSchema.shape,
});
export type LogProblem = z.infer<typeof LogProblemSchema>;

export const ProblemListQuerySchema = z.object({
  patternId: z.uuid().optional(),
  difficulty: DifficultySchema.optional(),
  /** Whether the latest attempt was solved without help. */
  solvedWithoutHelp: z.enum(["yes", "no"]).optional(),
  cursor: z.string().max(500).optional(),
});
export type ProblemListQuery = z.infer<typeof ProblemListQuerySchema>;

export const ProblemMatchQuerySchema = z.object({
  title: z.string().max(200).refine(hasNoNullCharacter, nullCharacterError).optional(),
  url: z.string().max(2000).optional(),
});
export type ProblemMatchQuery = z.infer<typeof ProblemMatchQuerySchema>;

export const IdParamsSchema = z.object({ id: z.uuid() });

// ── What the API returns ─────────────────────────────────────────────────────

export const PatternSchema = z.object({ id: z.uuid(), title: z.string() });
export type Pattern = z.infer<typeof PatternSchema>;

/** What the log form needs before it can be shown. */
export const ProblemFormOptionsSchema = z.object({
  patterns: z.array(PatternSchema),
  /** Today in the user's timezone: the default date, and the latest one allowed. */
  today: z.iso.date(),
});
export type ProblemFormOptions = z.infer<typeof ProblemFormOptionsSchema>;

export const ProblemListItemSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  difficulty: DifficultySchema,
  patterns: z.array(PatternSchema),
  attemptCount: z.number().int().positive(),
  lastAttemptedOn: z.iso.date(),
  lastSolvedWithoutHelp: z.boolean(),
});
export type ProblemListItem = z.infer<typeof ProblemListItemSchema>;

export const ProblemListSchema = z.object({
  items: z.array(ProblemListItemSchema),
  /** Pass as `cursor` to get the next page; null on the last page. */
  nextCursor: z.string().nullable(),
});
export type ProblemList = z.infer<typeof ProblemListSchema>;

export const AttemptSchema = z.object({
  id: z.uuid(),
  attemptedOn: z.iso.date(),
  solvedWithoutHelp: z.boolean(),
});
export type Attempt = z.infer<typeof AttemptSchema>;

export const ProblemDetailSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  url: z.string().nullable(),
  difficulty: DifficultySchema,
  summary: z.string().nullable(),
  patterns: z.array(PatternSchema),
  /** Newest first. */
  attempts: z.array(AttemptSchema),
});
export type ProblemDetail = z.infer<typeof ProblemDetailSchema>;

export const ProblemMatchSchema = z.object({ problem: ProblemDetailSchema.nullable() });

/** Deleting a problem's last attempt deletes the problem too (PROB-4). */
export const AttemptDeletedSchema = z.object({ problemDeleted: z.boolean() });
