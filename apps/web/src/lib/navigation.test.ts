import { describe, expect, it } from "vitest";
import { isCurrentSection } from "./navigation.ts";

describe("isCurrentSection", () => {
  it("matches a page and everything below it", () => {
    expect(isCurrentSection("/problems", "/problems")).toBe(true);
    expect(isCurrentSection("/problems", "/problems/new")).toBe(true);
    expect(isCurrentSection("/syllabus", "/modules/abc")).toBe(true);
    expect(isCurrentSection("/syllabus", "/topics/xyz")).toBe(true);
  });

  it("doesn't match other pages, or names that only start the same", () => {
    expect(isCurrentSection("/problems", "/sessions")).toBe(false);
    expect(isCurrentSection("/problems", "/problems-archive")).toBe(false);
    expect(isCurrentSection("/cards", "/cards/new")).toBe(true);
  });

  it("matches the dashboard only on the home page", () => {
    expect(isCurrentSection("/", "/")).toBe(true);
    expect(isCurrentSection("/", "/problems")).toBe(false);
  });
});
