import { describe, expect, it } from "vitest";
import { errorsByField, formatDay, shortPatternName } from "./problem-text.ts";

describe("shortPatternName", () => {
  it.each([
    ["Two pointers", "Two pointers"],
    ["Linked lists: reversal, fast/slow pointers", "Linked lists"],
    ["Sliding window (fixed and variable)", "Sliding window"],
    ["Binary search, including rotated arrays", "Binary search"],
  ])("shortens %s", (title, expected) => {
    expect(shortPatternName(title)).toBe(expected);
  });
});

describe("formatDay", () => {
  it("shows the same day in every timezone", () => {
    expect(formatDay("2026-12-08")).toBe("8 Dec 2026");
  });
});

describe("errorsByField", () => {
  it("keeps the first message per field, including for list items", () => {
    expect(
      errorsByField([
        { field: "body.title", message: "Enter a title" },
        { field: "body.patternIds.0", message: "Wrong" },
        { field: "body.patternIds", message: "Later" },
        { field: "body", message: "No field" },
      ]),
    ).toEqual({ title: "Enter a title", patternIds: "Wrong" });
  });
});
