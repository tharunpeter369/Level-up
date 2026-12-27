// All SQL for syllabus, module, and topic pages. Every user query filters by userId (spec SU-3).
import { and, asc, count, desc, eq, isNotNull, isNull } from "drizzle-orm";
import type { Db } from "../../db/client.ts";
import {
  doneWhenChecks,
  doneWhenItems,
  modules,
  notes,
  problemAttempts,
  problems,
  problemTopics,
  sections,
  studySessions,
  topics,
  userTopicProgress,
  users,
} from "../../db/schema.ts";
import type { SyllabusRepository } from "./syllabus.service.ts";

export function createSyllabusRepository(db: Db): SyllabusRepository {
  return {
    async findTimezone(userId) {
      const [user] = await db
        .select({ timezone: users.timezone })
        .from(users)
        .where(eq(users.id, userId));
      return user?.timezone;
    },

    async listTree(userId) {
      const [modRows, secRows, topicRows, dwRows] = await Promise.all([
        db
          .select({
            id: modules.id,
            number: modules.number,
            title: modules.title,
            sortOrder: modules.sortOrder,
          })
          .from(modules)
          .where(isNull(modules.archivedAt))
          .orderBy(asc(modules.sortOrder)),
        db
          .select({
            id: sections.id,
            moduleId: sections.moduleId,
            number: sections.number,
            title: sections.title,
            sortOrder: sections.sortOrder,
          })
          .from(sections)
          .where(isNull(sections.archivedAt))
          .orderBy(asc(sections.sortOrder)),
        db
          .select({
            id: topics.id,
            moduleId: topics.moduleId,
            sectionId: topics.sectionId,
            slug: topics.slug,
            title: topics.title,
            tier: topics.tier,
            sortOrder: topics.sortOrder,
            status: userTopicProgress.status,
          })
          .from(topics)
          .innerJoin(modules, and(eq(modules.id, topics.moduleId), isNull(modules.archivedAt)))
          .innerJoin(sections, and(eq(sections.id, topics.sectionId), isNull(sections.archivedAt)))
          .leftJoin(
            userTopicProgress,
            and(eq(userTopicProgress.topicId, topics.id), eq(userTopicProgress.userId, userId)),
          )
          .where(isNull(topics.archivedAt))
          .orderBy(asc(topics.sortOrder)),
        db
          .select({
            moduleId: doneWhenItems.moduleId,
            total: count(doneWhenItems.id),
            done: count(doneWhenChecks.itemId),
          })
          .from(doneWhenItems)
          .leftJoin(
            doneWhenChecks,
            and(eq(doneWhenChecks.itemId, doneWhenItems.id), eq(doneWhenChecks.userId, userId)),
          )
          .where(isNull(doneWhenItems.archivedAt))
          .groupBy(doneWhenItems.moduleId),
      ]);

      return {
        modules: modRows,
        sections: secRows,
        topics: topicRows.map((row) => ({ ...row, status: row.status ?? "not_started" })),
        doneWhen: dwRows,
      };
    },

    async findModule(_userId, moduleId) {
      const [row] = await db
        .select({
          id: modules.id,
          number: modules.number,
          title: modules.title,
          sortOrder: modules.sortOrder,
        })
        .from(modules)
        .where(and(eq(modules.id, moduleId), isNull(modules.archivedAt)));
      return row;
    },

    async listModuleTopics(userId, moduleId) {
      const rows = await db
        .select({
          id: topics.id,
          moduleId: topics.moduleId,
          sectionId: topics.sectionId,
          slug: topics.slug,
          title: topics.title,
          tier: topics.tier,
          sortOrder: topics.sortOrder,
          status: userTopicProgress.status,
        })
        .from(topics)
        .leftJoin(
          userTopicProgress,
          and(eq(userTopicProgress.topicId, topics.id), eq(userTopicProgress.userId, userId)),
        )
        .where(and(eq(topics.moduleId, moduleId), isNull(topics.archivedAt)))
        .orderBy(asc(topics.sortOrder));

      return rows.map((row) => ({ ...row, status: row.status ?? "not_started" }));
    },

    async listModuleDoneWhen(userId, moduleId) {
      return db
        .select({
          id: doneWhenItems.id,
          moduleId: doneWhenItems.moduleId,
          slug: doneWhenItems.slug,
          text: doneWhenItems.text,
          sortOrder: doneWhenItems.sortOrder,
          passedAt: doneWhenChecks.passedAt,
        })
        .from(doneWhenItems)
        .leftJoin(
          doneWhenChecks,
          and(eq(doneWhenChecks.itemId, doneWhenItems.id), eq(doneWhenChecks.userId, userId)),
        )
        .where(and(eq(doneWhenItems.moduleId, moduleId), isNull(doneWhenItems.archivedAt)))
        .orderBy(asc(doneWhenItems.sortOrder));
    },

    async findActiveDoneWhenItem(itemId) {
      const [row] = await db
        .select({ id: doneWhenItems.id })
        .from(doneWhenItems)
        .innerJoin(modules, and(eq(modules.id, doneWhenItems.moduleId), isNull(modules.archivedAt)))
        .where(and(eq(doneWhenItems.id, itemId), isNull(doneWhenItems.archivedAt)));
      return row;
    },

    async setDoneWhenCheck(userId, itemId, passed, now) {
      if (!passed) {
        await db
          .delete(doneWhenChecks)
          .where(and(eq(doneWhenChecks.userId, userId), eq(doneWhenChecks.itemId, itemId)));
        return null;
      }

      // Preserve the original passed date if already ticked.
      await db
        .insert(doneWhenChecks)
        .values({ userId, itemId, passedAt: now })
        .onConflictDoNothing();
      const [row] = await db
        .select({ passedAt: doneWhenChecks.passedAt })
        .from(doneWhenChecks)
        .where(and(eq(doneWhenChecks.userId, userId), eq(doneWhenChecks.itemId, itemId)));
      return row?.passedAt ?? now;
    },

    async findActiveTopic(userId, topicId) {
      const [row] = await db
        .select({
          id: topics.id,
          slug: topics.slug,
          title: topics.title,
          tier: topics.tier,
          status: userTopicProgress.status,
          moduleId: modules.id,
          moduleNumber: modules.number,
          moduleTitle: modules.title,
          sectionId: sections.id,
          sectionNumber: sections.number,
          sectionTitle: sections.title,
        })
        .from(topics)
        .innerJoin(modules, and(eq(modules.id, topics.moduleId), isNull(modules.archivedAt)))
        .innerJoin(sections, and(eq(sections.id, topics.sectionId), isNull(sections.archivedAt)))
        .leftJoin(
          userTopicProgress,
          and(eq(userTopicProgress.topicId, topics.id), eq(userTopicProgress.userId, userId)),
        )
        .where(and(eq(topics.id, topicId), isNull(topics.archivedAt)));

      if (!row) return undefined;
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        tier: row.tier,
        status: row.status ?? "not_started",
        module: { id: row.moduleId, number: row.moduleNumber, title: row.moduleTitle },
        section: { id: row.sectionId, number: row.sectionNumber, title: row.sectionTitle },
      };
    },

    async setTopicStatus(userId, topicId, status) {
      if (status === "not_started") {
        await db
          .delete(userTopicProgress)
          .where(and(eq(userTopicProgress.userId, userId), eq(userTopicProgress.topicId, topicId)));
        return;
      }
      await db
        .insert(userTopicProgress)
        .values({ userId, topicId, status })
        .onConflictDoUpdate({
          target: [userTopicProgress.userId, userTopicProgress.topicId],
          set: { status },
        });
    },

    async findTopicNote(userId, topicId) {
      const [row] = await db
        .select({ bodyMd: notes.bodyMd, updatedAt: notes.updatedAt })
        .from(notes)
        .where(and(eq(notes.userId, userId), eq(notes.topicId, topicId)));
      return row;
    },

    async upsertTopicNote(userId, topicId, bodyMd, now) {
      if (bodyMd.trim().length === 0) {
        await db.delete(notes).where(and(eq(notes.userId, userId), eq(notes.topicId, topicId)));
        return null;
      }
      const [row] = await db
        .insert(notes)
        .values({ userId, topicId, bodyMd, createdAt: now, updatedAt: now })
        .onConflictDoUpdate({
          target: [notes.userId, notes.topicId],
          set: { bodyMd, updatedAt: now },
        })
        .returning({ bodyMd: notes.bodyMd, updatedAt: notes.updatedAt });
      return row ?? { bodyMd, updatedAt: now };
    },

    async listTopicSessions(userId, topicId) {
      const rows = await db
        .select({
          id: studySessions.id,
          topicId: studySessions.topicId,
          topicTitle: topics.title,
          sectionNumber: sections.number,
          startedAt: studySessions.startedAt,
          endedAt: studySessions.endedAt,
          note: studySessions.note,
        })
        .from(studySessions)
        .innerJoin(topics, eq(topics.id, studySessions.topicId))
        .innerJoin(sections, eq(sections.id, topics.sectionId))
        .where(
          and(
            eq(studySessions.userId, userId),
            eq(studySessions.topicId, topicId),
            isNotNull(studySessions.endedAt),
          ),
        )
        .orderBy(desc(studySessions.startedAt), desc(studySessions.id));

      return rows.flatMap((row) => (row.endedAt ? [{ ...row, endedAt: row.endedAt }] : []));
    },

    async listTopicProblems(userId, topicId) {
      const latest = db
        .selectDistinctOn([problemAttempts.problemId], {
          problemId: problemAttempts.problemId,
          attemptedOn: problemAttempts.attemptedOn,
          solvedWithoutHelp: problemAttempts.solvedWithoutHelp,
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

      return db
        .select({
          id: problems.id,
          title: problems.title,
          difficulty: problems.difficulty,
          attemptCount: counts.total,
          lastAttemptedOn: latest.attemptedOn,
          lastSolvedWithoutHelp: latest.solvedWithoutHelp,
        })
        .from(problems)
        .innerJoin(problemTopics, eq(problemTopics.problemId, problems.id))
        .innerJoin(latest, eq(latest.problemId, problems.id))
        .innerJoin(counts, eq(counts.problemId, problems.id))
        .where(and(eq(problems.userId, userId), eq(problemTopics.topicId, topicId)))
        .orderBy(desc(latest.attemptedOn), desc(problems.title));
    },
  };
}
