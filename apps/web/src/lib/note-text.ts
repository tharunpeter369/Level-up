/** Formats an ISO timestamp for the "Last saved" indicator on topic notes. */
export function formatNoteSavedAt(iso: string, timeZone?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

/** True when the current editor text differs from the last saved version. */
export function isNoteDirty(draft: string, savedBody: string): boolean {
  return draft !== savedBody;
}
