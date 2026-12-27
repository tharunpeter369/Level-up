import {
  CardArchiveResponseSchema,
  CardFieldsSchema,
  CardItemSchema,
  CardListQuerySchema,
  CardListSchema,
  IdParamsSchema,
} from "@skillforge/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { CardsService } from "./cards.service.ts";

export const cardsRoutes: FastifyPluginAsyncZod<{ service: CardsService }> = async (
  app,
  { service },
) => {
  app.get(
    "/cards",
    { schema: { querystring: CardListQuerySchema, response: { 200: CardListSchema } } },
    (request) => service.list(request.userId, request.query),
  );

  app.post(
    "/cards",
    { schema: { body: CardFieldsSchema, response: { 201: CardItemSchema } } },
    async (request, reply) => {
      const card = await service.create(request.userId, request.body);
      return reply.status(201).send(card);
    },
  );

  app.get(
    "/cards/:id",
    { schema: { params: IdParamsSchema, response: { 200: CardItemSchema } } },
    (request) => service.get(request.userId, request.params.id),
  );

  app.patch(
    "/cards/:id",
    {
      schema: {
        params: IdParamsSchema,
        body: CardFieldsSchema,
        response: { 200: CardItemSchema },
      },
    },
    (request) => service.update(request.userId, request.params.id, request.body),
  );

  app.delete(
    "/cards/:id",
    { schema: { params: IdParamsSchema, response: { 200: CardArchiveResponseSchema } } },
    (request) => service.archive(request.userId, request.params.id),
  );
};
