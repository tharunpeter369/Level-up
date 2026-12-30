import { describe, expect, it } from "vitest";
import {
  advanceStory,
  clampStep,
  computeEdgeLanes,
  computeFlowLayout,
  computePointerOffsets,
  nextStep,
  nextStepForAutoplay,
  prevStep,
  storyKeyAction,
} from "./player-state.ts";

describe("player-state helpers", () => {
  it("clamps step indices within range", () => {
    expect(clampStep(-2, 5)).toBe(0);
    expect(clampStep(2, 5)).toBe(2);
    expect(clampStep(9, 5)).toBe(4);
    expect(clampStep(3, 0)).toBe(0);
  });

  it("moves backward and forward without wrapping", () => {
    expect(prevStep(0, 4)).toBe(0);
    expect(prevStep(2, 4)).toBe(1);
    expect(nextStep(1, 4)).toBe(2);
    expect(nextStep(3, 4)).toBe(3);
  });

  it("stops autoplay cleanly on the final step", () => {
    expect(nextStepForAutoplay(0, 3)).toEqual({ step: 1, playing: true });
    expect(nextStepForAutoplay(1, 3)).toEqual({ step: 2, playing: false });
    expect(nextStepForAutoplay(2, 3)).toEqual({ step: 2, playing: false });
  });

  it("stacks pointers that share the same array index", () => {
    const result = computePointerOffsets([
      { index: 0, label: "L" },
      { index: 0, label: "R" },
      { index: 2, label: "M" },
    ]);
    expect(result.map((entry) => entry.stackOrder)).toEqual([0, 1, 0]);
  });

  it("computes flow SVG dimensions from node grid coordinates", () => {
    const layout = computeFlowLayout([
      { col: 0, row: 0 },
      { col: 4, row: 1 },
    ]);
    expect(layout.maxCol).toBe(4);
    expect(layout.maxRow).toBe(1);
    expect(layout.width).toBeGreaterThan(600);
    expect(layout.height).toBeGreaterThan(180);
  });

  it("separates parallel edges sharing the same pair of nodes into distinct lanes", () => {
    const { lanes, maxGroupSize } = computeEdgeLanes([
      { id: "e1", from: "a", to: "b" },
      { id: "e2", from: "b", to: "a" },
      { id: "e3", from: "a", to: "b" },
      { id: "solo", from: "b", to: "c" },
    ]);
    expect(maxGroupSize).toBe(3);
    expect(lanes.get("e1")).toBe(-1);
    expect(lanes.get("e2")).toBe(0);
    expect(lanes.get("e3")).toBe(1);
    expect(lanes.get("solo")).toBe(0);
  });

  it("moves with the arrow keys, also when a button has the focus", () => {
    expect(storyKeyAction("ArrowLeft", false)).toBe("back");
    expect(storyKeyAction("ArrowRight", true)).toBe("forward");
    expect(storyKeyAction("a", false)).toBeNull();
  });

  it("plays and pauses with Space, but leaves Space on a button to that button", () => {
    expect(storyKeyAction(" ", false)).toBe("toggle");
    expect(storyKeyAction(" ", true)).toBeNull();
  });

  it("advances the story clock and stops at the end", () => {
    expect(advanceStory(0, 100, [1000, 1000], new Set())).toEqual({
      elapsedMs: 100,
      playing: true,
    });
    expect(advanceStory(950, 100, [1000, 1000], new Set())).toEqual({
      elapsedMs: 1050,
      playing: true,
    });
    expect(advanceStory(1950, 100, [1000, 1000], new Set())).toEqual({
      elapsedMs: 2000,
      playing: false,
    });
  });

  it("holds the story at the end of a scene with an unanswered question", () => {
    expect(advanceStory(950, 100, [1000, 1000], new Set([0]))).toEqual({
      elapsedMs: 999,
      playing: false,
    });
    expect(advanceStory(500, 100, [1000, 1000], new Set([0]))).toEqual({
      elapsedMs: 600,
      playing: true,
    });
  });
});
