import { describe, expect, it } from "vitest";
import { z } from "zod";
import { callApi } from "./api-client.ts";

const Schema = z.object({ id: z.string() });

function setup(respond: () => Response) {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  const fetchFn: typeof fetch = (input, init) => {
    calls.push({ url: input instanceof URL ? input.href : "", init });
    return Promise.resolve(respond());
  };
  return { calls, options: { apiUrl: "http://api.test", fetchFn } };
}

describe("callApi", () => {
  it("sends the body as JSON and returns validated data", async () => {
    const { calls, options } = setup(() => Response.json({ id: "1" }));
    const result = await callApi(Schema, "/x", { method: "POST", body: { a: 1 } }, options);
    expect(result).toEqual({ ok: true, data: { id: "1" } });
    expect(calls[0]?.init).toMatchObject({ method: "POST", body: '{"a":1}' });
  });

  it("sends the API secret when there is one", async () => {
    const { calls, options } = setup(() => Response.json({ id: "1" }));
    await callApi(Schema, "/x", { method: "POST", body: {} }, { ...options, apiSecret: "s3cret" });
    expect(calls[0]?.init?.headers).toEqual({
      authorization: "Bearer s3cret",
      "content-type": "application/json",
    });
  });

  it("leaves empty query values out of the URL", async () => {
    const { calls, options } = setup(() => Response.json({ id: "1" }));
    await callApi(Schema, "/x", { query: { a: "b c", empty: "", missing: undefined } }, options);
    expect(calls[0]?.url).toBe("http://api.test/x?a=b+c");
  });

  it("passes on the API's message and field details", async () => {
    const details = [{ field: "body.title", message: "Enter a title" }];
    const { options } = setup(() =>
      Response.json(
        { error: { code: "VALIDATION_ERROR", message: "Bad", details } },
        { status: 400 },
      ),
    );
    expect(await callApi(Schema, "/x", {}, options)).toEqual({
      ok: false,
      error: { status: 400, message: "Bad", details },
    });
  });

  it("accepts an empty answer when none is expected", async () => {
    const { options } = setup(() => new Response(null, { status: 204 }));
    expect(await callApi(z.undefined(), "/x", {}, options)).toEqual({ ok: true, data: undefined });
  });

  it("reports an unreachable API and a wrong response shape instead of throwing", async () => {
    const offline: typeof fetch = () => Promise.reject(new TypeError("fetch failed"));
    const down = await callApi(Schema, "/x", {}, { apiUrl: "http://api.test", fetchFn: offline });
    const { options } = setup(() => Response.json({ id: 5 }));
    expect(down).toMatchObject({ ok: false, error: { status: 0 } });
    expect(await callApi(Schema, "/x", {}, options)).toMatchObject({ ok: false });
  });
});
