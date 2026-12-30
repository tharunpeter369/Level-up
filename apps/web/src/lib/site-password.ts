// Release 1 password in front of the whole website (spec REL-1), used by src/proxy.ts.
// It uses HTTP Basic auth: the browser shows its own password box and then sends
// `Authorization: Basic base64("name:password")` with every request. Phase 2 login replaces it.
import { createHash, timingSafeEqual } from "node:crypto";

export type SiteAccess = "allowed" | "password-needed" | "not-configured";

/** The password from a Basic header, or undefined. The name before the first ":" is ignored. */
function readPassword(header: string | null): string | undefined {
  const encoded = /^Basic (.+)$/i.exec(header ?? "")?.[1];
  if (!encoded) return undefined;
  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const colon = decoded.indexOf(":");
  return colon === -1 ? undefined : decoded.slice(colon + 1);
}

/** Takes the same time however many characters match, so timing gives no hints. */
function isSamePassword(received: string, expected: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(received), hash(expected));
}

/**
 * Without a configured password, development is open but production is closed: forgetting the
 * setting must never put the site online unprotected.
 */
export function checkSiteAccess(
  header: string | null,
  sitePassword: string | undefined,
  isProduction: boolean,
): SiteAccess {
  if (!sitePassword) return isProduction ? "not-configured" : "allowed";
  const received = readPassword(header);
  return received !== undefined && isSamePassword(received, sitePassword)
    ? "allowed"
    : "password-needed";
}
