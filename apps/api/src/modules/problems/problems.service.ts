// The problem log's rules (spec PROB-1 to PROB-4). No Fastify and no SQL in here: the database
// comes in as `repository`, so these rules are tested without one.
import {
  DaySchema,
  type AttemptFields,
  type LogProblem,
  type Pattern,
  type ProblemDetail,
  type ProblemFields,
  type ProblemFormOptions,
  type ProblemList,
  type ProblemListItem,
  type ProblemListQuery,
  type ProblemMatchQuery,
} from "@skillforge/shared";
import { z } from "zod";
import { calendarDay } from "../../lib/calendar-day.ts";
import { NotFoundError, ValidationError } from "../../lib/errors.ts";
import { normalizeTitle, normalizeUrl } from "./normalize.ts";

export const PROBLEMS_PER_PAGE = 50;

/** Problem fields as they are stored. */
export interface ProblemRecord extends ProblemFields {
  normalizedUrl: string | null;
  normalizedTitle: string;
}

/** Where a page ended: the sort values of its last row. */
export interface ListPosition {
  day: string;
  /** ISO 8601 in UTC, with microseconds. */
  loggedAt: string;
  id: string;
}

export interface ListFilters extends Omit<ProblemListQuery, "cursor"> {
  after: ListPosition | null;
  limit: number;
}

export interface ProblemsRepository {
  findTimezone(userId: string): Promise<string | undefined>;
  listPatterns(): Promise<Pattern[]>;
  findIdByUrl(userId: string, normalizedUrl: string): Promise<string | undefined>;
  findIdByTitle(
    userId: string,
    normalizedTitle: string,
    options: { onlyWithoutLink: boolean },
  ): Promise<string | undefined>;
  findDetail(userId: string, id: string): Promise<ProblemDetail | undefined>;
  list(
    userId: string,
    filters: ListFilters,
  ): Promise<{ item: ProblemListItem; position: ListPosition }[]>;
  /** Saves the problem (updating `existingId` if given) and its new attempt, all or nothing. */
  saveWithAttempt(
    userId: string,
    existingId: string | undefined,
    problem: ProblemRecord,
    attempt: AttemptFields,
  ): Promise<string>;
  update(userId: string, id: string, problem: ProblemRecord): Promise<boolean>;
  remove(userId: string, id: string): Promise<boolean>;
  updateAttempt(userId: string, id: string, attempt: AttemptFields): Promise<boolean>;
  removeAttempt(userId: string, id: string): Promise<{ problemDeleted: boolean } | undefined>;
}

const PositionSchema = z.object({
  day: DaySchema,
  // Strict on purpose: Date.parse accepts "1" and 31 February, which Postgres refuses.
  loggedAt: z.iso.datetime().refine((time) => DaySchema.safeParse(time.slice(0, 10)).success),
  id: z.uuid(),
});

/** The cursor is the position as JSON in base64url: one opaque string for clients. */
function encodeCursor(position: ListPosition): string {
  return Buffer.from(JSON.stringify(position)).toString("base64url");
}

function decodeCursor(cursor: string): ListPosition {
  try {
    return PositionSchema.parse(JSON.parse(Buffer.from(cursor, "base64url").toString()));
  } catch {
    throw new ValidationError("This page link is no longer valid");
  }
}

function toRecord(fields: ProblemFields): ProblemRecord {
  return {
    title: fields.title,
    url: fields.url,
    difficulty: fields.difficulty,
    patternIds: fields.patternIds,
    summary: fields.summary === "" ? null : fields.summary,
    normalizedUrl: fields.url === null ? null : normalizeUrl(fields.url),
    normalizedTitle: normalizeTitle(fields.title),
  };
}

export function createProblemsService(repository: ProblemsRepository, now: () => Date) {
  async function today(userId: string): Promise<string> {
    const timezone = await repository.findTimezone(userId);
    if (timezone === undefined) throw new NotFoundError("User not found. Run pnpm db:seed.");
    return calendarDay(now(), timezone);
  }

  async function checkDate(userId: string, { attemptedOn }: AttemptFields): Promise<void> {
    if (attemptedOn > (await today(userId))) {
      const message = "The date can't be in the future";
      throw new ValidationError(message, [{ field: "body.attemptedOn", message }]);
    }
  }

  async function checkPatterns({ patternIds }: ProblemFields): Promise<void> {
    const known = new Set((await repository.listPatterns()).map((p) => p.id));
    if (!patternIds.every((id) => known.has(id))) {
      const message = "Choose patterns from the list";
      throw new ValidationError(message, [{ field: "body.patternIds", message }]);
    }
  }

  /** PROB-2: is this problem already logged? */
  async function findExistingId(userId: string, url: string | null, title: string) {
    const normalizedTitle = normalizeTitle(title);
    if (url === null) {
      if (normalizedTitle === "") return undefined;
      return repository.findIdByTitle(userId, normalizedTitle, { onlyWithoutLink: false });
    }
    const sameLink = await repository.findIdByUrl(userId, normalizeUrl(url));
    if (sameLink !== undefined || normalizedTitle === "") return sameLink;
    // Logged earlier without a link: same problem, and it gets the link now. A problem with a
    // *different* link stays separate, even when the titles are equal.
    return repository.findIdByTitle(userId, normalizedTitle, { onlyWithoutLink: true });
  }

  async function getDetail(userId: string, id: string): Promise<ProblemDetail> {
    const problem = await repository.findDetail(userId, id);
    if (!problem) throw new NotFoundError("Problem not found");
    return problem;
  }

  return {
    async formOptions(userId: string): Promise<ProblemFormOptions> {
      return { patterns: await repository.listPatterns(), today: await today(userId) };
    },

    async list(userId: string, query: ProblemListQuery): Promise<ProblemList> {
      const { cursor, ...filters } = query;
      // One extra row tells us whether there is a next page.
      const rows = await repository.list(userId, {
        ...filters,
        after: cursor === undefined ? null : decodeCursor(cursor),
        limit: PROBLEMS_PER_PAGE + 1,
      });
      const page = rows.slice(0, PROBLEMS_PER_PAGE);
      const last = page.at(-1);
      return {
        items: page.map((row) => row.item),
        nextCursor: rows.length > page.length && last ? encodeCursor(last.position) : null,
      };
    },

    /** For the form: finds the problem while you type. An unfinished link is not an error. */
    async match(userId: string, { url, title }: ProblemMatchQuery): Promise<ProblemDetail | null> {
      const usableUrl = url !== undefined && URL.canParse(url) ? url : null;
      const id = await findExistingId(userId, usableUrl, title ?? "");
      return id === undefined ? null : getDetail(userId, id);
    },

    get: getDetail,

    async log(userId: string, input: LogProblem): Promise<ProblemDetail> {
      await checkDate(userId, input);
      await checkPatterns(input);
      const record = toRecord(input);
      const existingId = await findExistingId(userId, input.url, input.title);

      if (existingId !== undefined) {
        // Blank means "not entered" here, so keep what is stored. Clearing is done by editing.
        const existing = await getDetail(userId, existingId);
        record.summary ??= existing.summary;
        if (record.url === null && existing.url !== null) {
          record.url = existing.url;
          record.normalizedUrl = normalizeUrl(existing.url);
        }
      }

      const { attemptedOn, solvedWithoutHelp } = input;
      const id = await repository.saveWithAttempt(userId, existingId, record, {
        attemptedOn,
        solvedWithoutHelp,
      });
      return getDetail(userId, id);
    },

    async update(userId: string, id: string, fields: ProblemFields): Promise<ProblemDetail> {
      await checkPatterns(fields);
      if (!(await repository.update(userId, id, toRecord(fields)))) {
        throw new NotFoundError("Problem not found");
      }
      return getDetail(userId, id);
    },

    async remove(userId: string, id: string): Promise<void> {
      if (!(await repository.remove(userId, id))) throw new NotFoundError("Problem not found");
    },

    async updateAttempt(userId: string, id: string, attempt: AttemptFields): Promise<void> {
      await checkDate(userId, attempt);
      if (!(await repository.updateAttempt(userId, id, attempt))) {
        throw new NotFoundError("Attempt not found");
      }
    },

    async removeAttempt(userId: string, id: string): Promise<{ problemDeleted: boolean }> {
      const result = await repository.removeAttempt(userId, id);
      if (!result) throw new NotFoundError("Attempt not found");
      return result;
    },
  };
}

export type ProblemsService = ReturnType<typeof createProblemsService>;
