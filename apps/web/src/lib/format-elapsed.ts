/** Seconds → "12:05", or "1:02:05" from one hour on. */
export function formatElapsed(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  const minutesAndSeconds = `${pad(minutes)}:${pad(safe % 60)}`;
  return hours > 0 ? `${String(hours)}:${minutesAndSeconds}` : minutesAndSeconds;
}
