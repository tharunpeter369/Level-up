import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "../../app.ts";
import { SINGLE_USER_ID } from "./single-user.ts";

type App = Awaited<ReturnType<typeof buildApp>>;

describe("current user (spec SU-2)", () => {
  let app: App | undefined;

  afterEach(async () => {
    await app?.close();
  });

  async function userIdSeenByRoute(currentUserId?: string) {
    app = await buildApp({ checkDatabase: () => Promise.resolve(), currentUserId });
    app.get("/test/whoami", (request) => ({ userId: request.userId }));
    const res = await app.inject({ method: "GET", url: "/test/whoami" });
    return res.json<{ userId: string }>().userId;
  }

  it("acts as the single user by default", async () => {
    expect(await userIdSeenByRoute()).toBe(SINGLE_USER_ID);
  });

  it("uses the injected user id, so tests (and Phase 2 login) can change who is acting", async () => {
    expect(await userIdSeenByRoute("11111111-1111-4111-8111-111111111111")).toBe(
      "11111111-1111-4111-8111-111111111111",
    );
  });
});
