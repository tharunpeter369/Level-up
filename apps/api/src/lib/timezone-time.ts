// Pure timezone & calendar-week helpers (spec STUDY-4, STUDY-6).
// Uses built-in Intl only — zero extra date dependencies.

/** Extracts the calendar date ("YYYY-MM-DD") and 24-hour time ("HH:MM") of `instant` in `timeZone`. */
export function utcToZonedParts(instant: Date, timeZone: string): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}

/** Milliseconds to add to UTC to reach the wall-clock time shown in `timeZone` at `instant`. */
function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const num = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");
  const zonedAsUtc = Date.UTC(
    num("year"),
    num("month") - 1,
    num("day"),
    num("hour"),
    num("minute"),
    num("second"),
  );
  return zonedAsUtc - instant.getTime();
}

/** Converts a local wall-clock date + time (e.g. "2026-12-26", "12:00", "Asia/Kolkata") to UTC. */
export function zonedLocalToUtc(date: string, time: string, timeZone: string): Date {
  const [year = 1970, month = 1, day = 1] = date.split("-").map(Number);
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const guessMs = Date.UTC(year, month - 1, day, hour, minute, 0, 0);

  // Two passes handle DST transitions where the offset changes between the guess and actual instant.
  const first = guessMs - zoneOffsetMs(new Date(guessMs), timeZone);
  const second = guessMs - zoneOffsetMs(new Date(first), timeZone);
  return new Date(second);
}

/** Adds `days` (positive or negative) to a "YYYY-MM-DD" calendar day without timezone drift. */
export function addDays(day: string, days: number): string {
  const [year = 1970, month = 1, date = 1] = day.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, date + days));
  return utc.toISOString().slice(0, 10);
}

/** Returns the Monday ("YYYY-MM-DD") starting the week that contains `day` (STUDY-6). */
export function mondayOfWeek(day: string): string {
  const [year = 1970, month = 1, date = 1] = day.split("-").map(Number);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, date)).getUTCDay(); // Sun=0, Mon=1..Sat=6
  const daysSinceMonday = (dayOfWeek + 6) % 7;
  return addDays(day, -daysSinceMonday);
}
