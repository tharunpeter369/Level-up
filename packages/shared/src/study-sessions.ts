// Contracts for study sessions and the live timer (spec STUDY-1 to STUDY-6).
import { z } from "zod";
import { DaySchema } from "./problems.ts";

export const MIN_SESSION_MINUTES = 1;
export const MAX_SESSION_MINUTES = 600;
export const MAX_SESSION_NOTE_LENGTH = 500;
export const WEEKS_PER_PAGE = 4;

const hasNoNullCharacter = (text: string) => !text.includes("\0");
const nullCharacterError = { error: "Remove the invisible characters" };

/** 24-hour local clock time, "HH:MM" (00:00 to 23:59). */
export const TimeOfDaySchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: "Enter a time as HH:MM" });

export const SessionMinutesSchema = z.coerce
  .number()
  .int({ error: "Enter whole minutes" })
  .min(MIN_SESSION_MINUTES, { error: "Enter at least 1 minute" })
  .max(MAX_SESSION_MINUTES, { error: "Use at most 600 minutes (10 hours)" });

export const SessionNoteSchema = z
  .string()
  .trim()
  .max(MAX_SESSION_NOTE_LENGTH, { error: "Use at most 500 characters" })
  .refine(hasNoNullCharacter, nullCharacterError)
  .nullable();

// ── What clients send ────────────────────────────────────────────────────────

export const StartStudySessionSchema = z.object({
  topicId: z.uuid({ error: "Choose a topic" }),
  /** When true, stops the current running timer (or discards it if <1 min) before starting. */
  stopCurrent: z.boolean().optional(),
});
export type StartStudySession = z.infer<typeof StartStudySessionSchema>;

export const StopStudySessionSchema = z.object({
  /** Optional manual override (required when the timer ran past 600 minutes). */
  minutes: SessionMinutesSchema.optional(),
  note: SessionNoteSchema.optional(),
});
export type StopStudySession = z.infer<typeof StopStudySessionSchema>;

export const CreateStudySessionSchema = z.object({
  topicId: z.uuid({ error: "Choose a topic" }),
  date: DaySchema,
  /** Optional: when null, defaults to 12:00 in the user's timezone (STUDY-4). */
  startTime: TimeOfDaySchema.nullable(),
  minutes: SessionMinutesSchema,
  note: SessionNoteSchema,
});
export type CreateStudySession = z.infer<typeof CreateStudySessionSchema>;

export const UpdateStudySessionSchema = z.object({
  topicId: z.uuid({ error: "Choose a topic" }),
  date: DaySchema,
  startTime: TimeOfDaySchema,
  minutes: SessionMinutesSchema,
  note: SessionNoteSchema,
});
export type UpdateStudySession = z.infer<typeof UpdateStudySessionSchema>;

export const StudySessionListQuerySchema = z.object({
  topicId: z.uuid().optional(),
  /** Load weeks strictly before this Monday "YYYY-MM-DD" (cursor pagination). */
  beforeWeek: DaySchema.optional(),
});
export type StudySessionListQuery = z.infer<typeof StudySessionListQuerySchema>;

// ── What the API returns ─────────────────────────────────────────────────────

export const StudyTopicOptionSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  sectionNumber: z.string(),
  moduleTitle: z.string(),
});
export type StudyTopicOption = z.infer<typeof StudyTopicOptionSchema>;

export const StudySessionFormOptionsSchema = z.object({
  topics: z.array(StudyTopicOptionSchema),
  /** Today in the user's timezone (default date and latest allowed date). */
  today: z.iso.date(),
  timezone: z.string(),
});
export type StudySessionFormOptions = z.infer<typeof StudySessionFormOptionsSchema>;

export const RunningStudySessionSchema = z.object({
  id: z.uuid(),
  topicId: z.uuid(),
  topicTitle: z.string(),
  sectionNumber: z.string(),
  startedAt: z.iso.datetime(),
});
export type RunningStudySession = z.infer<typeof RunningStudySessionSchema>;

export const CurrentStudySessionSchema = z.object({
  session: RunningStudySessionSchema.nullable(),
  timezone: z.string(),
});
export type CurrentStudySession = z.infer<typeof CurrentStudySessionSchema>;

export const StudySessionItemSchema = z.object({
  id: z.uuid(),
  topicId: z.uuid(),
  topicTitle: z.string(),
  sectionNumber: z.string(),
  startedAt: z.iso.datetime(),
  endedAt: z.iso.datetime(),
  minutes: z.number().int().min(MIN_SESSION_MINUTES).max(MAX_SESSION_MINUTES),
  /** Start calendar day in the user's timezone (STUDY-6). */
  localDate: z.iso.date(),
  /** Start clock time "HH:MM" in the user's timezone. */
  localStartTime: TimeOfDaySchema,
  note: z.string().nullable(),
});
export type StudySessionItem = z.infer<typeof StudySessionItemSchema>;

export const StartStudySessionResponseSchema = z.object({
  session: RunningStudySessionSchema,
  previousOutcome: z.enum(["none", "saved", "discarded"]),
});
export type StartStudySessionResponse = z.infer<typeof StartStudySessionResponseSchema>;

export const StopStudySessionResponseSchema = z.object({
  outcome: z.enum(["saved", "discarded"]),
  session: StudySessionItemSchema.nullable(),
});
export type StopStudySessionResponse = z.infer<typeof StopStudySessionResponseSchema>;

export const StudySessionWeekSchema = z.object({
  /** Monday of the week in the user's timezone, "YYYY-MM-DD". */
  weekStart: z.iso.date(),
  totalMinutes: z.number().int().nonnegative(),
  sessions: z.array(StudySessionItemSchema),
});
export type StudySessionWeek = z.infer<typeof StudySessionWeekSchema>;

export const StudySessionListSchema = z.object({
  weeks: z.array(StudySessionWeekSchema),
  /** Pass as `beforeWeek` for older weeks; null when there are no more. */
  nextBeforeWeek: z.iso.date().nullable(),
  timezone: z.string(),
});
export type StudySessionList = z.infer<typeof StudySessionListSchema>;
