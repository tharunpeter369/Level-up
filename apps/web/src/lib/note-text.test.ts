import { describe, expect, it } from "vitest";
import { formatNoteSavedAt, isNoteDirty } from "./note-text.ts";

describe("note-text helpers", () => {
  it("formats saved timestamps in the given timezone", () => {
    expect(formatNoteSavedAt("2026-12-27T16:45:00.000Z", "Asia/Kolkata")).toBe(
      "27 Dec 2026, 22:15",
    );
    expect(formatNoteSavedAt("2026-12-27T16:45:00.000Z", "UTC")).toBe("27 Dec 2026, 16:45");
  });

  it("tracks whether a draft has unsaved changes", () => {
    expect(isNoteDirty("", "")).toBe(false);
    expect(isNoteDirty("# Note", "# Note")).toBe(false);
    expect(isNoteDirty("# Note!", "# Note")).toBe(true);
    expect(isNoteDirty("", "# Note")).toBe(true);
  });
});
