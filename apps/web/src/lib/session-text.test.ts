import { describe, expect, it } from "vitest";
import { formatDuration, formatWeekRange } from "./session-text.ts";

describe("session-text", () => {
  it("formats durations cleanly", () => {
    expect(formatDuration(45)).toBe("45m");
    expect(formatDuration(60)).toBe("1h");
    expect(formatDuration(125)).toBe("2h 05m");
  });

  it("formats Monday-Sunday week ranges without timezone drift", () => {
    expect(formatWeekRange("2026-12-21")).toBe("21 Dec – 27 Dec 2026");
    expect(formatWeekRange("2026-12-28")).toBe("28 Dec – 3 Jan 2027");
  });
});
