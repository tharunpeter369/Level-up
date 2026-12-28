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

export function computeFlowLayout(nodes: readonly { col: number; row: number }[]): {
  maxCol: number;
  maxRow: number;
  width: number;
  height: number;
} {
  const maxCol = nodes.reduce((max, n) => Math.max(max, n.col), 0);
  const maxRow = nodes.reduce((max, n) => Math.max(max, n.row), 0);
  const colPitch = 148;
  const rowPitch = 104;
  const padX = 24;
  const padY = 30;
  const nodeWidth = 112;
  const nodeHeight = 56;
  return {
    maxCol,
    maxRow,
    width: padX * 2 + maxCol * colPitch + nodeWidth,
    height: padY * 2 + maxRow * rowPitch + nodeHeight,
  };
}
