// The problem log's rules with a fake repository: no database needed.
import type { LogProblem, ProblemDetail } from "@skillforge/shared";
import { describe, expect, it, vi } from "vitest";
import { NotFoundError, ValidationError } from "../../lib/errors.ts";
import { createProblemsService, type ProblemsRepository } from "./problems.service.ts";

const USER = "user";
const PATTERN = "11111111-1111-4111-8111-111111111111";
const LINK = "https://leetcode.com/problems/two-sum";
// 01:30 on the 29th in India, still the 28th in UTC.
const NOW = new Date("2026-12-28T20:00:00Z");

const stored: ProblemDetail = {
  id: "22222222-2222-4222-8222-222222222222",
  title: "Two Sum",
  url: LINK,
  difficulty: "easy",
  summary: "Map of seen numbers",
  patterns: [{ id: PATTERN, title: "Arrays and hashing" }],
  attempts: [],
};

const input: LogProblem = {
  title: "Two Sum",
  url: LINK,
  difficulty: "easy",
  patternIds: [PATTERN],
  summary: null,
  attemptedOn: "2026-12-29",
  solvedWithoutHelp: true,
};

/** A repository that already holds `stored`, unless a test replaces a function. */
function setup(changes: Partial<ProblemsRepository> = {}) {
  const saveWithAttempt = vi.fn<ProblemsRepository["saveWithAttempt"]>(() =>
    Promise.resolve(stored.id),
  );
  const repository: ProblemsRepository = {
    findTimezone: () => Promise.resolve("Asia/Kolkata"),
    listPatterns: () => Promise.resolve(stored.patterns),
    findIdByUrl: () => Promise.resolve(stored.id),
    findIdByTitle: () => Promise.resolve(stored.id),
    findDetail: () => Promise.resolve(stored),
    list: () => Promise.resolve([]),
    saveWithAttempt,
    update: () => Promise.resolve(false),
    remove: () => Promise.resolve(false),
    updateAttempt: () => Promise.resolve(false),
    removeAttempt: () => Promise.resolve(undefined),
    ...changes,
  };
  return { service: createProblemsService(repository, () => NOW), saveWithAttempt };
}

describe("logging a known problem again (PROB-2)", () => {
  it("keeps the stored key idea when the new one is blank", async () => {
    const { service, saveWithAttempt } = setup();
    await service.log(USER, { ...input, summary: null });
    await service.log(USER, { ...input, summary: "" });
    expect(saveWithAttempt.mock.calls.map(([, , record]) => record.summary)).toEqual([
      "Map of seen numbers",
      "Map of seen numbers",
    ]);
  });

  it("replaces the stored key idea when a new one is entered", async () => {
    const { service, saveWithAttempt } = setup();
    await service.log(USER, { ...input, summary: "Look up the complement" });
    expect(saveWithAttempt.mock.calls[0]?.[2].summary).toBe("Look up the complement");
  });

  it("keeps the stored link when only the title is entered", async () => {
    const { service, saveWithAttempt } = setup();
    await service.log(USER, { ...input, url: null });
    expect(saveWithAttempt.mock.calls[0]?.[2]).toMatchObject({ url: LINK, normalizedUrl: LINK });
  });
});

describe("dates (PROB-1)", () => {
  it("accepts today in the user's timezone and refuses tomorrow", async () => {
    const { service, saveWithAttempt } = setup();
    await service.log(USER, { ...input, attemptedOn: "2026-12-29" });
    await expect(service.log(USER, { ...input, attemptedOn: "2026-12-30" })).rejects.toThrow(
      ValidationError,
    );
    expect(saveWithAttempt).toHaveBeenCalledTimes(1);
  });
});

it("refuses a pattern that isn't in the list", async () => {
  const { service } = setup({ listPatterns: () => Promise.resolve([]) });
  await expect(service.log(USER, input)).rejects.toThrow(ValidationError);
});

it("reports a missing problem or attempt as not found", async () => {
  const { service } = setup({ findDetail: () => Promise.resolve(undefined) });
  const attempt = { attemptedOn: "2026-12-01", solvedWithoutHelp: true };
  await expect(service.get(USER, "x")).rejects.toThrow(NotFoundError);
  await expect(service.update(USER, "x", input)).rejects.toThrow(NotFoundError);
  await expect(service.remove(USER, "x")).rejects.toThrow(NotFoundError);
  await expect(service.updateAttempt(USER, "x", attempt)).rejects.toThrow(NotFoundError);
  await expect(service.removeAttempt(USER, "x")).rejects.toThrow(NotFoundError);
});
