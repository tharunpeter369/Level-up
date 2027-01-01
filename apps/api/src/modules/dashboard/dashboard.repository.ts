// Dashboard SQL repository (spec DASH-2 to DASH-5, Issue #22).
// Raw SQL on purpose: analytics read more clearly as SQL than through the query builder.
// Every query on user data filters by userId (spec SU-3).
//
// Two things to know when reading these queries:
// - COUNT and SUM return bigint/numeric, which the pg driver hands over as strings. `::int` makes
//   them numbers.
// - Dates are turned into text here, because the driver would turn them into JavaScript Dates.
import type {
  DashboardActivityItem,
  DashboardModuleProgress,
  DashboardPatternStats,
  Difficulty,
} from "@skillforge/shared";
import { eq, sql } from "drizzle-orm";
import type { Db } from "../../db/client.ts";
import { users } from "../../db/schema.ts";
import { PATTERN_SECTION } from "../problems/problems.repository.ts";
import type { DashboardRepository, WeeklyStudyRow } from "./dashboard.service.ts";

type ActivityRow = { id: string; title: string; occurredAt: string; localDate: string } & (
  | { kind: "problem"; difficulty: Difficulty; solvedWithoutHelp: boolean }
  | { kind: "session"; topicId: string; minutes: number }
);

/** Whole minutes of a finished session, rounded like the sessions page so both show the same. */
const sessionMinutes = sql`round(extract(epoch FROM s.ended_at - s.started_at) / 60)::int`;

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
     * DASH-2. The LEFT JOINs keep modules without topics and topics without a progress row.
     * The user filter sits in ON: in WHERE it would drop every topic the user hasn't started.
     */
    async getModuleProgress(userId) {
      const { rows } = await db.execute<DashboardModuleProgress>(sql`
        SELECT
          m.id,
          m.number,
          m.title,
          json_build_object(
            'done',  COUNT(t.id) FILTER (WHERE t.tier = 'core' AND p.status = 'done'),
            'total', COUNT(t.id) FILTER (WHERE t.tier = 'core')
          ) AS core,
          json_build_object(
            'done',  COUNT(t.id) FILTER (WHERE p.status = 'done'),
            'total', COUNT(t.id)
          ) AS "all"
        FROM modules m
        LEFT JOIN (
          topics t
          JOIN sections s ON s.id = t.section_id AND s.archived_at IS NULL
        ) ON t.module_id = m.id AND t.archived_at IS NULL
        LEFT JOIN user_topic_progress p ON p.topic_id = t.id AND p.user_id = ${userId}
        WHERE m.archived_at IS NULL
        GROUP BY m.id
        ORDER BY m.sort_order
      `);
      return rows;
    },

    /**
     * DASH-3. "Solved without help" looks at the latest attempt, like the problem list does.
     * Starting from topics keeps the patterns with zero problems.
     */
    async getPatternStats(userId) {
      const { rows } = await db.execute<DashboardPatternStats>(sql`
        WITH latest_attempts AS (
          -- DISTINCT ON keeps the first row per problem in this order: its latest attempt.
          SELECT DISTINCT ON (problem_id) problem_id, solved_without_help
          FROM problem_attempts
          WHERE user_id = ${userId}
          ORDER BY problem_id, attempted_on DESC, created_at DESC
        )
        SELECT
          t.id,
          t.title,
          COUNT(p.id)::int AS "problemCount",
          COUNT(p.id) FILTER (WHERE la.solved_without_help)::int AS "solvedWithoutHelpCount"
        FROM topics t
        JOIN sections s ON s.id = t.section_id
        LEFT JOIN problem_topics pt ON pt.topic_id = t.id
        LEFT JOIN problems p ON p.id = pt.problem_id AND p.user_id = ${userId}
        LEFT JOIN latest_attempts la ON la.problem_id = p.id
        WHERE s.number = ${PATTERN_SECTION} AND t.archived_at IS NULL
        GROUP BY t.id
        ORDER BY COUNT(p.id) DESC, t.title
      `);
      return rows;
    },

    /** A problem can have up to three patterns, so adding up the pattern counts is too high. */
    async countProblems(userId) {
      const { rows } = await db.execute<{ total: number }>(
        sql`SELECT COUNT(*)::int AS total FROM problems WHERE user_id = ${userId}`,
      );
      return rows[0]?.total ?? 0;
    },

    /**
     * DASH-4. AT TIME ZONE turns the UTC instant into the user's clock time *before* the week is
     * cut off, so Monday 01:00 in India isn't counted as Sunday (STUDY-6).
     * GROUP BY 1 means "the first column".
     */
    async getWeeklyStudyMinutes(userId, sinceUtc, timezone) {
      const { rows } = await db.execute<WeeklyStudyRow & Record<string, unknown>>(sql`
        SELECT
          to_char(date_trunc('week', s.started_at AT TIME ZONE ${timezone}), 'YYYY-MM-DD')
            AS "weekStart",
          SUM(${sessionMinutes})::int AS minutes
        FROM study_sessions s
        WHERE s.user_id = ${userId}
          AND s.ended_at IS NOT NULL
          AND s.started_at >= ${sinceUtc.toISOString()}::timestamptz
        GROUP BY 1
        ORDER BY 1
      `);
      return rows;
    },

    /**
     * DASH-5. Each problem appears once, with its latest attempt. An attempt only has a day, so
     * its time is when it was logged, or noon for one logged on a later day (like STUDY-4).
     */
    async getRecentActivity(userId, limit) {
      const { rows } = await db.execute<ActivityRow>(sql`
        WITH latest_attempts AS (
          SELECT DISTINCT ON (problem_id)
            problem_id, attempted_on, solved_without_help, created_at
          FROM problem_attempts
          WHERE user_id = ${userId}
          ORDER BY problem_id, attempted_on DESC, created_at DESC
        ),
        events AS (
          SELECT
            'problem' AS kind,
            p.id,
            p.title,
            p.difficulty,
            la.solved_without_help,
            NULL::uuid AS topic_id,
            NULL::int AS minutes,
            CASE
              WHEN (la.created_at AT TIME ZONE u.timezone)::date = la.attempted_on
                THEN la.created_at
              ELSE (la.attempted_on + time '12:00') AT TIME ZONE u.timezone
            END AS occurred_at,
            la.attempted_on AS local_date
          FROM latest_attempts la
          JOIN problems p ON p.id = la.problem_id
          JOIN users u ON u.id = p.user_id
          UNION ALL
          SELECT
            'session',
            s.id,
            t.title,
            NULL,
            NULL,
            s.topic_id,
            ${sessionMinutes},
            s.started_at,
            (s.started_at AT TIME ZONE u.timezone)::date
          FROM study_sessions s
          JOIN topics t ON t.id = s.topic_id
          JOIN users u ON u.id = s.user_id
          WHERE s.user_id = ${userId} AND s.ended_at IS NOT NULL
        )
        SELECT
          kind,
          id,
          title,
          difficulty,
          solved_without_help AS "solvedWithoutHelp",
          topic_id AS "topicId",
          minutes,
          to_char(occurred_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "occurredAt",
          to_char(local_date, 'YYYY-MM-DD') AS "localDate"
        FROM events
        ORDER BY occurred_at DESC, id
        LIMIT ${limit}
      `);
      return rows.map(toActivityItem);
    },
  };
}

/** UNION ALL gives every row all columns; keep only the ones that belong to its kind. */
function toActivityItem(row: ActivityRow): DashboardActivityItem {
  const { id, occurredAt, localDate } = row;
  if (row.kind === "problem") {
    const { kind, title, difficulty, solvedWithoutHelp } = row;
    return { kind, id, title, difficulty, solvedWithoutHelp, occurredAt, localDate };
  }
  const { kind, topicId, title, minutes } = row;
  return { kind, id, topicId, topicTitle: title, minutes, occurredAt, localDate };
}
