import { describe, expect, it } from "vitest";
import {
  assertDemoSeedAllowed,
  buildDemoProblems,
  buildDemoSessions,
  DEMO_PROBLEM_COUNT,
  DEMO_SESSION_COUNT,
} from "./seed-demo.ts";

describe("assertDemoSeedAllowed", () => {
  it("refuses to run in production even with --confirm-demo", () => {
    expect(() => {
      assertDemoSeedAllowed(["--confirm-demo"], "production");
    }).toThrow(/production/i);
  });

  it("refuses without explicit confirmation flag", () => {
    expect(() => {
      assertDemoSeedAllowed([], "development");
    }).toThrow(/--confirm-demo/);
  });

  it("allows development runs with --confirm-demo", () => {
    expect(() => {
      assertDemoSeedAllowed(["--confirm-demo"], "development");
    }).not.toThrow();
  });
});

describe("buildDemoProblems", () => {
  it("generates 1,000 unique problems with valid patterns and past attempts", () => {
    const patternIds = [
      "00000000-0000-4000-8000-000000000001",
      "00000000-0000-4000-8000-000000000002",
      "00000000-0000-4000-8000-000000000003",
    ];
    const today = "2026-12-27";
    const problems = buildDemoProblems({ patternIds, today });

    expect(problems).toHaveLength(DEMO_PROBLEM_COUNT);
    expect(new Set(problems.map((p) => p.normalizedUrl)).size).toBe(DEMO_PROBLEM_COUNT);
    expect(new Set(problems.map((p) => p.normalizedTitle)).size).toBe(DEMO_PROBLEM_COUNT);

    for (const problem of problems) {
      expect(problem.patternIds.length).toBeGreaterThanOrEqual(1);
      expect(problem.patternIds.length).toBeLessThanOrEqual(3);
      expect(problem.attempts.length).toBeGreaterThanOrEqual(1);
      for (const attempt of problem.attempts) {
        expect(attempt.attemptedOn <= today).toBe(true);
      }
    }
  });
});

describe("buildDemoSessions", () => {
  it("generates 2,000 valid finished sessions between 1 and 600 minutes in the past", () => {
    const now = new Date("2026-12-27T17:00:00.000Z");
    const sessions = buildDemoSessions({
      topicIds: ["00000000-0000-4000-8000-000000000010"],
      now,
      timezone: "Asia/Kolkata",
    });

    expect(sessions).toHaveLength(DEMO_SESSION_COUNT);
    for (const session of sessions) {
      const minutes = (session.endedAt.getTime() - session.startedAt.getTime()) / 60_000;
      expect(minutes).toBeGreaterThanOrEqual(1);
      expect(minutes).toBeLessThanOrEqual(600);
      expect(session.endedAt.getTime()).toBeLessThanOrEqual(now.getTime());
    }
  });
});
