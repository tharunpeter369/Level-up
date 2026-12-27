// Contracts for the home dashboard (spec DASH-1 to DASH-7).
import { z } from "zod";
import { DifficultySchema } from "./problems.ts";
import { ProgressCountSchema } from "./syllabus.ts";

export const DASHBOARD_STUDY_WEEKS = 5;
export const DASHBOARD_RECENT_LIMIT = 10;

export const DashboardModuleProgressSchema = z.object({
  id: z.uuid(),
  number: z.number().int(),
  title: z.string(),
  core: ProgressCountSchema,
  all: ProgressCountSchema,
});
export type DashboardModuleProgress = z.infer<typeof DashboardModuleProgressSchema>;

export const DashboardPatternStatsSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  problemCount: z.number().int().nonnegative(),
  solvedWithoutHelpCount: z.number().int().nonnegative(),
});
export type DashboardPatternStats = z.infer<typeof DashboardPatternStatsSchema>;

export const DashboardWeeklyStudySchema = z.object({
  /** Monday of the week in the user's timezone, "YYYY-MM-DD". */
  weekStart: z.iso.date(),
  minutes: z.number().int().nonnegative(),
  isCurrentWeek: z.boolean(),
});
export type DashboardWeeklyStudy = z.infer<typeof DashboardWeeklyStudySchema>;

export const DashboardProblemActivitySchema = z.object({
  kind: z.literal("problem"),
  id: z.uuid(),
  title: z.string(),
  difficulty: DifficultySchema,
  solvedWithoutHelp: z.boolean(),
  occurredAt: z.iso.datetime(),
  localDate: z.iso.date(),
});

export const DashboardSessionActivitySchema = z.object({
  kind: z.literal("session"),
  id: z.uuid(),
  topicId: z.uuid(),
  topicTitle: z.string(),
  minutes: z.number().int().positive(),
  occurredAt: z.iso.datetime(),
  localDate: z.iso.date(),
});

export const DashboardActivityItemSchema = z.discriminatedUnion("kind", [
  DashboardProblemActivitySchema,
  DashboardSessionActivitySchema,
]);
export type DashboardActivityItem = z.infer<typeof DashboardActivityItemSchema>;

export const DashboardSummarySchema = z.object({
  totalTopicsDone: z.number().int().nonnegative(),
  totalTopics: z.number().int().nonnegative(),
  totalCoreDone: z.number().int().nonnegative(),
  totalCore: z.number().int().nonnegative(),
  totalProblems: z.number().int().nonnegative(),
  studyMinutesThisWeek: z.number().int().nonnegative(),
});
export type DashboardSummary = z.infer<typeof DashboardSummarySchema>;

export const DashboardResponseSchema = z.object({
  timezone: z.string(),
  today: z.iso.date(),
  modules: z.array(DashboardModuleProgressSchema),
  patterns: z.array(DashboardPatternStatsSchema),
  /** Ordered oldest → current week (DASH-4: current week + 4 previous weeks). */
  weeklyStudy: z.array(DashboardWeeklyStudySchema),
  /** Last 10 problems and sessions combined, newest first (DASH-5). */
  recentActivity: z.array(DashboardActivityItemSchema),
  summary: DashboardSummarySchema,
});
export type DashboardResponse = z.infer<typeof DashboardResponseSchema>;
