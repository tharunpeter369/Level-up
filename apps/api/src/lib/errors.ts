import type { ErrorCode, ErrorDetail } from "@skillforge/shared";

/**
 * Base class for errors the app throws on purpose. Services throw these without knowing
 * anything about HTTP; the error handler (error-handler.ts) turns them into responses.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly details: ErrorDetail[] | undefined;

  constructor(
    code: ErrorCode,
    statusCode: number,
    message: string,
    options?: ErrorOptions & { details?: ErrorDetail[] },
  ) {
    super(message, options);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = options?.details;
  }
}

/** Input breaks a business rule a schema can't express, e.g. "date is in the future". */
export class ValidationError extends AppError {
  constructor(message: string, details?: ErrorDetail[]) {
    super("VALIDATION_ERROR", 400, message, { details });
  }
}

/** The caller didn't prove who they are. */
export class UnauthorizedError extends AppError {
  constructor(message = "Not authorized") {
    super("UNAUTHORIZED", 401, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You don't have access to this resource") {
    super("FORBIDDEN", 403, message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Not found") {
    super("NOT_FOUND", 404, message);
  }
}

/** The request clashes with the current state, e.g. starting a second timer. */
export class ConflictError extends AppError {
  constructor(message: string) {
    super("CONFLICT", 409, message);
  }
}
