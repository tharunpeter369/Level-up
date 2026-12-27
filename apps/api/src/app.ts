import Fastify, { type FastifyServerOptions } from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { registerErrorHandling } from "./lib/error-handler.ts";
import { cardsRoutes } from "./modules/cards/cards.routes.ts";
import type { CardsService } from "./modules/cards/cards.service.ts";
import { healthRoutes } from "./modules/health/health.routes.ts";
import { problemsRoutes } from "./modules/problems/problems.routes.ts";
import type { ProblemsService } from "./modules/problems/problems.service.ts";
import { studySessionsRoutes } from "./modules/study-sessions/study-sessions.routes.ts";
import type { StudySessionsService } from "./modules/study-sessions/study-sessions.service.ts";
import { syllabusRoutes } from "./modules/syllabus/syllabus.routes.ts";
import type { SyllabusService } from "./modules/syllabus/syllabus.service.ts";
import { registerCurrentUser, SINGLE_USER_ID } from "./modules/users/single-user.ts";

export interface AppDependencies {
  checkDatabase: () => Promise<void>;
  logger?: FastifyServerOptions["logger"];
  /** Single-user mode (SU-2): every request acts as this user. Tests can pass another id. */
  currentUserId?: string;
  /** Left out by tests that don't need it; its routes then don't exist. */
  cardsService?: CardsService;
  problemsService?: ProblemsService;
  studySessionsService?: StudySessionsService;
  syllabusService?: SyllabusService;
}

/**
 * Creates and configures the Fastify app without starting a server.
 * `server.ts` calls `listen()`; tests call `app.inject()` instead.
 */
export async function buildApp({
  checkDatabase,
  logger = false,
  currentUserId = SINGLE_USER_ID,
  cardsService,
  problemsService,
  studySessionsService,
  syllabusService,
}: AppDependencies) {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();

  // Route schemas are Zod schemas: these compile them into validators and serializers.
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Before any routes, so every route plugin inherits it.
  registerErrorHandling(app);
  registerCurrentUser(app, currentUserId);

  await app.register(healthRoutes, { checkDatabase });
  if (cardsService) await app.register(cardsRoutes, { service: cardsService });
  if (problemsService) await app.register(problemsRoutes, { service: problemsService });
  if (studySessionsService) {
    await app.register(studySessionsRoutes, { service: studySessionsService });
  }
  if (syllabusService) await app.register(syllabusRoutes, { service: syllabusService });

  return app;
}
