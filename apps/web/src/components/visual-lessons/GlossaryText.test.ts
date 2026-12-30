import { describe, expect, it } from "vitest";
import { SHARED_GLOSSARY } from "../../content/glossary.ts";
import { glossaryPerPiece, splitGlossarySegments } from "./GlossaryText.tsx";

describe("GlossaryText inline matching", () => {
  const entries = SHARED_GLOSSARY.map((g) => ({
    term: g.term,
    aliases: g.aliases,
    plain: g.plain,
  }));

  it("matches whole words only and avoids false substrings like score or rapid", () => {
    const segs = splitGlossarySegments("Your high score improved rapidly.", entries);
    expect(segs.some((s) => s.entry)).toBe(false);
  });

  it("highlights only the first occurrence of each glossary entry per text block", () => {
    const segs = splitGlossarySegments(
      "A 4-core CPU runs 4 cores at once, and each core runs 1 thread.",
      entries,
    );
    const hits = segs.filter((s) => s.entry?.term === "CPU core");
    expect(hits.length).toBe(1);
  });

  it("matches punctuation-bearing terms like wait() and os.cpus().length", () => {
    const segs = splitGlossarySegments(
      "Parent calls wait() and sizes pools with os.cpus().length.",
      entries,
    );
    const matchedTerms = segs.filter((s) => s.entry).map((s) => s.entry?.term);
    expect(matchedTerms).toContain("wait()");
    expect(matchedTerms).toContain("os.cpus().length");
  });

  it("underlines a term once across several pieces of text", () => {
    const entries = [
      { term: "thread", aliases: ["threads"], plain: "a worker" },
      { term: "heap", plain: "shared memory" },
    ];
    const terms = glossaryPerPiece(["A thread runs.", "Two threads share the heap."], entries);
    expect(terms.map((list) => list.map((entry) => entry.term))).toEqual([
      ["thread", "heap"],
      ["heap"],
    ]);
  });
});
