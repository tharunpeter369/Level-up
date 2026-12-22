// Single-user mode (spec SU-1, SU-2). Phase 2 replaces this with GitHub login: the user id will
// come from the session instead of this constant, and feature code (which only reads
// `request.userId`) won't change.
import type { FastifyInstance } from "fastify";

/** The one user of Phase 1. A fixed, well-known id, so the seed can upsert it idempotently. */
export const SINGLE_USER_ID = "00000000-0000-4000-8000-000000000001";

declare module "fastify" {
  interface FastifyRequest {
    /** The current user. Every user-owned query must filter by it (spec SU-3). */
    userId: string;
  }
}

/** Sets `request.userId` on every request. Register before routes (root-level hook). */
export function registerCurrentUser(app: FastifyInstance, userId: string): void {
  app.decorateRequest("userId", "");
  app.addHook("onRequest", async (request) => {
    request.userId = userId;
  });
}
