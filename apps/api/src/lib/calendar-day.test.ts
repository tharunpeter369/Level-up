import { describe, expect, it } from "vitest";
import { calendarDay } from "./calendar-day.ts";

describe("calendarDay", () => {
  it("gives the day in the user's timezone, not in UTC", () => {
    const lateEveningUtc = new Date("2026-12-28T20:00:00Z"); // already 01:30 on the 29th in India
    expect(calendarDay(lateEveningUtc, "UTC")).toBe("2026-12-28");
    expect(calendarDay(lateEveningUtc, "Asia/Kolkata")).toBe("2026-12-29");
    expect(calendarDay(new Date("2026-12-28T03:00:00Z"), "America/New_York")).toBe("2026-12-27");
  });
});
