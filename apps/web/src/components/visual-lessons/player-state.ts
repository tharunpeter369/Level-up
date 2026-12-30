// Pure helpers for SVG visual lesson players.

export function clampStep(index: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(index, total - 1));
}

export function prevStep(index: number, total: number): number {
  return clampStep(index - 1, total);
}

export function nextStep(index: number, total: number): number {
  return clampStep(index + 1, total);
}

export function nextStepForAutoplay(
  index: number,
  total: number,
): { step: number; playing: boolean } {
  const last = Math.max(0, total - 1);
  if (index >= last) {
    return { step: last, playing: false };
  }
  return { step: index + 1, playing: index + 1 < last };
}

/**
 * Moves the story clock one tick. A scene listed in `holdSteps` asks a question that is still
 * unanswered, so the clock stops just before that scene ends instead of revealing the answer.
 */
export function advanceStory(
  elapsedMs: number,
  tickMs: number,
  durations: readonly number[],
  holdSteps: ReadonlySet<number>,
): { elapsedMs: number; playing: boolean } {
  const next = elapsedMs + tickMs;
  let sceneEnd = 0;
  for (const [index, duration] of durations.entries()) {
    sceneEnd += duration;
    if (elapsedMs < sceneEnd) {
      if (next >= sceneEnd && holdSteps.has(index)) {
        return { elapsedMs: sceneEnd - 1, playing: false };
      }
      break;
    }
  }
  const total = durations.reduce((sum, duration) => sum + duration, 0);
  return next >= total ? { elapsedMs: total, playing: false } : { elapsedMs: next, playing: true };
}

/**
 * What a key press does in the story player. Space on a focused button is left alone, because
 * the browser uses it to press that button (Next, an answer, a chapter).
 */
export function storyKeyAction(
  key: string,
  onButton: boolean,
): "back" | "forward" | "toggle" | null {
  if (key === "ArrowLeft") return "back";
  if (key === "ArrowRight") return "forward";
  if (key === " " && !onButton) return "toggle";
  return null;
}

export function computePointerOffsets<T extends { index: number }>(
  pointers: readonly T[],
): { pointer: T; stackOrder: number }[] {
  const counts = new Map<number, number>();
  return pointers.map((pointer) => {
    const seen = counts.get(pointer.index) ?? 0;
    counts.set(pointer.index, seen + 1);
    return { pointer, stackOrder: seen };
  });
}

export interface FlowLayoutConfig {
  maxCol: number;
  maxRow: number;
  colPitch: number;
  rowPitch: number;
  padX: number;
  padY: number;
  nodeWidth: number;
  nodeHeight: number;
  width: number;
  height: number;
}

/**
 * Assigns a symmetric perpendicular lane offset (e.g. -1, 0, +1) to edges sharing
 * the same unordered pair of nodes so multi-round-trip flows never overlap.
 */
export function computeEdgeLanes(edges: readonly { id: string; from: string; to: string }[]): {
  lanes: Map<string, number>;
  maxGroupSize: number;
} {
  const groups = new Map<string, string[]>();
  for (const edge of edges) {
    const key = edge.from < edge.to ? `${edge.from}|${edge.to}` : `${edge.to}|${edge.from}`;
    const list = groups.get(key) ?? [];
    list.push(edge.id);
    groups.set(key, list);
  }

  const lanes = new Map<string, number>();
  let maxGroupSize = 1;
  for (const ids of groups.values()) {
    maxGroupSize = Math.max(maxGroupSize, ids.length);
    const center = (ids.length - 1) / 2;
    ids.forEach((id, index) => {
      lanes.set(id, index - center);
    });
  }
  return { lanes, maxGroupSize };
}

export function computeFlowLayout(
  nodes: readonly { col: number; row: number }[],
  maxParallelEdges = 1,
): FlowLayoutConfig {
  const maxCol = nodes.reduce((max, n) => Math.max(max, n.col), 0);
  const maxRow = nodes.reduce((max, n) => Math.max(max, n.row), 0);
  const colPitch = maxCol === 1 && maxParallelEdges > 1 ? 300 : 216;
  const rowPitch = 132;
  const padX = 28;
  const padY = maxParallelEdges > 1 ? 54 : 36;
  const nodeWidth = 122;
  const nodeHeight = maxParallelEdges >= 3 ? 108 : maxParallelEdges === 2 ? 78 : 56;
  return {
    maxCol,
    maxRow,
    colPitch,
    rowPitch,
    padX,
    padY,
    nodeWidth,
    nodeHeight,
    width: padX * 2 + maxCol * colPitch + nodeWidth,
    height: padY * 2 + maxRow * rowPitch + nodeHeight,
  };
}
