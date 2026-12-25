import type { Difficulty, ErrorDetail } from "@skillforge/shared";

export const DIFFICULTIES: { value: Difficulty; label: string; tone: "ok" | "warn" | "bad" }[] = [
  { value: "easy", label: "Easy", tone: "ok" },
  { value: "medium", label: "Medium", tone: "warn" },
  { value: "hard", label: "Hard", tone: "bad" },
];

/** "Linked lists: reversal, merging" → "Linked lists", short enough for a label. */
export function shortPatternName(title: string): string {
  return title.split(/[:,(]/)[0]?.trim() ?? title;
}

/** "2026-12-28" → "28 Dec 2026". Read as UTC, so the day can't shift. */
export function formatDay(day: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}

/** The API's details by form field: "body.patternIds.0" belongs to `patternIds`. */
export function errorsByField(details: ErrorDetail[]): Partial<Record<string, string>> {
  const errors: Partial<Record<string, string>> = {};
  for (const { field, message } of details) {
    const name = field.split(".")[1];
    if (name) errors[name] ??= message;
  }
  return errors;
}
