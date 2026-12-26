/** Formats whole minutes into a compact human duration: 45 → "45m", 125 → "2h 05m". */
export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${String(mins)}m`;
  if (mins === 0) return `${String(hours)}h`;
  return `${String(hours)}h ${String(mins).padStart(2, "0")}m`;
}

/** Formats a Monday ISO date ("2026-12-21") as "21 Dec – 27 Dec 2026" (UTC, zero drift). */
export function formatWeekRange(mondayIso: string): string {
  const [year = 1970, month = 1, day = 1] = mondayIso.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, day));
  const end = new Date(Date.UTC(year, month - 1, day + 6));
  const short = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const full = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${short.format(start)} – ${full.format(end)}`;
}
