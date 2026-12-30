// Settings shared by every request from the website's server to the API.

/**
 * The API's free host stops it after 15 quiet minutes and needs about a minute to start it again.
 * Wait longer than that, so the first click after a break is slow instead of an error.
 */
export const API_TIMEOUT_MS = 90_000;

/** Proves to the API that the request comes from our website (spec REL-2). Empty locally. */
export function apiAuthHeaders(secret: string | undefined): Record<string, string> {
  return secret ? { authorization: `Bearer ${secret}` } : {};
}
