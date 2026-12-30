import { z } from "zod";

/** Machine-readable error codes. Clients branch on `code`, never on `message`. */
export const ErrorCodeSchema = z.enum([
  "VALIDATION_ERROR", // input failed a schema or a business rule (400)
  "BAD_REQUEST", // malformed request, e.g. invalid JSON (400)
  "UNAUTHORIZED", // the caller didn't prove who they are (401)
  "FORBIDDEN", // not allowed (403)
  "NOT_FOUND", // route or resource doesn't exist (404)
  "CONFLICT", // clashes with current state, e.g. a timer is already running (409)
  "PAYLOAD_TOO_LARGE", // 413
  "UNSUPPORTED_MEDIA_TYPE", // 415
  "INTERNAL_ERROR", // anything unexpected (500); details only in server logs
]);

export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

/** One problem with one input field, e.g. `{ field: "body.title", message: "Required" }`. */
export const ErrorDetailSchema = z.object({
  field: z.string(),
  message: z.string(),
});

export type ErrorDetail = z.infer<typeof ErrorDetailSchema>;

/** The body of every API error response (spec X-1). */
export const ErrorResponseSchema = z.object({
  error: z.object({
    code: ErrorCodeSchema,
    message: z.string(),
    /** Only for VALIDATION_ERROR: which inputs are wrong, so forms can show errors per field. */
    details: z.array(ErrorDetailSchema).optional(),
  }),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
