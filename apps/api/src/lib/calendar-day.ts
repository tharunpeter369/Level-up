/** The calendar day at `now` in a timezone, as "YYYY-MM-DD". Days compare correctly as text. */
export function calendarDay(now: Date, timeZone: string): string {
  // The en-CA locale formats dates as 2026-12-28.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
