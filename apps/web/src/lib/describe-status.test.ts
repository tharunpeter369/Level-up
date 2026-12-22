import { describe, expect, it } from "vitest";
import { describeStatus } from "./describe-status.ts";

describe("describeStatus", () => {
  it("says everything works only when the API and the database are both up", () => {
    expect(describeStatus({ api: "up", database: "up" }, true).tone).toBe("ok");
    expect(describeStatus({ api: "up", database: "down" }, true).tone).toBe("bad");
    expect(describeStatus({ api: "unreachable" }, true).tone).toBe("bad");
    expect(describeStatus({ api: "invalid-response" }, true).tone).toBe("bad");
  });

  it("names the command to run in development, but not in production", () => {
    expect(describeStatus({ api: "unreachable" }, true).text).toContain("pnpm dev");
    expect(describeStatus({ api: "unreachable" }, false).text).toBe("Can't reach the API.");
  });
});
