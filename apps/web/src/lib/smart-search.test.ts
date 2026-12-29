import { describe, expect, it } from "vitest";
import { editDistance, type SearchItem, smartSearch } from "./smart-search.ts";

const SAMPLE_ITEMS: SearchItem[] = [
  {
    id: "two-pointers",
    title: "Two pointers",
    href: "/topics/two-pointers",
    kind: "topic",
    moduleNumber: 2,
    tier: "core",
    hasLesson: true,
    subtitle: "Searching and comparing pattern on sorted arrays",
    keywords: "L R slow fast duplicates pair sum",
  },
  {
    id: "indexes",
    title: "Indexes: B-trees, composite and covering indexes",
    href: "/topics/indexes",
    kind: "topic",
    moduleNumber: 1,
    tier: "core",
    hasLesson: true,
    subtitle: "Database speed-up tool for fast lookups",
    keywords: "sql postgres seq scan slow query ctid",
  },
  {
    id: "row-locking",
    title: "Row locking, deadlocks, and concurrency control",
    href: "/topics/row-locking",
    kind: "topic",
    moduleNumber: 1,
    tier: "core",
    hasLesson: true,
    subtitle: "Prevents double writes and overselling",
    keywords: "SELECT FOR UPDATE transaction race condition",
  },
  {
    id: "sliding-window",
    title: "Sliding window (fixed and variable)",
    href: "/topics/sliding-window",
    kind: "topic",
    moduleNumber: 2,
    tier: "core",
    hasLesson: true,
    subtitle: "Contiguous subarray and substring counting",
    keywords: "rate limiter moving average",
  },
  {
    id: "page-problems",
    title: "Problems",
    href: "/problems",
    kind: "page",
  },
];

describe("smartSearch", () => {
  it("computes bounded Damerau-Levenshtein distance including transpositions", () => {
    expect(editDistance("pointers", "pointrs")).toBe(1);
    expect(editDistance("locking", "lokcing")).toBe(1);
    expect(editDistance("indexes", "unrelated")).toBeGreaterThan(2);
  });

  it("finds topics even with spelling typos", () => {
    expect(smartSearch(SAMPLE_ITEMS, "two pointrs")[0]?.item.id).toBe("two-pointers");
    expect(smartSearch(SAMPLE_ITEMS, "dedlock")[0]?.item.id).toBe("row-locking");
    expect(smartSearch(SAMPLE_ITEMS, "btr indexs")[0]?.item.id).toBe("indexes");
  });

  it("matches by real-world intent / synonyms instead of exact title words", () => {
    expect(smartSearch(SAMPLE_ITEMS, "double booking")[0]?.item.id).toBe("row-locking");
    expect(smartSearch(SAMPLE_ITEMS, "slow query")[0]?.item.id).toBe("indexes");
    expect(smartSearch(SAMPLE_ITEMS, "duplicate")[0]?.item.id).toBe("two-pointers");
  });

  it("supports fuzzy compact subsequences like slidwin", () => {
    expect(smartSearch(SAMPLE_ITEMS, "slidwin")[0]?.item.id).toBe("sliding-window");
  });

  it("returns quick picks when the query is empty", () => {
    const picks = smartSearch(SAMPLE_ITEMS, "");
    expect(picks.length).toBeGreaterThan(0);
    expect(picks.every((p) => p.item.kind === "page" || p.item.hasLesson)).toBe(true);
  });
});
