import { describe, expect, it } from "vitest";
import { dataOrErrorPage } from "./page-data.ts";

const failed = (status: number) => () =>
  dataOrErrorPage({ ok: false, error: { status, message: "The API said no", details: [] } });

describe("dataOrErrorPage", () => {
  it("returns the data", () => {
    expect(dataOrErrorPage({ ok: true, data: 1 })).toBe(1);
  });

  it("shows the 404 page for something missing and for an address that can't exist", () => {
    expect(failed(404)).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(failed(400)).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });

  it("shows the error page when the API fails or can't be reached", () => {
    expect(failed(500)).toThrow("The API said no");
    expect(failed(0)).toThrow("The API said no");
  });
});
