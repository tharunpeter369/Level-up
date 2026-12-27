import { describe, expect, it } from "vitest";
import { progressPercent, statusLabel } from "./syllabus-text.ts";

describe("syllabus-text", () => {
  it("labels topic statuses for display", () => {
    expect(statusLabel("not_started")).toBe("Not started");
    expect(statusLabel("needs_revision")).toBe("Needs revision");
  });

  it("computes rounded percentages safely when total is zero", () => {
    expect(progressPercent(0, 0)).toBe(0);
    expect(progressPercent(3, 8)).toBe(38);
    expect(progressPercent(4, 4)).toBe(100);
  });
});
