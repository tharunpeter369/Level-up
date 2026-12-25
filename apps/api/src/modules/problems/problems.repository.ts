// All SQL for the problem log. Every query on user data filters by userId (spec SU-3).
import type { Pattern } from "@skillforge/shared";
import { and, asc, count, desc, eq, exists, inArray, isNull, sql } from "drizzle-orm";
import type { Db } from "../../db/client.ts";
import {
  problemAttempts,
  problems,
  problemTopics,
  sections,
  topics,
  users,
} from "../../db/schema.ts";
import { ConflictError, NotFoundError } from "../../lib/errors.ts";
import type { ProblemRecord, ProblemsRepository } from "./problems.service.ts";

/** The syllabus section whose topics are the problem patterns (spec PROB-1). */
export const PATTERN_SECTION = "2.2";

const UNIQUE_VIOLATION = "23505";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/** The database's unique rules are the last word on duplicates; report them as a conflict. */
async function withDuplicateCheck<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (error) {
    // Drizzle wraps the Postgres error, which carries the code.
    const cause = error instanceof Error ? error.cause : undefined;
    if (cause instanceof Error && "code" in cause && cause.code === UNIQUE_VIOLATION) {
      throw new ConflictError("Another problem already has this link or title");
    }
    throw error;
  }
}

/** The record's own columns; patterns live in problem_topics. */
const columnsOf = (record: ProblemRecord) => ({
  title: record.title,
  url: record.url,
  normalizedUrl: record.normalizedUrl,
  normalizedTitle: record.normalizedTitle,
  difficulty: record.difficulty,
  summary: record.summary,
});

async function replacePatterns(tx: Tx, problemId: string, patternIds: string[]): Promise<void> {
  await tx.delete(problemTopics).where(eq(problemTopics.problemId, problemId));
  await tx.insert(problemTopics).values(patternIds.map((topicId) => ({ problemId, topicId })));
}

export function createProblemsRepository(db: Db): ProblemsRepository {
  const ownedProblem = (userId: string, id: string) =>
    and(eq(problems.userId, userId), eq(problems.id, id));
  const ownedAttempt = (userId: string, id: string) =>
    and(eq(problemAttempts.userId, userId), eq(problemAttempts.id, id));

  async function patternsByProblem(problemIds: string[]): Promise<Map<string, Pattern[]>> {
    const result = new Map<string, Pattern[]>();
    if (problemIds.length === 0) return result;
    const rows = await db
      .select({ problemId: problemTopics.problemId, id: topics.id, title: topics.title })
      .from(problemTopics)
      .innerJoin(topics, eq(topics.id, problemTopics.topicId))
      .where(inArray(problemTopics.problemId, problemIds))
      .orderBy(asc(topics.sortOrder));
    for (const { problemId, ...pattern } of rows) {
      result.set(problemId, [...(result.get(problemId) ?? []), pattern]);
    }
    return result;
  }

  return {
    async findTimezone(userId) {
      const [user] = await db
        .select({ timezone: users.timezone })
        .from(users)
        .where(eq(users.id, userId));
      return user?.timezone;
    },

    async listPatterns() {
      return db
        .select({ id: topics.id, title: topics.title })
        .from(topics)
        .innerJoin(sections, eq(sections.id, topics.sectionId))
        .where(and(eq(sections.number, PATTERN_SECTION), isNull(topics.archivedAt)))
        .orderBy(asc(topics.sortOrder));
    },

    async findIdByUrl(userId, normalizedUrl) {
      const [row] = await db
        .select({ id: problems.id })
        .from(problems)
        .where(and(eq(problems.userId, userId), eq(problems.normalizedUrl, normalizedUrl)));
      return row?.id;
    },

    async findIdByTitle(userId, normalizedTitle, { onlyWithoutLink }) {
      const [row] = await db
        .select({ id: problems.id })
        .from(problems)
        .where(
          and(
            eq(problems.userId, userId),
            eq(problems.normalizedTitle, normalizedTitle),
            onlyWithoutLink ? isNull(problems.normalizedUrl) : undefined,
          ),
        )
        // Two sites can share a title: prefer the one used most recently.
        .orderBy(desc(problems.updatedAt))
        .limit(1);
      return row?.id;
    },

    async findDetail(userId, id) {
      const [problem] = await db.select().from(problems).where(ownedProblem(userId, id));
      if (!problem) return undefined;
      const attempts = await db
        .select({
          id: problemAttempts.id,
          attemptedOn: problemAttempts.attemptedOn,
          solvedWithoutHelp: problemAttempts.solvedWithoutHelp,
        })
        .from(problemAttempts)
        .where(and(eq(problemAttempts.userId, userId), eq(problemAttempts.problemId, id)))
        .orderBy(desc(problemAttempts.attemptedOn), desc(problemAttempts.createdAt));
      return {
        id: problem.id,
        title: problem.title,
        url: problem.url,
        difficulty: problem.difficulty,
        summary: problem.summary,
        patterns: (await patternsByProblem([id])).get(id) ?? [],
        attempts,
      };
    },

    async list(userId, { patternId, difficulty, solvedWithoutHelp, after, limit }) {
      // DISTINCT ON keeps the first row per problem in this order: its latest attempt.
      const latest = db
        .selectDistinctOn([problemAttempts.problemId], {
          problemId: problemAttempts.problemId,
          attemptedOn: problemAttempts.attemptedOn,
          solvedWithoutHelp: problemAttempts.solvedWithoutHelp,
          // As text: a JavaScript Date would lose the microseconds the cursor needs.
          loggedAt:
            sql<string>`to_char(${problemAttempts.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`.as(
              "logged_at",
            ),
        })
        .from(problemAttempts)
        .where(eq(problemAttempts.userId, userId))
        .orderBy(
          problemAttempts.problemId,
          desc(problemAttempts.attemptedOn),
          desc(problemAttempts.createdAt),
        )
        .as("latest");
      const counts = db
        .select({ problemId: problemAttempts.problemId, total: count().as("total") })
        .from(problemAttempts)
        .where(eq(problemAttempts.userId, userId))
        .groupBy(problemAttempts.problemId)
        .as("counts");
      const loggedAt = sql`${latest.loggedAt}::timestamptz`;

      const rows = await db
        .select({
          id: problems.id,
          title: problems.title,
          difficulty: problems.difficulty,
          attemptCount: counts.total,
          lastAttemptedOn: latest.attemptedOn,
          lastSolvedWithoutHelp: latest.solvedWithoutHelp,
          loggedAt: latest.loggedAt,
        })
        .from(problems)
        .innerJoin(latest, eq(latest.problemId, problems.id))
        .innerJoin(counts, eq(counts.problemId, problems.id))
        .where(
          and(
            eq(problems.userId, userId),
            difficulty ? eq(problems.difficulty, difficulty) : undefined,
            solvedWithoutHelp
              ? eq(latest.solvedWithoutHelp, solvedWithoutHelp === "yes")
              : undefined,
            patternId
              ? exists(
                  db
                    .select({ one: sql`1` })
                    .from(problemTopics)
                    .where(
                      and(
                        eq(problemTopics.problemId, problems.id),
                        eq(problemTopics.topicId, patternId),
                      ),
                    ),
                )
              : undefined,
            // Continue right after the last row of the previous page.
            after
              ? sql`(${latest.attemptedOn}, ${loggedAt}, ${problems.id}) < (${after.day}::date, ${after.loggedAt}::timestamptz, ${after.id}::uuid)`
              : undefined,
          ),
        )
        .orderBy(desc(latest.attemptedOn), desc(loggedAt), desc(problems.id))
        .limit(limit);

      const patterns = await patternsByProblem(rows.map((row) => row.id));
      return rows.map(({ loggedAt: rowLoggedAt, ...row }) => ({
        item: { ...row, patterns: patterns.get(row.id) ?? [] },
        position: { day: row.lastAttemptedOn, loggedAt: rowLoggedAt, id: row.id },
      }));
    },

    async saveWithAttempt(userId, existingId, record, attempt) {
      return withDuplicateCheck(
        db.transaction(async (tx) => {
          let problemId = existingId;
          if (problemId === undefined) {
            const [created] = await tx
              .insert(problems)
              .values({ userId, ...columnsOf(record) })
              .returning({ id: problems.id });
            if (!created) throw new Error("The problem was not saved");
            problemId = created.id;
          } else {
            const updated = await tx
              .update(problems)
              .set(columnsOf(record))
              .where(ownedProblem(userId, problemId))
              .returning({ id: problems.id });
            if (updated.length === 0) {
              throw new NotFoundError(
                "This problem was just deleted. Save again to log it as new.",
              );
            }
          }
          await replacePatterns(tx, problemId, record.patternIds);
          await tx.insert(problemAttempts).values({ userId, problemId, ...attempt });
          return problemId;
        }),
      );
    },

    async update(userId, id, record) {
      return withDuplicateCheck(
        db.transaction(async (tx) => {
          const updated = await tx
            .update(problems)
            .set(columnsOf(record))
            .where(ownedProblem(userId, id))
            .returning({ id: problems.id });
          if (updated.length === 0) return false;
          await replacePatterns(tx, id, record.patternIds);
          return true;
        }),
      );
    },

    async remove(userId, id) {
      const removed = await db
        .delete(problems)
        .where(ownedProblem(userId, id))
        .returning({ id: problems.id });
      return removed.length > 0;
    },

    async updateAttempt(userId, id, attempt) {
      const updated = await db
        .update(problemAttempts)
        .set(attempt)
        .where(ownedAttempt(userId, id))
        .returning({ id: problemAttempts.id });
      return updated.length > 0;
    },

    async removeAttempt(userId, id) {
      return db.transaction(async (tx) => {
        const [attempt] = await tx
          .select({ problemId: problemAttempts.problemId })
          .from(problemAttempts)
          .where(ownedAttempt(userId, id));
        if (!attempt) return undefined;
        // Lock the problem: a second delete waits here until this one is finished. Without it,
        // two deletes would each still count the other's attempt, and the problem would stay.
        await tx
          .select({ id: problems.id })
          .from(problems)
          .where(ownedProblem(userId, attempt.problemId))
          .for("update");
        const [removed] = await tx
          .delete(problemAttempts)
          .where(ownedAttempt(userId, id))
          .returning({ problemId: problemAttempts.problemId });
        if (!removed) return undefined;
        const left = await tx.$count(
          problemAttempts,
          eq(problemAttempts.problemId, removed.problemId),
        );
        if (left > 0) return { problemDeleted: false };
        await tx.delete(problems).where(ownedProblem(userId, removed.problemId));
        return { problemDeleted: true };
      });
    },
  };
}
