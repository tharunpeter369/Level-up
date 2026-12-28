// Dashboard SQL repository (spec DASH-2 to DASH-5, Issue #22).
//
// LEARNING MODE: SQL analytics and dashboard queries are written by the author (see CLAUDE.md).
// The 4 query methods below currently return empty arrays so the API, CI, and UI empty states
// compile and run cleanly. Replace each body with raw SQL via `db.execute(...)` (or Drizzle).
import { eq } from "drizzle-orm";
import type { Db } from "../../db/client.ts";
import { users } from "../../db/schema.ts";
import type { DashboardRepository } from "./dashboard.service.ts";

export function createDashboardRepository(db: Db): DashboardRepository {
  return {
    async findTimezone(userId) {
      const [user] = await db
        .select({ timezone: users.timezone })
        .from(users)
        .where(eq(users.id, userId));
      return user?.timezone;
    },

    /**
     * LEARNING MODE (DASH-2, Issue #22):
     * Return active modules ordered by `sort_order`, each with:
     * - `core`: `{ done, total }` where `topics.tier = 'core'` and `topics.archived_at IS NULL`
     * - `all`: `{ done, total }` across all active topics in the module
     * Hint: LEFT JOIN `user_topic_progress` on `(topic_id, user_id = $userId)` and use
     * `COUNT(*) FILTER (WHERE ...)` so empty modules still return 0/0.
     */
    async getModuleProgress() {
      return Promise.resolve([]);
    },

    /**
     * LEARNING MODE (DASH-3, Issue #22):
     * Return every active Module 2.2 pattern topic (`sections.number = '2.2'`, `archived_at IS NULL`)
     * with:
     * - `problemCount`: distinct problems for `$userId` linked to this pattern
     * - `solvedWithoutHelpCount`: distinct problems whose latest attempt (or any, pick one and
     *   document it!) has `solved_without_help = true`
     * Sort by `problemCount DESC, title ASC` (or `ASC` — match DASH-3). Include 0-count patterns!
     * Hint: start FROM `topics` (LEFT JOIN `problem_topics` + `problems`), never INNER JOIN.
     */
    async getPatternStats() {
      return Promise.resolve([]);
    },

    /**
     * LEARNING MODE (DASH-4, Issue #22):
     * Sum finished study session minutes (`ended_at IS NOT NULL`, `started_at >= $sinceUtc`)
     * for `$userId`, grouped by the Monday ("YYYY-MM-DD") of `started_at` in `$timezone`.
     * Hint: `date_trunc('week', started_at AT TIME ZONE $timezone)::date` yields Monday in Postgres!
     */
    async getWeeklyStudyMinutes() {
      return Promise.resolve([]);
    },

    /**
     * LEARNING MODE (DASH-5, Issue #22):
     * Return the last `$limit` events across `$userId`'s `problem_attempts` (joined to `problems`)
     * and finished `study_sessions` (joined to `topics`), newest first.
     * Hint: use `UNION ALL` with a `kind` literal ('problem' | 'session') and `ORDER BY occurred_at DESC LIMIT $limit`.
     */
    async getRecentActivity() {
      return Promise.resolve([]);
    },
  };
}
