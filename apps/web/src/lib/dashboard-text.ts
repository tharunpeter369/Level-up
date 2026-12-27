/** Share solved without help as a rounded integer percentage (0 when count is 0). */
export function soloPercent(solvedWithoutHelp: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.min(solvedWithoutHelp, total) / total) * 100);
}

/** Scales a value against a chart maximum to 0–100%, keeping non-zero values visibly rendered. */
export function barPercent(value: number, max: number): number {
  if (value <= 0 || max <= 0) return 0;
  return Math.min(100, Math.max(4, Math.round((value / max) * 100)));
}

/** Formats a Monday ISO date ("2026-12-21") as a compact chart label ("21 Dec") in UTC. */
export function formatShortWeekLabel(mondayIso: string): string {
  const [year = 1970, month = 1, day = 1] = mondayIso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
