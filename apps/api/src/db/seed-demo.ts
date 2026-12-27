// Demo-data generator for performance checks (spec DASH-7).
// NEVER run against real user data: creates 1,000 problems and 2,000 study sessions.
import type { Difficulty } from "@skillforge/shared";
import { and, asc, eq, isNull } from "drizzle-orm";
import type { Db } from "./client.ts";
import {
  problemAttempts,
  problems,
  problemTopics,
  sections,
  studySessions,
  topics,
} from "./schema.ts";
import { addDays, utcToZonedParts, zonedLocalToUtc } from "../lib/timezone-time.ts";

export const DEMO_PROBLEM_COUNT = 1_000;
export const DEMO_SESSION_COUNT = 2_000;
const BATCH_SIZE = 250;
const PATTERN_SECTION = "2.2";

const SESSION_DURATIONS = [15, 25, 30, 45, 50, 60, 75, 90, 120, 150, 180] as const;

export interface DemoProblemDraft {
  title: string;
  url: string;
  normalizedUrl: string;
  normalizedTitle: string;
  difficulty: Difficulty;
  summary: string | null;
  patternIds: string[];
  attempts: { attemptedOn: string; solvedWithoutHelp: boolean }[];
}

export interface DemoSessionDraft {
  topicId: string;
  startedAt: Date;
  endedAt: Date;
  note: string | null;
}

/** Deterministic PRNG (mulberry32) so demo datasets are reproducible across runs. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Refuses unsafe demo seeding runs (production or missing explicit confirmation). */
export function assertDemoSeedAllowed(args: string[], nodeEnv: string | undefined): void {
  if (nodeEnv === "production") {
    throw new Error("Refusing to run demo seed when NODE_ENV=production.");
  }
  const confirmed =
    args.includes("--confirm-demo") || process.env.SKILLFORGE_ALLOW_DEMO_SEED === "1";
  if (!confirmed) {
    throw new Error(
      "Demo seed inserts 1,000 problems and 2,000 sessions. Re-run with `--confirm-demo` (never run on real data).",
    );
  }
}

export function buildDemoProblems({
  patternIds,
  today,
  count = DEMO_PROBLEM_COUNT,
  seed = 42,
}: {
  patternIds: string[];
  today: string;
  count?: number;
  seed?: number;
}): DemoProblemDraft[] {
  if (patternIds.length === 0) {
    throw new Error("No Module 2.2 pattern topics found. Run `pnpm db:seed` first.");
  }
  const rand = createRng(seed);
  const drafts: DemoProblemDraft[] = [];

  for (let i = 1; i <= count; i++) {
    const difficultyRoll = rand();
    const difficulty: Difficulty =
      difficultyRoll < 0.35 ? "easy" : difficultyRoll < 0.8 ? "medium" : "hard";

    // Skew pattern selection slightly so some patterns have many problems and others stay light.
    const primaryIndex = Math.floor(Math.pow(rand(), 1.5) * patternIds.length);
    const chosen = new Set<string>();
    const firstId = patternIds[primaryIndex] ?? patternIds[0];
    if (firstId) chosen.add(firstId);

    const extraPatterns = patternIds.length > 1 && rand() < 0.4 ? (rand() < 0.25 ? 2 : 1) : 0;
    for (let p = 0; p < extraPatterns; p++) {
      const idx = Math.floor(rand() * patternIds.length);
      const id = patternIds[idx];
      if (id) chosen.add(id);
    }

    const attemptCount = rand() < 0.65 ? 1 : rand() < 0.75 ? 2 : 3;
    const attempts: DemoProblemDraft["attempts"] = [];
    for (let a = 0; a < attemptCount; a++) {
      const daysAgo = Math.floor(rand() * 90);
      attempts.push({
        attemptedOn: addDays(today, -daysAgo),
        solvedWithoutHelp:
          rand() < (difficulty === "easy" ? 0.8 : difficulty === "medium" ? 0.55 : 0.3),
      });
    }

    const slug = `demo-problem-${String(i).padStart(4, "0")}`;
    const title = `Demo Problem ${String(i).padStart(4, "0")}`;
    const url = `https://leetcode.com/problems/${slug}`;
    drafts.push({
      title,
      url,
      normalizedUrl: url,
      normalizedTitle: title.toLowerCase(),
      difficulty,
      summary: i % 3 === 0 ? `Synthetic practice summary for problem ${String(i)}.` : null,
      patternIds: [...chosen],
      attempts,
    });
  }

  return drafts;
}

export function buildDemoSessions({
  topicIds,
  now,
  timezone,
  count = DEMO_SESSION_COUNT,
  seed = 101,
}: {
  topicIds: string[];
  now: Date;
  timezone: string;
  count?: number;
  seed?: number;
}): DemoSessionDraft[] {
  if (topicIds.length === 0) {
    throw new Error("No active topics found. Run `pnpm db:seed` first.");
  }
  const rand = createRng(seed);
  const { date: today } = utcToZonedParts(now, timezone);
  const drafts: DemoSessionDraft[] = [];

  for (let i = 1; i <= count; i++) {
    const topicId = topicIds[Math.floor(rand() * topicIds.length)] ?? topicIds[0];
    if (!topicId) continue;

    const daysAgo = 1 + Math.floor(rand() * 42);
    const localDate = addDays(today, -daysAgo);
    const hour = 6 + Math.floor(rand() * 14);
    const minute = Math.floor(rand() * 4) * 15;
    const localTime = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    const startedAt = zonedLocalToUtc(localDate, localTime, timezone);
    const durationMin = SESSION_DURATIONS[Math.floor(rand() * SESSION_DURATIONS.length)] ?? 45;
    const endedAt = new Date(startedAt.getTime() + durationMin * 60_000);

    drafts.push({
      topicId,
      startedAt,
      endedAt,
      note: i % 5 === 0 ? `Demo study session #${String(i)}` : null,
    });
  }

  return drafts;
}

function chunks<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}

export async function seedDemoData(
  db: Db,
  { userId, timezone, now }: { userId: string; timezone: string; now: Date },
): Promise<{ problemsInserted: number; attemptsInserted: number; sessionsInserted: number }> {
  const patternRows = await db
    .select({ id: topics.id })
    .from(topics)
    .innerJoin(sections, eq(sections.id, topics.sectionId))
    .where(and(eq(sections.number, PATTERN_SECTION), isNull(topics.archivedAt)))
    .orderBy(asc(topics.sortOrder));

  const topicRows = await db
    .select({ id: topics.id })
    .from(topics)
    .where(isNull(topics.archivedAt))
    .orderBy(asc(topics.sortOrder));

  const { date: today } = utcToZonedParts(now, timezone);
  const problemDrafts = buildDemoProblems({
    patternIds: patternRows.map((row) => row.id),
    today,
  });
  const sessionDrafts = buildDemoSessions({
    topicIds: topicRows.map((row) => row.id),
    now,
    timezone,
  });

  let problemsInserted = 0;
  let attemptsInserted = 0;
  let sessionsInserted = 0;

  await db.transaction(async (tx) => {
    for (const batch of chunks(problemDrafts, BATCH_SIZE)) {
      const inserted = await tx
        .insert(problems)
        .values(
          batch.map((p) => ({
            userId,
            title: p.title,
            url: p.url,
            normalizedUrl: p.normalizedUrl,
            normalizedTitle: p.normalizedTitle,
            difficulty: p.difficulty,
            summary: p.summary,
          })),
        )
        .onConflictDoNothing({ target: [problems.userId, problems.normalizedUrl] })
        .returning({ id: problems.id, normalizedUrl: problems.normalizedUrl });

      const idByUrl = new Map(inserted.map((row) => [row.normalizedUrl, row.id]));
      problemsInserted += inserted.length;

      const linkRows: { problemId: string; topicId: string }[] = [];
      const attemptRows: {
        userId: string;
        problemId: string;
        attemptedOn: string;
        solvedWithoutHelp: boolean;
      }[] = [];

      for (const draft of batch) {
        const problemId = idByUrl.get(draft.normalizedUrl);
        if (!problemId) continue;
        for (const topicId of draft.patternIds) {
          linkRows.push({ problemId, topicId });
        }
        for (const attempt of draft.attempts) {
          attemptRows.push({ userId, problemId, ...attempt });
        }
      }

      if (linkRows.length > 0) {
        await tx.insert(problemTopics).values(linkRows).onConflictDoNothing();
      }
      if (attemptRows.length > 0) {
        await tx.insert(problemAttempts).values(attemptRows);
        attemptsInserted += attemptRows.length;
      }
    }

    for (const batch of chunks(sessionDrafts, BATCH_SIZE)) {
      await tx.insert(studySessions).values(
        batch.map((s) => ({
          userId,
          topicId: s.topicId,
          startedAt: s.startedAt,
          endedAt: s.endedAt,
          note: s.note,
        })),
      );
      sessionsInserted += batch.length;
    }
  });

  return { problemsInserted, attemptsInserted, sessionsInserted };
}
