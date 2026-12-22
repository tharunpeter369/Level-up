import Fastify, { type FastifyServerOptions } from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { registerErrorHandling } from "./lib/error-handler.ts";
import { healthRoutes } from "./modules/health/health.routes.ts";
import { registerCurrentUser, SINGLE_USER_ID } from "./modules/users/single-user.ts";

export interface AppDependencies {
  checkDatabase: () => Promise<void>;
  logger?: FastifyServerOptions["logger"];
  /** Single-user mode (SU-2): every request acts as this user. Tests can pass another id. */
  currentUserId?: string;
}

/**
 * Creates and configures the Fastify app without starting a server.
 * `server.ts` calls `listen()`; tests call `app.inject()` instead.
 */
export async function buildApp({
  checkDatabase,
  logger = false,
  currentUserId = SINGLE_USER_ID,
}: AppDependencies) {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();

  // Route schemas are Zod schemas: these compile them into validators and serializers.
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Before any routes, so every route plugin inherits it.
  registerErrorHandling(app);
  registerCurrentUser(app, currentUserId);

  await app.register(healthRoutes, { checkDatabase });

  return app;
}
