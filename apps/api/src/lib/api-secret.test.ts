import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "../app.ts";

const SECRET = "test-secret-that-is-at-least-32-chars";
type App = Awaited<ReturnType<typeof buildApp>>;

describe("API secret (spec REL-2)", () => {
  let app: App | undefined;

  afterEach(async () => {
    await app?.close();
  });

  async function get(url: string, authorization?: string, apiSecret: string | undefined = SECRET) {
    app = await buildApp({ checkDatabase: () => Promise.resolve(), apiSecret });
    return app.inject({ method: "GET", url, headers: authorization ? { authorization } : {} });
  }

  it("lets a request with the secret through", async () => {
    expect((await get("/health/ready", `Bearer ${SECRET}`)).statusCode).toBe(200);
  });

  it.each([
    ["no header", undefined],
    ["a wrong secret", "Bearer wrong"],
    ["the secret without Bearer", SECRET],
    ["only the start of the secret", `Bearer ${SECRET.slice(0, -1)}`],
  ])("answers 401 for %s", async (_name, authorization) => {
    const res = await get("/health/ready", authorization);
    expect(res.statusCode).toBe(401);
    expect(res.json()).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("answers 401 for unknown routes too, so nobody can list what exists", async () => {
    expect((await get("/nope")).statusCode).toBe(401);
  });

  it("keeps /health open for the host's health check", async () => {
    expect((await get("/health")).statusCode).toBe(200);
    await app?.close();
    expect((await get("/health?from=ping")).statusCode).toBe(200);
  });

  it("is off when no secret is configured (local development)", async () => {
    app = await buildApp({ checkDatabase: () => Promise.resolve() });
    expect((await app.inject({ method: "GET", url: "/health/ready" })).statusCode).toBe(200);
  });
});
