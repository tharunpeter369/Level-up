import type { ErrorCode, ErrorResponse } from "@skillforge/shared";
import type { FastifyError, FastifyInstance } from "fastify";
import { hasZodFastifySchemaValidationErrors } from "fastify-type-provider-zod";
import { AppError } from "./errors.ts";

/** Status codes Fastify itself uses for client errors, mapped to our codes. */
const CLIENT_ERROR_CODES: Partial<Record<number, ErrorCode>> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  415: "UNSUPPORTED_MEDIA_TYPE",
};

function errorBody(code: ErrorCode, message: string, details?: ErrorResponse["error"]["details"]) {
  const body: ErrorResponse = { error: { code, message } };
  if (details) body.error.details = details;
  return body;
}

/**
 * Turns every error into `{ error: { code, message } }` (spec X-1).
 * Register before any routes: Fastify plugins inherit the handler that exists when they register.
 */
export function registerErrorHandling(app: FastifyInstance): void {
  app.setErrorHandler((error: FastifyError, request, reply) => {
    // 1. Request didn't match the route's Zod schema (body, query, params).
    if (hasZodFastifySchemaValidationErrors(error)) {
      const details = error.validation.map((issue) => ({
        field: `${error.validationContext ?? "request"}${issue.instancePath.replaceAll("/", ".")}`,
        message: issue.message ?? "Invalid value",
      }));
      return reply
        .code(400)
        .send(errorBody("VALIDATION_ERROR", "The request has invalid input", details));
    }

    // 2. Errors our code throws on purpose (NotFoundError, ConflictError…): safe to show.
    if (error instanceof AppError) {
      return reply.code(error.statusCode).send(errorBody(error.code, error.message, error.details));
    }

    // 3. Fastify's own client errors (invalid JSON, body too large…): their messages are safe.
    const status = error.statusCode ?? 500;
    if (status >= 400 && status < 500) {
      return reply
        .code(status)
        .send(errorBody(CLIENT_ERROR_CODES[status] ?? "BAD_REQUEST", error.message));
    }

    // 4. Anything else is a bug or an outage: full details go to the log, never to the client
    //    (no stack traces, SQL or file paths in responses).
    request.log.error({ err: error }, "Unhandled error");
    return reply
      .code(500)
      .send(errorBody("INTERNAL_ERROR", "Something went wrong. Please try again."));
  });

  app.setNotFoundHandler((request, reply) => {
    return reply
      .code(404)
      .send(errorBody("NOT_FOUND", `Route ${request.method} ${request.url} not found`));
  });
}
