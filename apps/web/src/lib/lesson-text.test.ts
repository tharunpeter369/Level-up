import { describe, expect, it } from "vitest";
import { splitLead, splitParagraphs } from "./lesson-text.ts";

const sentence = (letter: string, length: number) => `${letter}${"x".repeat(length - 2)}.`;

describe("splitParagraphs", () => {
  it("uses the author's blank lines", () => {
    expect(splitParagraphs("One.\n\nTwo.\n \nThree.")).toEqual(["One.", "Two.", "Three."]);
  });

  it("keeps short text as one paragraph and handles empty text", () => {
    expect(splitParagraphs("Short. Still short.")).toEqual(["Short. Still short."]);
    expect(splitParagraphs("")).toEqual([]);
  });

  it("groups a long block into whole sentences without losing text", () => {
    const text = ["A", "B", "C", "D"].map((letter) => sentence(letter, 110)).join(" ");
    const parts = splitParagraphs(text);
    expect(parts).toHaveLength(2);
    expect(parts.join(" ")).toBe(text);
  });

  it("does not break after an abbreviation such as e.g.", () => {
    const text = `${"x".repeat(236)} e.g. ${sentence("P", 120)}`;
    expect(splitParagraphs(text)).toEqual([text]);
  });

  it("splits long Malayalam text too", () => {
    const text = ["ഒ", "ര", "ക"].map((letter) => sentence(letter, 130)).join(" ");
    expect(splitParagraphs(text).length).toBeGreaterThan(1);
  });
});

describe("splitLead", () => {
  it("separates a short title from its story", () => {
    expect(splitLead("Zombie process: it has finished.")).toEqual({
      lead: "Zombie process:",
      rest: "it has finished.",
    });
  });

  it("leaves text alone when there is no short title", () => {
    expect(splitLead("No title here.")).toEqual({ rest: "No title here." });
    const late = `${"x".repeat(100)}: later`;
    expect(splitLead(late)).toEqual({ rest: late });
  });
});
