// Filling in a known problem's details while you log it again (spec PROB-2). The form has to
// remember which values it filled in itself: those may be replaced later, yours never.
import type { Difficulty } from "@skillforge/shared";

export interface ProblemValues {
  url: string;
  title: string;
  difficulty: Difficulty | "";
  patternIds: string[];
  summary: string;
}

export interface PrefillState {
  values: ProblemValues;
  /** What the form filled in, by field. A field you typed yourself isn't in here. */
  filled: Partial<ProblemValues>;
}

export const BLANK_PROBLEM: ProblemValues = {
  url: "",
  title: "",
  difficulty: "",
  patternIds: [],
  summary: "",
};

const FIELDS = ["url", "title", "difficulty", "patternIds", "summary"] as const;

const isBlank = (value: string | string[]) => value.length === 0;
const isSame = (a: string | string[], b: string | string[] | undefined) =>
  b !== undefined && String(a) === String(b);

/** Fills every field you didn't type yourself from `stored`, or empties it if there is none. */
export function prefill(
  { values, filled }: PrefillState,
  stored: ProblemValues | null,
): PrefillState {
  const source = stored ?? BLANK_PROBLEM;
  const notTyped = FIELDS.filter(
    (field) => isBlank(values[field]) || isSame(values[field], filled[field]),
  );
  const taken: Partial<ProblemValues> = Object.fromEntries(
    notTyped.map((field) => [field, source[field]]),
  );
  return { values: { ...values, ...taken }, filled: stored ? taken : {} };
}

/** The link and title to search for: only what you typed, not what the form filled in. */
export function typedIdentity({ values, filled }: PrefillState): { url: string; title: string } {
  return {
    url: isSame(values.url, filled.url) ? "" : values.url.trim(),
    title: isSame(values.title, filled.title) ? "" : values.title.trim(),
  };
}
