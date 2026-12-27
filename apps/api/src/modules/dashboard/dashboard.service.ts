// Pure dashboard assembly logic (spec DASH-1 to DASH-6). No Fastify or Drizzle imports.
import {
  DASHBOARD_RECENT_LIMIT,
  DASHBOARD_STUDY_WEEKS,
  type DashboardActivityItem,
  type DashboardModuleProgress,
  type DashboardPatternStats,
  type DashboardResponse,
  type DashboardWeeklyStudy,
} from "@skillforge/shared";
import { NotFoundError } from "../../lib/errors.ts";
import {
  addDays,
  mondayOfWeek,
  utcToZonedParts,
  zonedLocalToUtc,
} from "../../lib/timezone-time.ts";

export interface WeeklyStudyRow {
  /** Monday "YYYY-MM-DD" in the user's timezone. */
  weekStart: string;
  minutes: number;
}

export interface DashboardRepository {
  findTimezone(userId: string): Promise<string | undefined>;
  getModuleProgress(userId: string): Promise<DashboardModuleProgress[]>;
  getPatternStats(userId: string): Promise<DashboardPatternStats[]>;
  getWeeklyStudyMinutes(
    userId: string,
    sinceUtc: Date,
    timezone: string,
  ): Promise<WeeklyStudyRow[]>;
  getRecentActivity(userId: string, limit: number): Promise<DashboardActivityItem[]>;
}

export interface DashboardService {
  get(userId: string): Promise<DashboardResponse>;
}

/**
 * Builds the 5 consecutive Monday-start weeks ending with the week containing `today`,
 * filling any missing week with 0 minutes so the chart always has 5 bars (DASH-4).
 */
export function buildFiveWeekWindow(
  today: string,
  rows: WeeklyStudyRow[],
  weekCount = DASHBOARD_STUDY_WEEKS,
): DashboardWeeklyStudy[] {
  const currentMonday = mondayOfWeek(today);
  const minutesByWeek = new Map<string, number>();
  for (const row of rows) {
    minutesByWeek.set(row.weekStart, (minutesByWeek.get(row.weekStart) ?? 0) + row.minutes);
  }

  const weeks: DashboardWeeklyStudy[] = [];
  for (let offset = weekCount - 1; offset >= 0; offset--) {
    const weekStart = addDays(currentMonday, -offset * 7);
    weeks.push({
      weekStart,
      minutes: minutesByWeek.get(weekStart) ?? 0,
      isCurrentWeek: offset === 0,
    });
  }
  return weeks;
}

/** Sorts combined problems + sessions newest-first and caps at `limit` (DASH-5). */
export function sortAndCapActivity(
  items: DashboardActivityItem[],
  limit = DASHBOARD_RECENT_LIMIT,
): DashboardActivityItem[] {
  return [...items]
    .sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt))
    .slice(0, limit);
}

export function createDashboardService(
  repo: DashboardRepository,
  now: () => Date,
): DashboardService {
  return {
    async get(userId) {
      const timezone = await repo.findTimezone(userId);
      if (!timezone) {
        throw new NotFoundError("User not found. Run `pnpm db:seed` first.");
      }

      const { date: today } = utcToZonedParts(now(), timezone);
      const oldestMonday = addDays(mondayOfWeek(today), -(DASHBOARD_STUDY_WEEKS - 1) * 7);
      const sinceUtc = zonedLocalToUtc(oldestMonday, "00:00", timezone);

      const [modules, patterns, weeklyRows, rawActivity] = await Promise.all([
        repo.getModuleProgress(userId),
        repo.getPatternStats(userId),
        repo.getWeeklyStudyMinutes(userId, sinceUtc, timezone),
        repo.getRecentActivity(userId, DASHBOARD_RECENT_LIMIT),
      ]);

      const weeklyStudy = buildFiveWeekWindow(today, weeklyRows, DASHBOARD_STUDY_WEEKS);
      const recentActivity = sortAndCapActivity(rawActivity, DASHBOARD_RECENT_LIMIT);

      const totalTopicsDone = modules.reduce((sum, mod) => sum + mod.all.done, 0);
      const totalTopics = modules.reduce((sum, mod) => sum + mod.all.total, 0);
      const totalCoreDone = modules.reduce((sum, mod) => sum + mod.core.done, 0);
      const totalCore = modules.reduce((sum, mod) => sum + mod.core.total, 0);
      // Use max unique-ish signal available until the dedicated SQL lands: sum of counts is not
      // deduplicated across multi-pattern problems, so count distinct problem rows only once SQL
      // fills pattern stats or add a dedicated count later.
      const totalProblems = patterns.reduce((sum, pattern) => sum + pattern.problemCount, 0);
      const studyMinutesThisWeek = weeklyStudy.at(-1)?.minutes ?? 0;

      return {
        timezone,
        today,
        modules,
        patterns,
        weeklyStudy,
        recentActivity,
        summary: {
          totalTopicsDone,
          totalTopics,
          totalCoreDone,
          totalCore,
          totalProblems,
          studyMinutesThisWeek,
        },
      };
    },
  };
}
