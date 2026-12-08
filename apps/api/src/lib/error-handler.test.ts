import { ErrorResponseSchema } from "@skillforge/shared";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { buildApp } from "../app.ts";
import { ConflictError, NotFoundError, ValidationError } from "./errors.ts";

type App = Awaited<ReturnType<typeof buildApp>>;

describe("error handling (spec X-1)", () => {
  let app: App;
  let logLines: string[];

  beforeEach(async () => {
    logLines = [];
    app = await buildApp({
      checkDatabase: () => Promise.resolve(),
      logger: { level: "error", stream: { write: (line: string) => logLines.push(line) } },
    });

    // Test-only routes: added after buildApp(), before the first inject().
    app.get("/test/not-found", () => {
      throw new NotFoundError("Topic not found");
    });
    app.get("/test/conflict", () => {
      throw new ConflictError("A timer is already running");
    });
    app.get("/test/business-rule", () => {
      throw new ValidationError("Date can't be in the future", [
        { field: "body.date", message: "Must be today or earlier" },
      ]);
    });
    app.get("/test/crash", () => {
      throw new Error("connection to 10.0.0.5:5432 refused, password=hunter2");
    });
    app.post(
      "/test/validate",
      {
        schema: {
          body: z.object({ title: z.string().min(1), minutes: z.number().int().max(600) }),
        },
      },
      () => ({ ok: true }),
    );
    app.get(
      "/test/bad-response",
      { schema: { response: { 200: z.object({ id: z.string() }) } } },
      // Breaks its own response schema on purpose, as a bug would.
      () => ({ id: 123 }) as unknown as { id: string },
    );
  });

  afterEach(async () => {
    await app.close();
  });

  function errorOf(body: string) {
    return ErrorResponseSchema.parse(JSON.parse(body)).error;
  }

  it("turns a thrown NotFoundError into 404 NOT_FOUND with its message", async () => {
    const res = await app.inject({ method: "GET", url: "/test/not-found" });

    expect(res.statusCode).toBe(404);
    expect(errorOf(res.body)).toEqual({ code: "NOT_FOUND", message: "Topic not found" });
  });

  it("turns a thrown ConflictError into 409 CONFLICT", async () => {
    const res = await app.inject({ method: "GET", url: "/test/conflict" });

    expect(res.statusCode).toBe(409);
    expect(errorOf(res.body).code).toBe("CONFLICT");
  });

  it("keeps the details of a business-rule ValidationError", async () => {
    const res = await app.inject({ method: "GET", url: "/test/business-rule" });

    expect(res.statusCode).toBe(400);
    expect(errorOf(res.body)).toEqual({
      code: "VALIDATION_ERROR",
      message: "Date can't be in the future",
      details: [{ field: "body.date", message: "Must be today or earlier" }],
    });
  });

  it("reports schema validation failures per field", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/test/validate",
      payload: { title: "", minutes: 900 },
    });

    expect(res.statusCode).toBe(400);
    const error = errorOf(res.body);
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.details?.map((d) => d.field).sort()).toEqual(["body.minutes", "body.title"]);
  });

  it("answers malformed JSON with 400 BAD_REQUEST", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/test/validate",
      headers: { "content-type": "application/json" },
      payload: "{ not json",
    });

    expect(res.statusCode).toBe(400);
    expect(errorOf(res.body).code).toBe("BAD_REQUEST");
  });

  it("hides unexpected errors from the client but logs them in full", async () => {
    const res = await app.inject({ method: "GET", url: "/test/crash" });

    expect(res.statusCode).toBe(500);
    expect(errorOf(res.body)).toEqual({
      code: "INTERNAL_ERROR",
      message: "Something went wrong. Please try again.",
    });
    // Nothing internal leaks into the response…
    expect(res.body).not.toMatch(/10\.0\.0\.5|hunter2|at .*\.ts/);
    // …but the log has the real cause for debugging.
    expect(logLines.join("")).toContain("connection to 10.0.0.5:5432 refused");
  });

  it("treats a response that breaks its own schema as a 500 bug", async () => {
    const res = await app.inject({ method: "GET", url: "/test/bad-response" });

    expect(res.statusCode).toBe(500);
    expect(errorOf(res.body).code).toBe("INTERNAL_ERROR");
  });

  it("answers unknown routes with 404 in the same format", async () => {
    const res = await app.inject({ method: "DELETE", url: "/nope" });

    expect(res.statusCode).toBe(404);
    expect(errorOf(res.body)).toEqual({
      code: "NOT_FOUND",
      message: "Route DELETE /nope not found",
    });
  });
});
