// Contracts for syllabus, module, and topic pages (spec SYL-1 to SYL-7).
import { z } from "zod";
import { DifficultySchema } from "./problems.ts";
import { StudySessionItemSchema } from "./study-sessions.ts";

export const TierSchema = z.enum(["core", "adv"]);
export type Tier = z.infer<typeof TierSchema>;

export const TopicStatusSchema = z.enum(["not_started", "learning", "done", "needs_revision"], {
  error: "Choose a status",
});
export type TopicStatus = z.infer<typeof TopicStatusSchema>;

// ── What clients send ────────────────────────────────────────────────────────

export const SyllabusQuerySchema = z.object({
  tier: TierSchema.optional(),
  status: TopicStatusSchema.optional(),
});
export type SyllabusQuery = z.infer<typeof SyllabusQuerySchema>;

export const MAX_NOTE_LENGTH = 50_000;

export const UpdateTopicProgressSchema = z.object({
  status: TopicStatusSchema,
});
export type UpdateTopicProgress = z.infer<typeof UpdateTopicProgressSchema>;

export const SaveTopicNoteSchema = z.object({
  bodyMd: z.string().max(MAX_NOTE_LENGTH, {
    error: `Note must be at most ${String(MAX_NOTE_LENGTH)} characters`,
  }),
});
export type SaveTopicNote = z.infer<typeof SaveTopicNoteSchema>;

export const SetDoneWhenCheckSchema = z.object({
  passed: z.boolean(),
});
export type SetDoneWhenCheck = z.infer<typeof SetDoneWhenCheckSchema>;

export const ItemIdParamsSchema = z.object({
  itemId: z.uuid(),
});

// ── What the API returns ─────────────────────────────────────────────────────

export const ProgressCountSchema = z.object({
  done: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});
export type ProgressCount = z.infer<typeof ProgressCountSchema>;

export const SyllabusTopicSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  title: z.string(),
  tier: TierSchema,
  status: TopicStatusSchema,
});
export type SyllabusTopic = z.infer<typeof SyllabusTopicSchema>;

export const SyllabusSectionSchema = z.object({
  id: z.uuid(),
  number: z.string(),
  title: z.string(),
  topics: z.array(SyllabusTopicSchema),
});
export type SyllabusSection = z.infer<typeof SyllabusSectionSchema>;

export const SyllabusModuleSchema = z.object({
  id: z.uuid(),
  number: z.number().int(),
  title: z.string(),
  core: ProgressCountSchema,
  all: ProgressCountSchema,
  doneWhen: ProgressCountSchema,
  sections: z.array(SyllabusSectionSchema),
});
export type SyllabusModule = z.infer<typeof SyllabusModuleSchema>;

export const SyllabusResponseSchema = z.object({
  modules: z.array(SyllabusModuleSchema),
});
export type SyllabusResponse = z.infer<typeof SyllabusResponseSchema>;

export const DoneWhenItemSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  text: z.string(),
  /** ISO timestamp when ticked, or null when not passed yet. */
  passedAt: z.iso.datetime().nullable(),
  /** Calendar day ("YYYY-MM-DD") in the user's timezone when ticked. */
  passedOn: z.iso.date().nullable(),
});
export type DoneWhenItem = z.infer<typeof DoneWhenItemSchema>;

export const ModuleDetailSchema = z.object({
  id: z.uuid(),
  number: z.number().int(),
  title: z.string(),
  core: ProgressCountSchema,
  all: ProgressCountSchema,
  doneWhenItems: z.array(DoneWhenItemSchema),
});
export type ModuleDetail = z.infer<typeof ModuleDetailSchema>;

export const DoneWhenCheckResponseSchema = z.object({
  itemId: z.uuid(),
  passedAt: z.iso.datetime().nullable(),
  passedOn: z.iso.date().nullable(),
});
export type DoneWhenCheckResponse = z.infer<typeof DoneWhenCheckResponseSchema>;

export const TopicProgressResponseSchema = z.object({
  topicId: z.uuid(),
  status: TopicStatusSchema,
});
export type TopicProgressResponse = z.infer<typeof TopicProgressResponseSchema>;

export const TopicNoteSchema = z.object({
  bodyMd: z.string().max(MAX_NOTE_LENGTH),
  updatedAt: z.iso.datetime(),
});
export type TopicNote = z.infer<typeof TopicNoteSchema>;

export const SaveTopicNoteResponseSchema = z.object({
  topicId: z.uuid(),
  note: TopicNoteSchema.nullable(),
});
export type SaveTopicNoteResponse = z.infer<typeof SaveTopicNoteResponseSchema>;

export const LinkedProblemSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  difficulty: DifficultySchema,
  attemptCount: z.number().int().positive(),
  lastAttemptedOn: z.iso.date(),
  lastSolvedWithoutHelp: z.boolean(),
});
export type LinkedProblem = z.infer<typeof LinkedProblemSchema>;

export const TopicDetailSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  title: z.string(),
  tier: TierSchema,
  status: TopicStatusSchema,
  module: z.object({
    id: z.uuid(),
    number: z.number().int(),
    title: z.string(),
  }),
  section: z.object({
    id: z.uuid(),
    number: z.string(),
    title: z.string(),
  }),
  note: TopicNoteSchema.nullable(),
  totalStudyMinutes: z.number().int().nonnegative(),
  sessions: z.array(StudySessionItemSchema),
  problems: z.array(LinkedProblemSchema),
});
export type TopicDetail = z.infer<typeof TopicDetailSchema>;
