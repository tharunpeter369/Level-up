import { describe, expect, it } from "vitest";
import { addDays, mondayOfWeek, utcToZonedParts, zonedLocalToUtc } from "./timezone-time.ts";

describe("timezone-time", () => {
  it("converts local noon in Asia/Kolkata (+05:30) to 06:30 UTC", () => {
    const utc = zonedLocalToUtc("2026-12-26", "12:00", "Asia/Kolkata");
    expect(utc.toISOString()).toBe("2026-12-26T06:30:00.000Z");
    expect(utcToZonedParts(utc, "Asia/Kolkata")).toEqual({ date: "2026-12-26", time: "12:00" });
  });

  it("handles midnight as 00:00 and preserves the local day late at night", () => {
    const utc = new Date("2026-12-26T18:30:00.000Z"); // 2026-12-27 00:00 in Asia/Kolkata
    expect(utcToZonedParts(utc, "Asia/Kolkata")).toEqual({ date: "2026-12-27", time: "00:00" });
  });

  it("handles DST offsets cleanly in America/New_York", () => {
    const summer = zonedLocalToUtc("2026-07-01", "12:00", "America/New_York");
    const winter = zonedLocalToUtc("2026-12-01", "12:00", "America/New_York");
    expect(summer.toISOString()).toBe("2026-07-01T16:00:00.000Z"); // EDT (-04:00)
    expect(winter.toISOString()).toBe("2026-12-01T17:00:00.000Z"); // EST (-05:00)
  });

  it("computes Monday-start weeks accurately including Sunday and year boundaries", () => {
    expect(mondayOfWeek("2026-12-21")).toBe("2026-12-21"); // Monday
    expect(mondayOfWeek("2026-12-26")).toBe("2026-12-21"); // Saturday
    expect(mondayOfWeek("2026-12-27")).toBe("2026-12-21"); // Sunday belongs to Mon 21 Dec week
    expect(mondayOfWeek("2026-01-01")).toBe("2025-12-29"); // crosses year boundary
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});
