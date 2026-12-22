import {
  AttemptDeletedSchema,
  AttemptFieldsSchema,
  IdParamsSchema,
  LogProblemSchema,
  ProblemDetailSchema,
  ProblemFieldsSchema,
  ProblemFormOptionsSchema,
  ProblemListQuerySchema,
  ProblemListSchema,
  ProblemMatchQuerySchema,
  ProblemMatchSchema,
} from "@skillforge/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { ProblemsService } from "./problems.service.ts";

// The schemas validate everything, so each handler only passes the request to the service.
export const problemsRoutes: FastifyPluginAsyncZod<{ service: ProblemsService }> = async (
  app,
  { service },
) => {
  app.get(
    "/problems",
    { schema: { querystring: ProblemListQuerySchema, response: { 200: ProblemListSchema } } },
    (request) => service.list(request.userId, request.query),
  );

  app.post(
    "/problems",
    { schema: { body: LogProblemSchema, response: { 201: ProblemDetailSchema } } },
    async (request, reply) => reply.code(201).send(await service.log(request.userId, request.body)),
  );

  app.get(
    "/problems/form-options",
    { schema: { response: { 200: ProblemFormOptionsSchema } } },
    (request) => service.formOptions(request.userId),
  );

  app.get(
    "/problems/match",
    { schema: { querystring: ProblemMatchQuerySchema, response: { 200: ProblemMatchSchema } } },
    async (request) => ({ problem: await service.match(request.userId, request.query) }),
  );

  app.get(
    "/problems/:id",
    { schema: { params: IdParamsSchema, response: { 200: ProblemDetailSchema } } },
    (request) => service.get(request.userId, request.params.id),
  );

  app.patch(
    "/problems/:id",
    {
      schema: {
        params: IdParamsSchema,
        body: ProblemFieldsSchema,
        response: { 200: ProblemDetailSchema },
      },
    },
    (request) => service.update(request.userId, request.params.id, request.body),
  );

  app.delete("/problems/:id", { schema: { params: IdParamsSchema } }, async (request, reply) => {
    await service.remove(request.userId, request.params.id);
    return reply.code(204).send();
  });

  app.patch(
    "/attempts/:id",
    { schema: { params: IdParamsSchema, body: AttemptFieldsSchema } },
    async (request, reply) => {
      await service.updateAttempt(request.userId, request.params.id, request.body);
      return reply.code(204).send();
    },
  );

  app.delete(
    "/attempts/:id",
    { schema: { params: IdParamsSchema, response: { 200: AttemptDeletedSchema } } },
    (request) => service.removeAttempt(request.userId, request.params.id),
  );
};
