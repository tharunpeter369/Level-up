import { describe, expect, it } from "vitest";
import { cardFieldErrors, cardTypeMeta, formatDueLabel } from "./card-text.ts";

const NOW = new Date("2026-12-27T12:00:00.000Z");

describe("card-text helpers", () => {
  it("labels card types consistently", () => {
    expect(cardTypeMeta("concept").label).toBe("Concept");
    expect(cardTypeMeta("output").label).toBe("Predict output");
    expect(cardTypeMeta("resolve").tone).toBe("warn");
  });

  it("formats due timestamps relative to now", () => {
    expect(formatDueLabel("2026-12-27T11:59:00.000Z", NOW)).toBe("Due now");
    expect(formatDueLabel("2026-12-27T12:00:00.000Z", NOW)).toBe("Due now");
    expect(formatDueLabel("2026-12-28T06:00:00.000Z", NOW)).toBe("Due in 1d");
    expect(formatDueLabel("2026-12-30T12:00:00.000Z", NOW)).toBe("Due in 3d");
    expect(formatDueLabel("2027-02-15T12:00:00.000Z", NOW)).toBe("Due Feb 15");
  });

  it("maps body.* API error fields to form keys", () => {
    expect(
      cardFieldErrors([
        { field: "body.front", message: "Enter the card front" },
        { field: "body.topicId", message: "Choose an active topic" },
        { field: "body.front", message: "Ignored duplicate" },
      ]),
    ).toEqual({
      front: "Enter the card front",
      topicId: "Choose an active topic",
    });
  });
});
