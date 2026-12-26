// All SQL for study sessions & the live timer. Every user query filters by userId (spec SU-3).
import { and, asc, desc, eq, isNotNull, isNull, lt } from "drizzle-orm";
import type { Db } from "../../db/client.ts";
import { modules, sections, studySessions, topics, users } from "../../db/schema.ts";
import { ConflictError } from "../../lib/errors.ts";
import type {
  RawFinishedSession,
  RawRunningSession,
  StudySessionsRepository,
} from "./study-sessions.service.ts";

const UNIQUE_VIOLATION = "23505";

async function withSingleTimerCheck<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    if (cause instanceof Error && "code" in cause && cause.code === UNIQUE_VIOLATION) {
      throw new ConflictError("A timer is already running");
    }
    throw error;
  }
}

type TxOrDb = Db | Parameters<Parameters<Db["transaction"]>[0]>[0];

async function loadRunningById(
  client: TxOrDb,
  userId: string,
  id: string,
): Promise<RawRunningSession | undefined> {
  const [row] = await client
    .select({
      id: studySessions.id,
      topicId: studySessions.topicId,
      topicTitle: topics.title,
      sectionNumber: sections.number,
      startedAt: studySessions.startedAt,
    })
    .from(studySessions)
    .innerJoin(topics, eq(topics.id, studySessions.topicId))
    .innerJoin(sections, eq(sections.id, topics.sectionId))
    .where(and(eq(studySessions.userId, userId), eq(studySessions.id, id)));
  return row;
}

async function loadFinishedById(
  client: TxOrDb,
  userId: string,
  id: string,
): Promise<RawFinishedSession | undefined> {
  const [row] = await client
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
        eq(studySessions.id, id),
        isNotNull(studySessions.endedAt),
      ),
    );
  if (!row?.endedAt) return undefined;
  return { ...row, endedAt: row.endedAt };
}

export function createStudySessionsRepository(db: Db): StudySessionsRepository {
  return {
    async findTimezone(userId) {
      const [user] = await db
        .select({ timezone: users.timezone })
        .from(users)
        .where(eq(users.id, userId));
      return user?.timezone;
    },

    async listActiveTopics() {
      return db
        .select({
          id: topics.id,
          title: topics.title,
          sectionNumber: sections.number,
          moduleTitle: modules.title,
        })
        .from(topics)
        .innerJoin(sections, eq(sections.id, topics.sectionId))
        .innerJoin(modules, eq(modules.id, topics.moduleId))
        .where(and(isNull(topics.archivedAt), isNull(modules.archivedAt)))
        .orderBy(asc(modules.sortOrder), asc(topics.sortOrder));
    },

    async findActiveTopic(topicId) {
      const [row] = await db
        .select({
          id: topics.id,
          title: topics.title,
          sectionNumber: sections.number,
          moduleTitle: modules.title,
        })
        .from(topics)
        .innerJoin(sections, eq(sections.id, topics.sectionId))
        .innerJoin(modules, eq(modules.id, topics.moduleId))
        .where(and(eq(topics.id, topicId), isNull(topics.archivedAt), isNull(modules.archivedAt)));
      return row;
    },

    async findRunning(userId) {
      const [row] = await db
        .select({
          id: studySessions.id,
          topicId: studySessions.topicId,
          topicTitle: topics.title,
          sectionNumber: sections.number,
          startedAt: studySessions.startedAt,
        })
        .from(studySessions)
        .innerJoin(topics, eq(topics.id, studySessions.topicId))
        .innerJoin(sections, eq(sections.id, topics.sectionId))
        .where(and(eq(studySessions.userId, userId), isNull(studySessions.endedAt)));
      return row;
    },

    async startWithLock(userId, topicId, startedAt, onExistingRunning) {
      return withSingleTimerCheck(
        db.transaction(async (tx) => {
          // Lock any active row so two concurrent Start/Stop calls wait instead of colliding.
          const [locked] = await tx
            .select({ id: studySessions.id })
            .from(studySessions)
            .where(and(eq(studySessions.userId, userId), isNull(studySessions.endedAt)))
            .for("update");

          let previousOutcome: "none" | "saved" | "discarded" = "none";
          if (locked) {
            const existing = await loadRunningById(tx, userId, locked.id);
            if (existing) {
              const action = onExistingRunning(existing);
              if (action.kind === "discard") {
                await tx
                  .delete(studySessions)
                  .where(and(eq(studySessions.userId, userId), eq(studySessions.id, existing.id)));
                previousOutcome = "discarded";
              } else {
                await tx
                  .update(studySessions)
                  .set({ endedAt: action.endedAt })
                  .where(and(eq(studySessions.userId, userId), eq(studySessions.id, existing.id)));
                previousOutcome = "saved";
              }
            }
          }

          const [created] = await tx
            .insert(studySessions)
            .values({ userId, topicId, startedAt, endedAt: null, note: null })
            .returning({ id: studySessions.id });
          if (!created) throw new Error("Study session was not started");

          const session = await loadRunningById(tx, userId, created.id);
          if (!session) throw new Error("Study session could not be loaded");
          return { session, previousOutcome };
        }),
      );
    },

    async stopWithLock(userId, decide) {
      return db.transaction(async (tx) => {
        const [locked] = await tx
          .select({ id: studySessions.id })
          .from(studySessions)
          .where(and(eq(studySessions.userId, userId), isNull(studySessions.endedAt)))
          .for("update");
        if (!locked) return undefined;

        const existing = await loadRunningById(tx, userId, locked.id);
        if (!existing) return undefined;

        const action = decide(existing);
        if (action.kind === "discard") {
          await tx
            .delete(studySessions)
            .where(and(eq(studySessions.userId, userId), eq(studySessions.id, existing.id)));
          return { outcome: "discarded" as const };
        }

        await tx
          .update(studySessions)
          .set({
            endedAt: action.endedAt,
            ...(action.note === undefined ? {} : { note: action.note }),
          })
          .where(and(eq(studySessions.userId, userId), eq(studySessions.id, existing.id)));

        const saved = await loadFinishedById(tx, userId, existing.id);
        if (!saved) throw new Error("Stopped study session could not be loaded");
        return { outcome: "saved" as const, session: saved };
      });
    },

    async listFinished(userId, { topicId, beforeInstant }) {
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
            isNotNull(studySessions.endedAt),
            topicId ? eq(studySessions.topicId, topicId) : undefined,
            beforeInstant ? lt(studySessions.startedAt, beforeInstant) : undefined,
          ),
        )
        .orderBy(desc(studySessions.startedAt), desc(studySessions.id));

      return rows.flatMap((row) => (row.endedAt ? [{ ...row, endedAt: row.endedAt }] : []));
    },

    async createFinished(userId, fields) {
      const [created] = await db
        .insert(studySessions)
        .values({ userId, ...fields })
        .returning({ id: studySessions.id });
      if (!created) throw new Error("Study session was not saved");
      const saved = await loadFinishedById(db, userId, created.id);
      if (!saved) throw new Error("Study session could not be loaded");
      return saved;
    },

    async updateFinished(userId, id, fields) {
      const [updated] = await db
        .update(studySessions)
        .set(fields)
        .where(
          and(
            eq(studySessions.userId, userId),
            eq(studySessions.id, id),
            isNotNull(studySessions.endedAt),
          ),
        )
        .returning({ id: studySessions.id });
      if (!updated) return undefined;
      return loadFinishedById(db, userId, updated.id);
    },

    async remove(userId, id) {
      const deleted = await db
        .delete(studySessions)
        .where(and(eq(studySessions.userId, userId), eq(studySessions.id, id)))
        .returning({ id: studySessions.id });
      return deleted.length > 0;
    },
  };
}
