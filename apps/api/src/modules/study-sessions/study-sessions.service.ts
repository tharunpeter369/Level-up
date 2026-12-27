// Study sessions & live timer rules (spec STUDY-1 to STUDY-6). No Fastify and no SQL here:
// database access arrives through `repository`, so every rule is unit-tested in memory.
import {
  MAX_SESSION_MINUTES,
  MIN_SESSION_MINUTES,
  WEEKS_PER_PAGE,
  type CreateStudySession,
  type CurrentStudySession,
  type RunningStudySession,
  type StartStudySession,
  type StartStudySessionResponse,
  type StopStudySession,
  type StopStudySessionResponse,
  type StudySessionItem,
  type StudySessionList,
  type StudySessionListQuery,
  type StudySessionWeek,
  type StudyTopicOption,
  type UpdateStudySession,
} from "@skillforge/shared";
import { calendarDay } from "../../lib/calendar-day.ts";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors.ts";
import { mondayOfWeek, utcToZonedParts, zonedLocalToUtc } from "../../lib/timezone-time.ts";

const MINUTE_MS = 60_000;
const MAX_DURATION_MS = MAX_SESSION_MINUTES * MINUTE_MS;
const DEFAULT_MANUAL_START_TIME = "12:00";

export interface RawRunningSession {
  id: string;
  topicId: string;
  topicTitle: string;
  sectionNumber: string;
  startedAt: Date;
}

export interface RawFinishedSession extends RawRunningSession {
  endedAt: Date;
  note: string | null;
}

export type StopAction =
  { kind: "discard" } | { kind: "save"; endedAt: Date; note?: string | null };

export interface StudySessionsRepository {
  findTimezone(userId: string): Promise<string | undefined>;
  listActiveTopics(): Promise<StudyTopicOption[]>;
  findActiveTopic(topicId: string): Promise<StudyTopicOption | undefined>;
  findRunning(userId: string): Promise<RawRunningSession | undefined>;
  startWithLock(
    userId: string,
    topicId: string,
    startedAt: Date,
    onExistingRunning: (existing: RawRunningSession) => StopAction,
  ): Promise<{ session: RawRunningSession; previousOutcome: "none" | "saved" | "discarded" }>;
  stopWithLock(
    userId: string,
    decide: (existing: RawRunningSession) => StopAction,
  ): Promise<
    { outcome: "saved"; session: RawFinishedSession } | { outcome: "discarded" } | undefined
  >;
  listFinished(
    userId: string,
    filters: { topicId?: string; beforeInstant?: Date },
  ): Promise<RawFinishedSession[]>;
  createFinished(
    userId: string,
    fields: { topicId: string; startedAt: Date; endedAt: Date; note: string | null },
  ): Promise<RawFinishedSession>;
  updateFinished(
    userId: string,
    id: string,
    fields: { topicId: string; startedAt: Date; endedAt: Date; note: string | null },
  ): Promise<RawFinishedSession | undefined>;
  remove(userId: string, id: string): Promise<boolean>;
}

function toRunningDto(row: RawRunningSession): RunningStudySession {
  return {
    id: row.id,
    topicId: row.topicId,
    topicTitle: row.topicTitle,
    sectionNumber: row.sectionNumber,
    startedAt: row.startedAt.toISOString(),
  };
}

function toFinishedDto(row: RawFinishedSession, timeZone: string): StudySessionItem {
  const { date, time } = utcToZonedParts(row.startedAt, timeZone);
  const minutes = Math.round((row.endedAt.getTime() - row.startedAt.getTime()) / MINUTE_MS);
  return {
    id: row.id,
    topicId: row.topicId,
    topicTitle: row.topicTitle,
    sectionNumber: row.sectionNumber,
    startedAt: row.startedAt.toISOString(),
    endedAt: row.endedAt.toISOString(),
    minutes,
    localDate: date,
    localStartTime: time,
    note: row.note,
  };
}

function decideStop(
  existing: RawRunningSession,
  now: Date,
  override?: { minutes?: number; note?: string | null },
): StopAction {
  const elapsedMs = now.getTime() - existing.startedAt.getTime();
  if (override?.minutes !== undefined) {
    const endedAt = new Date(existing.startedAt.getTime() + override.minutes * MINUTE_MS);
    if (endedAt.getTime() > now.getTime()) {
      const message = "The duration can't end in the future";
      throw new ValidationError(message, [{ field: "body.minutes", message }]);
    }
    return { kind: "save", endedAt, note: override.note };
  }
  if (elapsedMs < MIN_SESSION_MINUTES * MINUTE_MS) return { kind: "discard" };
  if (elapsedMs > MAX_DURATION_MS) {
    const message =
      "This timer ran over 600 minutes. Enter the actual duration (1–600 minutes) to save it.";
    throw new ValidationError(message, [
      { field: "body.minutes", message: "Enter between 1 and 600 minutes" },
    ]);
  }
  const wholeMinutes = Math.floor(elapsedMs / MINUTE_MS);
  const endedAt = new Date(existing.startedAt.getTime() + wholeMinutes * MINUTE_MS);
  return { kind: "save", endedAt, note: override?.note };
}

export function createStudySessionsService(repository: StudySessionsRepository, now: () => Date) {
  async function requireTimezone(userId: string): Promise<string> {
    const timeZone = await repository.findTimezone(userId);
    if (timeZone === undefined) throw new NotFoundError("User not found. Run pnpm db:seed.");
    return timeZone;
  }

  async function requireActiveTopic(topicId: string): Promise<void> {
    const topic = await repository.findActiveTopic(topicId);
    if (!topic) {
      const message = "Choose a topic from the list";
      throw new ValidationError(message, [{ field: "body.topicId", message }]);
    }
  }

  function checkNotFutureDate(date: string, timeZone: string): void {
    if (date > calendarDay(now(), timeZone)) {
      const message = "The date can't be in the future";
      throw new ValidationError(message, [{ field: "body.date", message }]);
    }
  }

  return {
    async formOptions(userId: string) {
      const [topics, timezone] = await Promise.all([
        repository.listActiveTopics(),
        requireTimezone(userId),
      ]);
      return { topics, today: calendarDay(now(), timezone), timezone };
    },

    async current(userId: string): Promise<CurrentStudySession> {
      const [session, timezone] = await Promise.all([
        repository.findRunning(userId),
        requireTimezone(userId),
      ]);
      return { session: session ? toRunningDto(session) : null, timezone };
    },

    async start(userId: string, input: StartStudySession): Promise<StartStudySessionResponse> {
      await requireTimezone(userId);
      await requireActiveTopic(input.topicId);
      const startedAt = now();

      const result = await repository.startWithLock(
        userId,
        input.topicId,
        startedAt,
        (existing) => {
          if (!input.stopCurrent) {
            throw new ConflictError("A timer is already running");
          }
          return decideStop(existing, startedAt);
        },
      );

      return {
        session: toRunningDto(result.session),
        previousOutcome: result.previousOutcome,
      };
    },

    async stop(userId: string, input: StopStudySession): Promise<StopStudySessionResponse> {
      const timezone = await requireTimezone(userId);
      const stoppedAt = now();

      const result = await repository.stopWithLock(userId, (existing) =>
        decideStop(existing, stoppedAt, input),
      );
      if (!result) throw new NotFoundError("No timer is running");
      if (result.outcome === "discarded") return { outcome: "discarded", session: null };
      return { outcome: "saved", session: toFinishedDto(result.session, timezone) };
    },

    async list(userId: string, query: StudySessionListQuery): Promise<StudySessionList> {
      const timezone = await requireTimezone(userId);
      const beforeInstant = query.beforeWeek
        ? zonedLocalToUtc(query.beforeWeek, "00:00", timezone)
        : undefined;

      const rows = await repository.listFinished(userId, {
        topicId: query.topicId,
        beforeInstant,
      });

      // Group finished sessions by Monday-start week in the user's timezone (STUDY-6).
      const byWeek = new Map<string, StudySessionItem[]>();
      for (const row of rows) {
        const item = toFinishedDto(row, timezone);
        const weekStart = mondayOfWeek(item.localDate);
        const bucket = byWeek.get(weekStart) ?? [];
        bucket.push(item);
        byWeek.set(weekStart, bucket);
      }

      const sortedStarts = [...byWeek.keys()].sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
      const pageStarts = sortedStarts.slice(0, WEEKS_PER_PAGE);
      const hasMore = sortedStarts.length > WEEKS_PER_PAGE;

      const weeks: StudySessionWeek[] = pageStarts.map((weekStart) => {
        const sessions = byWeek.get(weekStart) ?? [];
        const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
        return { weekStart, totalMinutes, sessions };
      });

      return {
        weeks,
        nextBeforeWeek: hasMore ? (pageStarts.at(-1) ?? null) : null,
        timezone,
      };
    },

    async create(userId: string, input: CreateStudySession): Promise<StudySessionItem> {
      const timezone = await requireTimezone(userId);
      await requireActiveTopic(input.topicId);
      checkNotFutureDate(input.date, timezone);

      const startedAt = zonedLocalToUtc(
        input.date,
        input.startTime ?? DEFAULT_MANUAL_START_TIME,
        timezone,
      );
      const endedAt = new Date(startedAt.getTime() + input.minutes * MINUTE_MS);
      const note = input.note === "" ? null : input.note;

      const saved = await repository.createFinished(userId, {
        topicId: input.topicId,
        startedAt,
        endedAt,
        note,
      });
      return toFinishedDto(saved, timezone);
    },

    async update(userId: string, id: string, input: UpdateStudySession): Promise<StudySessionItem> {
      const timezone = await requireTimezone(userId);
      await requireActiveTopic(input.topicId);
      checkNotFutureDate(input.date, timezone);

      const startedAt = zonedLocalToUtc(input.date, input.startTime, timezone);
      const endedAt = new Date(startedAt.getTime() + input.minutes * MINUTE_MS);
      const note = input.note === "" ? null : input.note;

      const saved = await repository.updateFinished(userId, id, {
        topicId: input.topicId,
        startedAt,
        endedAt,
        note,
      });
      if (!saved) throw new NotFoundError("Study session not found");
      return toFinishedDto(saved, timezone);
    },

    async remove(userId: string, id: string): Promise<void> {
      if (!(await repository.remove(userId, id))) {
        throw new NotFoundError("Study session not found");
      }
    },
  };
}

export type StudySessionsService = ReturnType<typeof createStudySessionsService>;
