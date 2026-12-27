import {
  CreateStudySessionSchema,
  CurrentStudySessionSchema,
  IdParamsSchema,
  StartStudySessionResponseSchema,
  StartStudySessionSchema,
  StopStudySessionResponseSchema,
  StopStudySessionSchema,
  StudySessionFormOptionsSchema,
  StudySessionItemSchema,
  StudySessionListQuerySchema,
  StudySessionListSchema,
  UpdateStudySessionSchema,
} from "@skillforge/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { StudySessionsService } from "./study-sessions.service.ts";

// Schemas validate every request and response; each handler forwards straight to the service.
export const studySessionsRoutes: FastifyPluginAsyncZod<{ service: StudySessionsService }> = async (
  app,
  { service },
) => {
  app.get(
    "/study-sessions/form-options",
    { schema: { response: { 200: StudySessionFormOptionsSchema } } },
    (request) => service.formOptions(request.userId),
  );

  app.get(
    "/study-sessions/current",
    { schema: { response: { 200: CurrentStudySessionSchema } } },
    (request) => service.current(request.userId),
  );

  app.post(
    "/study-sessions/start",
    {
      schema: { body: StartStudySessionSchema, response: { 201: StartStudySessionResponseSchema } },
    },
    async (request, reply) =>
      reply.code(201).send(await service.start(request.userId, request.body)),
  );

  app.post(
    "/study-sessions/stop",
    { schema: { body: StopStudySessionSchema, response: { 200: StopStudySessionResponseSchema } } },
    (request) => service.stop(request.userId, request.body),
  );

  app.get(
    "/study-sessions",
    {
      schema: {
        querystring: StudySessionListQuerySchema,
        response: { 200: StudySessionListSchema },
      },
    },
    (request) => service.list(request.userId, request.query),
  );

  app.post(
    "/study-sessions",
    { schema: { body: CreateStudySessionSchema, response: { 201: StudySessionItemSchema } } },
    async (request, reply) =>
      reply.code(201).send(await service.create(request.userId, request.body)),
  );

  app.patch(
    "/study-sessions/:id",
    {
      schema: {
        params: IdParamsSchema,
        body: UpdateStudySessionSchema,
        response: { 200: StudySessionItemSchema },
      },
    },
    (request) => service.update(request.userId, request.params.id, request.body),
  );

  app.delete(
    "/study-sessions/:id",
    { schema: { params: IdParamsSchema } },
    async (request, reply) => {
      await service.remove(request.userId, request.params.id);
      return reply.code(204).send();
    },
  );
};
