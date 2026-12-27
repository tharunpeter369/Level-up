import { describe, expect, it } from "vitest";
import {
  ArrayVisualLessonSchema,
  CompareVisualLessonSchema,
  FlowVisualLessonSchema,
  StudyCardSchema,
} from "./visual-lessons.ts";

describe("ArrayVisualLessonSchema", () => {
  it("accepts a valid array lesson", () => {
    const result = ArrayVisualLessonSchema.safeParse({
      kind: "array",
      title: "Two pointers",
      goal: "Find target sum",
      values: [1, 2, 3, 4],
      steps: [
        {
          caption: "Start at both ends",
          pointers: [
            { index: 0, label: "L", tone: "primary" },
            { index: 3, label: "R", tone: "primary" },
          ],
          window: { start: 0, end: 3, label: "Range" },
        },
        {
          caption: "Found pair",
          highlights: [
            { index: 1, tone: "ok", tag: "match" },
            { index: 2, tone: "ok", tag: "match" },
          ],
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects out-of-bounds pointer and invalid window", () => {
    const result = ArrayVisualLessonSchema.safeParse({
      kind: "array",
      title: "Bad lesson",
      goal: "Goal",
      values: [1, 2],
      steps: [
        {
          caption: "Step 1",
          pointers: [{ index: 5, label: "R" }],
          window: { start: 1, end: 0 },
        },
        { caption: "Step 2" },
      ],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("FlowVisualLessonSchema", () => {
  it("rejects unknown edge endpoints and unknown packet edges", () => {
    const result = FlowVisualLessonSchema.safeParse({
      kind: "flow",
      title: "Flow",
      goal: "Goal",
      nodes: [
        { id: "a", label: "A", col: 0, row: 0 },
        { id: "b", label: "B", col: 1, row: 0 },
      ],
      edges: [{ id: "e1", from: "a", to: "missing" }],
      steps: [
        { caption: "Step 1", activeNodeIds: ["a"], packet: { edgeId: "nope", label: "SYN" } },
        { caption: "Step 2", activeNodeIds: ["b"] },
      ],
    });
    expect(result.success).toBe(false);
  });
});

describe("CompareVisualLessonSchema and StudyCardSchema", () => {
  it("accepts a compare lesson with progress bounds 0..100", () => {
    const result = CompareVisualLessonSchema.safeParse({
      kind: "compare",
      title: "Index vs scan",
      goal: "Compare lookup cost",
      leftLabel: "Sequential scan",
      rightLabel: "B-tree index",
      steps: [
        {
          caption: "Query starts",
          left: {
            title: "Read",
            detail: "Starts at page 0",
            metric: "1 page",
            progress: 10,
            tone: "warn",
          },
          right: {
            title: "Root",
            detail: "Check root node",
            metric: "1 hop",
            progress: 33,
            tone: "primary",
          },
        },
        {
          caption: "Finished",
          left: {
            title: "Done",
            detail: "Scanned table",
            metric: "10,000 rows",
            progress: 100,
            tone: "bad",
          },
          right: { title: "Hit", detail: "Found row", metric: "3 hops", progress: 100, tone: "ok" },
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects ember tone in study cards", () => {
    const result = StudyCardSchema.safeParse({
      moduleNumber: 2,
      slug: "two-pointers",
      title: "Two pointers",
      oneLiner: "Move two indices toward each other.",
      analogy: "Two fingers scanning a book.",
      whenToUse: "Sorted arrays or pairs.",
      complexityOrCost: "O(n) time · O(1) space",
      commonTrap: "Moving the wrong pointer.",
      visual: {
        kind: "array",
        title: "Two pointers",
        goal: "Goal",
        values: [1, 2],
        steps: [
          { caption: "Step 1", pointers: [{ index: 0, label: "L", tone: "ember" }] },
          { caption: "Step 2" },
        ],
      },
    });
    expect(result.success).toBe(false);
  });
});
