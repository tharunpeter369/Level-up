import type { DashboardActivityItem } from "@skillforge/shared";
import { describe, expect, it } from "vitest";
import {
  buildFiveWeekWindow,
  createDashboardService,
  sortAndCapActivity,
  type DashboardRepository,
} from "./dashboard.service.ts";

const USER_ID = "11111111-1111-4111-8111-111111111111";

function fakeRepo(overrides: Partial<DashboardRepository> = {}): DashboardRepository {
  return {
    findTimezone: async () => Promise.resolve("Asia/Kolkata"),
    getModuleProgress: async () => Promise.resolve([]),
    getPatternStats: async () => Promise.resolve([]),
    countProblems: async () => Promise.resolve(0),
    getWeeklyStudyMinutes: async () => Promise.resolve([]),
    getRecentActivity: async () => Promise.resolve([]),
    ...overrides,
  };
}

describe("buildFiveWeekWindow", () => {
  it("fills 5 Monday-start weeks oldest to newest, defaulting missing weeks to 0", () => {
    // 2026-12-27 is a Sunday → Monday of that week is 2026-12-21.
    const weeks = buildFiveWeekWindow("2026-12-27", [
      { weekStart: "2026-12-21", minutes: 90 },
      { weekStart: "2026-11-30", minutes: 45 },
    ]);

    expect(weeks).toEqual([
      { weekStart: "2026-11-23", minutes: 0, isCurrentWeek: false },
      { weekStart: "2026-11-30", minutes: 45, isCurrentWeek: false },
      { weekStart: "2026-12-07", minutes: 0, isCurrentWeek: false },
      { weekStart: "2026-12-14", minutes: 0, isCurrentWeek: false },
      { weekStart: "2026-12-21", minutes: 90, isCurrentWeek: true },
    ]);
  });
});

describe("sortAndCapActivity", () => {
  it("sorts mixed problems and sessions newest-first and caps at limit", () => {
    const items: DashboardActivityItem[] = [
      {
        kind: "session",
        id: "00000000-0000-4000-8000-000000000001",
        topicId: "00000000-0000-4000-8000-000000000010",
        topicTitle: "Older session",
        minutes: 30,
        occurredAt: "2026-12-20T10:00:00.000Z",
        localDate: "2026-12-20",
      },
      {
        kind: "problem",
        id: "00000000-0000-4000-8000-000000000002",
        title: "Newest problem",
        difficulty: "medium",
        solvedWithoutHelp: true,
        occurredAt: "2026-12-27T10:00:00.000Z",
        localDate: "2026-12-27",
      },
      {
        kind: "session",
        id: "00000000-0000-4000-8000-000000000003",
        topicId: "00000000-0000-4000-8000-000000000010",
        topicTitle: "Middle session",
        minutes: 45,
        occurredAt: "2026-12-25T10:00:00.000Z",
        localDate: "2026-12-25",
      },
    ];

    const sorted = sortAndCapActivity(items, 2);
    expect(sorted.map((item) => item.id)).toEqual([
      "00000000-0000-4000-8000-000000000002",
      "00000000-0000-4000-8000-000000000003",
    ]);
  });
});

describe("createDashboardService", () => {
  it("computes today in the user timezone and requests 5 weeks starting at midnight local", async () => {
    let capturedSinceUtc: Date | undefined;
    let capturedTimezone: string | undefined;
    // 2026-12-26T20:00Z = 2026-12-27 01:30 AM in Asia/Kolkata (Sunday → week starts 2026-12-21).
    const service = createDashboardService(
      fakeRepo({
        getModuleProgress: async () =>
          Promise.resolve([
            {
              id: "00000000-0000-4000-8000-000000000100",
              number: 1,
              title: "Foundations",
              core: { done: 2, total: 5 },
              all: { done: 3, total: 8 },
            },
          ]),
        getPatternStats: async () =>
          Promise.resolve([
            {
              id: "00000000-0000-4000-8000-000000000200",
              title: "Two Pointers",
              problemCount: 4,
              solvedWithoutHelpCount: 3,
            },
            {
              id: "00000000-0000-4000-8000-000000000201",
              title: "Tries",
              problemCount: 0,
              solvedWithoutHelpCount: 0,
            },
          ]),
        // Fewer than the pattern counts add up to: one problem can have several patterns.
        countProblems: async () => Promise.resolve(3),
        getWeeklyStudyMinutes: async (_userId, sinceUtc, timezone) => {
          capturedSinceUtc = sinceUtc;
          capturedTimezone = timezone;
          return Promise.resolve([{ weekStart: "2026-12-21", minutes: 120 }]);
        },
      }),
      () => new Date("2026-12-26T20:00:00.000Z"),
    );

    const data = await service.get(USER_ID);
    expect(data.today).toBe("2026-12-27");
    expect(capturedTimezone).toBe("Asia/Kolkata");
    // 4 weeks prior to 2026-12-21 = 2026-11-23 00:00 IST = 2026-11-22T18:30:00.000Z
    expect(capturedSinceUtc?.toISOString()).toBe("2026-11-22T18:30:00.000Z");
    expect(data.weeklyStudy).toHaveLength(5);
    expect(data.summary).toEqual({
      totalTopicsDone: 3,
      totalTopics: 8,
      totalCoreDone: 2,
      totalCore: 5,
      totalProblems: 3,
      studyMinutesThisWeek: 120,
    });
  });

  it("throws NotFoundError when the user row does not exist", async () => {
    const service = createDashboardService(
      fakeRepo({ findTimezone: async () => Promise.resolve(undefined) }),
      () => new Date(),
    );

    await expect(service.get(USER_ID)).rejects.toThrow(/User not found/);
  });
});
