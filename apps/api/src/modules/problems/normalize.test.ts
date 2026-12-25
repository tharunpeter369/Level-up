import { describe, expect, it } from "vitest";
import { normalizeTitle, normalizeUrl } from "./normalize.ts";

describe("normalizeUrl (PROB-2)", () => {
  it.each([
    "https://leetcode.com/problems/two-sum",
    "https://leetcode.com/problems/two-sum/",
    "http://www.leetcode.com/problems/two-sum/description/?envType=study",
    "https://LeetCode.com/problems/two-sum/solutions/#top",
    "https://leetcode.com/problems/two-sum/solutions/123/one-pass-hash-map/",
    "https://leetcode.com/problems/two-sum/editorial/",
    "https://leetcode.com/problems/two-sum/submissions/456/",
  ])("treats %s as the same problem", (url) => {
    expect(normalizeUrl(url)).toBe("https://leetcode.com/problems/two-sum");
  });

  it("keeps different problems apart", () => {
    expect(normalizeUrl("https://leetcode.com/problems/3sum")).not.toBe(
      normalizeUrl("https://leetcode.com/problems/two-sum"),
    );
  });
});

describe("normalizeUrl on sites that name the problem after the ?", () => {
  const link = "https://acm.timus.ru/problem.aspx?num=1000&space=1";

  it("keeps different problems apart", () => {
    expect(normalizeUrl("https://acm.timus.ru/problem.aspx?space=1&num=1001")).not.toBe(
      normalizeUrl(link),
    );
  });

  it("ignores the order of the values, tracking values and the fragment", () => {
    expect(
      normalizeUrl("http://www.acm.timus.ru/problem.aspx?space=1&utm_source=mail&num=1000#top"),
    ).toBe(link);
  });
});

describe("normalizeTitle (PROB-2)", () => {
  it("ignores case and extra spaces", () => {
    expect(normalizeTitle("  Two   SUM ")).toBe("two sum");
  });
});
