import { describe, expect, it } from "vitest";
import { barPercent, formatShortWeekLabel, soloPercent } from "./dashboard-text.ts";

describe("soloPercent", () => {
  it("returns 0 when no problems are logged", () => {
    expect(soloPercent(0, 0)).toBe(0);
    expect(soloPercent(2, 0)).toBe(0);
  });

  it("rounds and clamps percentages safely", () => {
    expect(soloPercent(2, 3)).toBe(67);
    expect(soloPercent(5, 4)).toBe(100);
  });
});

describe("barPercent", () => {
  it("scales proportionally and keeps tiny non-zero bars visible", () => {
    expect(barPercent(0, 100)).toBe(0);
    expect(barPercent(1, 100)).toBe(4);
    expect(barPercent(50, 100)).toBe(50);
    expect(barPercent(120, 100)).toBe(100);
  });
});

describe("formatShortWeekLabel", () => {
  it("formats a Monday ISO day without timezone drift", () => {
    expect(formatShortWeekLabel("2026-12-21")).toBe("21 Dec");
    expect(formatShortWeekLabel("2027-01-04")).toBe("4 Jan");
  });
});
