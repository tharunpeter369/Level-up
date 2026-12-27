import {
  DoneWhenCheckResponseSchema,
  IdParamsSchema,
  ItemIdParamsSchema,
  ModuleDetailSchema,
  SaveTopicNoteResponseSchema,
  SaveTopicNoteSchema,
  SetDoneWhenCheckSchema,
  SyllabusQuerySchema,
  SyllabusResponseSchema,
  TopicDetailSchema,
  TopicProgressResponseSchema,
  UpdateTopicProgressSchema,
} from "@skillforge/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { SyllabusService } from "./syllabus.service.ts";

export const syllabusRoutes: FastifyPluginAsyncZod<{ service: SyllabusService }> = async (
  app,
  { service },
) => {
  app.get(
    "/syllabus",
    { schema: { querystring: SyllabusQuerySchema, response: { 200: SyllabusResponseSchema } } },
    (request) => service.list(request.userId, request.query),
  );

  app.get(
    "/modules/:id",
    { schema: { params: IdParamsSchema, response: { 200: ModuleDetailSchema } } },
    (request) => service.getModule(request.userId, request.params.id),
  );

  app.put(
    "/done-when/:itemId/check",
    {
      schema: {
        params: ItemIdParamsSchema,
        body: SetDoneWhenCheckSchema,
        response: { 200: DoneWhenCheckResponseSchema },
      },
    },
    (request) => service.setDoneWhenCheck(request.userId, request.params.itemId, request.body),
  );

  app.get(
    "/topics/:id",
    { schema: { params: IdParamsSchema, response: { 200: TopicDetailSchema } } },
    (request) => service.getTopic(request.userId, request.params.id),
  );

  app.patch(
    "/topics/:id/progress",
    {
      schema: {
        params: IdParamsSchema,
        body: UpdateTopicProgressSchema,
        response: { 200: TopicProgressResponseSchema },
      },
    },
    (request) => service.updateTopicStatus(request.userId, request.params.id, request.body.status),
  );

  app.put(
    "/topics/:id/note",
    {
      schema: {
        params: IdParamsSchema,
        body: SaveTopicNoteSchema,
        response: { 200: SaveTopicNoteResponseSchema },
      },
    },
    (request) => service.saveTopicNote(request.userId, request.params.id, request.body),
  );
};
