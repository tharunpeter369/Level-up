// Release 1 access check (spec REL-2). The API has a public address, but only our website may use
// it: the website sends a shared secret with every request. Phase 2 login adds real users on top.
import { createHash, timingSafeEqual } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { UnauthorizedError } from "./errors.ts";

/** Open on purpose: the host's health check and the keep-awake ping call it without a secret. */
const PUBLIC_ROUTE = "/health";

/**
 * Compares without leaking how many characters matched: `===` stops at the first difference,
 * so its timing gives hints. Hashing first makes both sides equally long, as timingSafeEqual needs.
 */
function isSameSecret(received: string, expected: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(received), hash(expected));
}

/** Every route except /health answers 401 without the secret. Register before any routes. */
export function registerApiSecretCheck(app: FastifyInstance, secret: string): void {
  app.addHook("onRequest", async (request) => {
    // The matched route, not the raw URL, so "/health?x=1" works and "/health/../x" can't slip by.
    if (request.routeOptions.url === PUBLIC_ROUTE) return;
    if (!isSameSecret(request.headers.authorization ?? "", `Bearer ${secret}`)) {
      throw new UnauthorizedError();
    }
  });
}
