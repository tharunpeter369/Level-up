import type { StudyTopicOption } from "@skillforge/shared";
import { describe, expect, it } from "vitest";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors.ts";
import {
  createStudySessionsService,
  type RawFinishedSession,
  type RawRunningSession,
  type StudySessionsRepository,
} from "./study-sessions.service.ts";

const USER_ID = "00000000-0000-4000-8000-000000000001";
const TOPIC: StudyTopicOption = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Two pointers",
  sectionNumber: "2.2",
  moduleTitle: "DSA",
};
const SECOND_TOPIC: StudyTopicOption = {
  id: "22222222-2222-4222-8222-222222222222",
  title: "Sliding window",
  sectionNumber: "2.2",
  moduleTitle: "DSA",
};

function makeFakeRepo(initialRunning?: RawRunningSession, finished: RawFinishedSession[] = []) {
  let running = initialRunning;
  const rows = [...finished];
  let seq = 1;

  const repo: StudySessionsRepository = {
    async findTimezone() {
      return "Asia/Kolkata";
    },
    async listActiveTopics() {
      return [TOPIC, SECOND_TOPIC];
    },
    async findActiveTopic(id) {
      return [TOPIC, SECOND_TOPIC].find((t) => t.id === id);
    },
    async findRunning() {
      return running;
    },
    async startWithLock(_userId, topicId, startedAt, onExisting) {
      let previousOutcome: "none" | "saved" | "discarded" = "none";
      if (running) {
        const action = onExisting(running);
        if (action.kind === "discard") {
          running = undefined;
          previousOutcome = "discarded";
        } else {
          rows.push({ ...running, endedAt: action.endedAt, note: null });
          running = undefined;
          previousOutcome = "saved";
        }
      }
      const topic = topicId === TOPIC.id ? TOPIC : SECOND_TOPIC;
      running = {
        id: `session-${String(seq++)}`,
        topicId: topic.id,
        topicTitle: topic.title,
        sectionNumber: topic.sectionNumber,
        startedAt,
      };
      return { session: running, previousOutcome };
    },
    async stopWithLock(_userId, decide) {
      if (!running) return undefined;
      const action = decide(running);
      if (action.kind === "discard") {
        running = undefined;
        return { outcome: "discarded" };
      }
      const saved: RawFinishedSession = {
        ...running,
        endedAt: action.endedAt,
        note: action.note ?? null,
      };
      rows.push(saved);
      running = undefined;
      return { outcome: "saved", session: saved };
    },
    async listFinished() {
      return [...rows].sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
    },
    async createFinished(_userId, fields) {
      const topic = fields.topicId === TOPIC.id ? TOPIC : SECOND_TOPIC;
      const saved: RawFinishedSession = {
        id: `session-${String(seq++)}`,
        topicId: topic.id,
        topicTitle: topic.title,
        sectionNumber: topic.sectionNumber,
        startedAt: fields.startedAt,
        endedAt: fields.endedAt,
        note: fields.note,
      };
      rows.push(saved);
      return saved;
    },
    async updateFinished(_userId, id, fields) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) return undefined;
      const topic = fields.topicId === TOPIC.id ? TOPIC : SECOND_TOPIC;
      const saved: RawFinishedSession = {
        id,
        topicId: topic.id,
        topicTitle: topic.title,
        sectionNumber: topic.sectionNumber,
        startedAt: fields.startedAt,
        endedAt: fields.endedAt,
        note: fields.note,
      };
      rows[idx] = saved;
      return saved;
    },
    async remove(_userId, id) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) return false;
      rows.splice(idx, 1);
      return true;
    },
  };

  return { repo, rows, getRunning: () => running };
}

describe("study-sessions service", () => {
  it("throws ConflictError when starting a second timer without stopCurrent", async () => {
    const now = new Date("2026-12-26T10:00:00.000Z");
    const { repo } = makeFakeRepo({
      id: "run-1",
      topicId: TOPIC.id,
      topicTitle: TOPIC.title,
      sectionNumber: "2.2",
      startedAt: new Date("2026-12-26T09:40:00.000Z"),
    });
    const service = createStudySessionsService(repo, () => now);

    await expect(service.start(USER_ID, { topicId: SECOND_TOPIC.id })).rejects.toThrow(
      ConflictError,
    );
  });

  it("saves the running timer and starts a new one when stopCurrent is true", async () => {
    const now = new Date("2026-12-26T10:00:00.000Z");
    const { repo, rows } = makeFakeRepo({
      id: "run-1",
      topicId: TOPIC.id,
      topicTitle: TOPIC.title,
      sectionNumber: "2.2",
      startedAt: new Date("2026-12-26T09:35:00.000Z"),
    });
    const service = createStudySessionsService(repo, () => now);

    const started = await service.start(USER_ID, { topicId: SECOND_TOPIC.id, stopCurrent: true });
    expect(started.previousOutcome).toBe("saved");
    expect(started.session.topicId).toBe(SECOND_TOPIC.id);
    expect(rows).toHaveLength(1);
  });

  it("discards a timer stopped under 1 minute", async () => {
    const now = new Date("2026-12-26T10:00:45.000Z");
    const { repo, rows, getRunning } = makeFakeRepo({
      id: "run-1",
      topicId: TOPIC.id,
      topicTitle: TOPIC.title,
      sectionNumber: "2.2",
      startedAt: new Date("2026-12-26T10:00:00.000Z"),
    });
    const service = createStudySessionsService(repo, () => now);

    const stopped = await service.stop(USER_ID, {});
    expect(stopped).toEqual({ outcome: "discarded", session: null });
    expect(rows).toHaveLength(0);
    expect(getRunning()).toBeUndefined();
  });

  it("requires manual duration when a timer ran past 600 minutes, and saves once fixed", async () => {
    const now = new Date("2026-12-26T22:00:00.000Z");
    const { repo } = makeFakeRepo({
      id: "run-1",
      topicId: TOPIC.id,
      topicTitle: TOPIC.title,
      sectionNumber: "2.2",
      startedAt: new Date("2026-12-26T10:00:00.000Z"), // 720 minutes
    });
    const service = createStudySessionsService(repo, () => now);

    await expect(service.stop(USER_ID, {})).rejects.toThrow(ValidationError);
    const fixed = await service.stop(USER_ID, { minutes: 90, note: "Forgot to pause" });
    expect(fixed.outcome).toBe("saved");
    expect(fixed.session?.minutes).toBe(90);
    expect(fixed.session?.note).toBe("Forgot to pause");
  });

  it("rejects stopping with a manual duration that ends in the future", async () => {
    const now = new Date("2026-12-26T10:05:00.000Z");
    const { repo } = makeFakeRepo({
      id: "run-1",
      topicId: TOPIC.id,
      topicTitle: TOPIC.title,
      sectionNumber: "2.2",
      startedAt: new Date("2026-12-26T10:00:00.000Z"),
    });
    const service = createStudySessionsService(repo, () => now);

    await expect(service.stop(USER_ID, { minutes: 30 })).rejects.toThrow(ValidationError);
  });

  it("throws NotFoundError when stopping with no timer running", async () => {
    const service = createStudySessionsService(makeFakeRepo().repo, () => new Date());
    await expect(service.stop(USER_ID, {})).rejects.toThrow(NotFoundError);
  });

  it("defaults manual entries without a start time to 12:00 local time and rejects future dates", async () => {
    const now = new Date("2026-12-26T04:00:00.000Z"); // 09:30 in Asia/Kolkata
    const service = createStudySessionsService(makeFakeRepo().repo, () => now);

    const created = await service.create(USER_ID, {
      topicId: TOPIC.id,
      date: "2026-12-26",
      startTime: null,
      minutes: 45,
      note: "Morning read",
    });
    expect(created.localDate).toBe("2026-12-26");
    expect(created.localStartTime).toBe("12:00");
    expect(created.startedAt).toBe("2026-12-26T06:30:00.000Z");

    await expect(
      service.create(USER_ID, {
        topicId: TOPIC.id,
        date: "2026-12-27",
        startTime: null,
        minutes: 30,
        note: null,
      }),
    ).rejects.toThrow(ValidationError);
  });

  it("groups sessions by Monday-start week and paginates 4 weeks per page", async () => {
    const finished: RawFinishedSession[] = [
      "2026-12-22T06:30:00Z", // Mon 21 Dec week
      "2026-12-15T06:30:00Z", // Mon 14 Dec week
      "2026-12-08T06:30:00Z", // Mon 7 Dec week
      "2026-12-01T06:30:00Z", // Mon 30 Nov week
      "2026-11-24T06:30:00Z", // Mon 23 Nov week
    ].map((iso, i) => ({
      id: `s-${String(i)}`,
      topicId: TOPIC.id,
      topicTitle: TOPIC.title,
      sectionNumber: "2.2",
      startedAt: new Date(iso),
      endedAt: new Date(new Date(iso).getTime() + 30 * 60_000),
      note: null,
    }));

    const service = createStudySessionsService(
      makeFakeRepo(undefined, finished).repo,
      () => new Date("2026-12-26T10:00:00Z"),
    );

    const page = await service.list(USER_ID, {});
    expect(page.weeks.map((w) => w.weekStart)).toEqual([
      "2026-12-21",
      "2026-12-14",
      "2026-12-07",
      "2026-11-30",
    ]);
    expect(page.nextBeforeWeek).toBe("2026-11-30");
  });
});
