import { describe, expect, it } from "vitest";
import { formatElapsed } from "./format-elapsed.ts";

describe("formatElapsed", () => {
  it.each([
    [0, "00:00"],
    [725, "12:05"],
    [3599.9, "59:59"],
    [3725, "1:02:05"],
    [-3, "00:00"], // browser clock slightly behind the server
  ])("shows %s seconds as %s", (seconds, expected) => {
    expect(formatElapsed(seconds)).toBe(expected);
  });
});
