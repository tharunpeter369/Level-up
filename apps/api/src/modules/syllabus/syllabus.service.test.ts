import { describe, expect, it } from "vitest";
import { NotFoundError } from "../../lib/errors.ts";
import {
  createSyllabusService,
  type RawSyllabusTopic,
  type RawTopicNote,
  type SyllabusRepository,
} from "./syllabus.service.ts";

const USER_ID = "00000000-0000-4000-8000-000000000001";
const NOW = new Date("2026-12-26T10:00:00.000Z");

const TOPICS: RawSyllabusTopic[] = [
  {
    id: "t1",
    moduleId: "m1",
    sectionId: "s1",
    slug: "os",
    title: "OS basics",
    tier: "core",
    sortOrder: 0,
    status: "done",
  },
  {
    id: "t2",
    moduleId: "m1",
    sectionId: "s1",
    slug: "adv-fs",
    title: "File systems",
    tier: "adv",
    sortOrder: 1,
    status: "not_started",
  },
  {
    id: "t3",
    moduleId: "m2",
    sectionId: "s2",
    slug: "two-pointers",
    title: "Two pointers",
    tier: "core",
    sortOrder: 0,
    status: "learning",
  },
];

function makeFakeRepo(initialNote?: RawTopicNote): SyllabusRepository {
  let savedNote: RawTopicNote | undefined = initialNote;
  return {
    async findTimezone() {
      return "Asia/Kolkata";
    },
    async listTree() {
      return {
        modules: [
          { id: "m1", number: 1, title: "CS Fundamentals", sortOrder: 0 },
          { id: "m2", number: 2, title: "DSA", sortOrder: 1 },
        ],
        sections: [
          { id: "s1", moduleId: "m1", number: "1.1", title: "OS", sortOrder: 0 },
          { id: "s2", moduleId: "m2", number: "2.2", title: "Patterns", sortOrder: 0 },
        ],
        topics: TOPICS,
        doneWhen: [{ moduleId: "m1", total: 2, done: 1 }],
      };
    },
    async findModule(_u, id) {
      return id === "m1"
        ? { id: "m1", number: 1, title: "CS Fundamentals", sortOrder: 0 }
        : undefined;
    },
    async listModuleTopics(_u, id) {
      return TOPICS.filter((t) => t.moduleId === id);
    },
    async listModuleDoneWhen() {
      return [
        { id: "d1", moduleId: "m1", slug: "a", text: "Explain URL", sortOrder: 0, passedAt: NOW },
        {
          id: "d2",
          moduleId: "m1",
          slug: "b",
          text: "Explain index",
          sortOrder: 1,
          passedAt: null,
        },
      ];
    },
    async findActiveDoneWhenItem(id) {
      return id === "d1" ? { id: "d1" } : undefined;
    },
    async setDoneWhenCheck(_u, _i, passed, now) {
      return passed ? now : null;
    },
    async findActiveTopic(_u, id) {
      if (id !== "t3") return undefined;
      return {
        id: "t3",
        slug: "two-pointers",
        title: "Two pointers",
        tier: "core",
        status: "learning",
        module: { id: "m2", number: 2, title: "DSA" },
        section: { id: "s2", number: "2.2", title: "Patterns" },
      };
    },
    async setTopicStatus() {
      return undefined;
    },
    async findTopicNote(_u, id) {
      return id === "t3" ? savedNote : undefined;
    },
    async upsertTopicNote(_u, _t, bodyMd, now) {
      if (bodyMd.trim().length === 0) {
        savedNote = undefined;
        return null;
      }
      savedNote = { bodyMd, updatedAt: now };
      return savedNote;
    },
    async listTopicSessions() {
      return [
        {
          id: "sess-1",
          topicId: "t3",
          topicTitle: "Two pointers",
          sectionNumber: "2.2",
          startedAt: new Date("2026-12-26T06:30:00.000Z"),
          endedAt: new Date("2026-12-26T07:15:00.000Z"),
          note: "Practiced converging pointers",
        },
      ];
    },
    async listTopicProblems() {
      return [
        {
          id: "p1",
          title: "Container With Most Water",
          difficulty: "medium",
          attemptCount: 2,
          lastAttemptedOn: "2026-12-26",
          lastSolvedWithoutHelp: true,
        },
      ];
    },
  };
}

describe("syllabus service", () => {
  it("counts Core and All progress accurately even when filtering rows", async () => {
    const service = createSyllabusService(makeFakeRepo(), () => NOW);
    const filtered = await service.list(USER_ID, { tier: "adv" });

    expect(filtered.modules).toHaveLength(1);
    const mod = filtered.modules[0];
    expect(mod?.number).toBe(1);
    expect(mod?.core).toEqual({ done: 1, total: 1 });
    expect(mod?.all).toEqual({ done: 1, total: 2 });
    expect(mod?.sections[0]?.topics.map((t) => t.id)).toEqual(["t2"]);
  });

  it("loads topic detail with total study minutes, local time, note, and linked problems", async () => {
    const note = { bodyMd: "# Notes\n\n- Key idea", updatedAt: NOW };
    const service = createSyllabusService(makeFakeRepo(note), () => NOW);
    const detail = await service.getTopic(USER_ID, "t3");

    expect(detail.totalStudyMinutes).toBe(45);
    expect(detail.sessions[0]?.localStartTime).toBe("12:00");
    expect(detail.problems).toHaveLength(1);
    expect(detail.note).toEqual({
      bodyMd: "# Notes\n\n- Key idea",
      updatedAt: NOW.toISOString(),
    });
  });

  it("saves, updates, and clears a topic note", async () => {
    let clock = NOW;
    const service = createSyllabusService(makeFakeRepo(), () => clock);

    const created = await service.saveTopicNote(USER_ID, "t3", { bodyMd: "## Hello" });
    expect(created).toEqual({
      topicId: "t3",
      note: { bodyMd: "## Hello", updatedAt: NOW.toISOString() },
    });

    clock = new Date("2026-12-26T12:00:00.000Z");
    const updated = await service.saveTopicNote(USER_ID, "t3", { bodyMd: "## Updated" });
    expect(updated).toEqual({
      topicId: "t3",
      note: { bodyMd: "## Updated", updatedAt: clock.toISOString() },
    });

    const cleared = await service.saveTopicNote(USER_ID, "t3", { bodyMd: "   \n  " });
    expect(cleared).toEqual({ topicId: "t3", note: null });
    expect((await service.getTopic(USER_ID, "t3")).note).toBeNull();
  });

  it("throws NotFoundError for unknown modules, topics, and checklist items", async () => {
    const service = createSyllabusService(makeFakeRepo(), () => NOW);

    await expect(service.getModule(USER_ID, "missing")).rejects.toThrow(NotFoundError);
    await expect(service.getTopic(USER_ID, "missing")).rejects.toThrow(NotFoundError);
    await expect(service.updateTopicStatus(USER_ID, "missing", "done")).rejects.toThrow(
      NotFoundError,
    );
    await expect(service.saveTopicNote(USER_ID, "missing", { bodyMd: "hi" })).rejects.toThrow(
      NotFoundError,
    );
    await expect(service.setDoneWhenCheck(USER_ID, "missing", { passed: true })).rejects.toThrow(
      NotFoundError,
    );
  });
});
