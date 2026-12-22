import { describe, expect, it } from "vitest";
import { BLANK_PROBLEM, prefill, typedIdentity, type PrefillState } from "./problem-prefill.ts";

const twoSum = {
  url: "https://leetcode.com/problems/two-sum",
  title: "Two Sum",
  difficulty: "easy" as const,
  patternIds: ["hashing"],
  summary: "Map of seen numbers",
};
const threeSumUrl = "https://leetcode.com/problems/3sum";

/** The form after typing `values` into a blank one. */
const typed = (values: Partial<typeof twoSum>): PrefillState => ({
  values: { ...BLANK_PROBLEM, ...values },
  filled: {},
});
const change = (state: PrefillState, values: Partial<typeof twoSum>): PrefillState => ({
  ...state,
  values: { ...state.values, ...values },
});

describe("prefill (PROB-2)", () => {
  it("fills in blank fields and keeps what you typed", () => {
    const { values } = prefill(typed({ url: twoSum.url, summary: "My new idea" }), twoSum);
    expect(values).toEqual({ ...twoSum, summary: "My new idea" });
  });

  it("removes the first problem's details when the link is corrected to a new problem", () => {
    const known = prefill(typed({ url: twoSum.url }), twoSum);
    const corrected = prefill(change(known, { url: threeSumUrl }), null);
    expect(corrected.values).toEqual({ ...BLANK_PROBLEM, url: threeSumUrl });
  });

  it("keeps a filled-in field that you changed", () => {
    const known = prefill(typed({ url: twoSum.url }), twoSum);
    const edited = change(known, { url: threeSumUrl, title: "3Sum" });
    expect(prefill(edited, null).values).toEqual({
      ...BLANK_PROBLEM,
      url: threeSumUrl,
      title: "3Sum",
    });
  });

  it("swaps the details when the link is corrected to another known problem", () => {
    const threeSum = { ...twoSum, url: threeSumUrl, title: "3Sum", summary: "Sort first" };
    const known = prefill(typed({ url: twoSum.url }), twoSum);
    expect(prefill(change(known, { url: threeSumUrl }), threeSum).values).toEqual(threeSum);
  });
});

describe("typedIdentity", () => {
  it("leaves out a link or title that was filled in, so only your input decides the match", () => {
    const byTitle = prefill(typed({ title: "two sum" }), twoSum);
    expect(byTitle.values.url).toBe(twoSum.url);
    expect(typedIdentity(byTitle)).toEqual({ url: "", title: "two sum" });
  });
});
