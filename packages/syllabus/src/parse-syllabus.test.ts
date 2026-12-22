// Tests for the syllabus parser, in the order to solve them. Work on one step at a time:
//   pnpm --filter @skillforge/syllabus exec vitest -t "Step 1"
import { describe, expect, it } from "vitest";
import realSyllabus from "../../../docs/top-1-percent-swe-syllabus.md?raw";
import { parseSyllabus } from "./parse-syllabus.ts";

/** Joins lines into a Markdown document, so line numbers are easy to count. */
const md = (...lines: string[]) => lines.join("\n");

describe("Step 1: modules (IMP-1)", () => {
  it("returns no modules for an empty file", () => {
    expect(parseSyllabus("")).toEqual({ modules: [] });
  });

  it("reads each module's number and title, in file order", () => {
    const { modules } = parseSyllabus(
      md("# Syllabus", "", "## Module 1: CS Fundamentals", "", "## Module 2: Data Structures"),
    );
    expect(modules.map((m) => [m.number, m.title])).toEqual([
      [1, "CS Fundamentals"],
      [2, "Data Structures"],
    ]);
  });
});

describe("Step 2: sections and topics (IMP-2, IMP-3, IMP-4)", () => {
  it("puts tagged list items into their section, with tier and slug", () => {
    const { modules } = parseSyllabus(
      md(
        "## Module 2: DSA",
        "### 2.1 Foundations",
        "- [Core] Big-O time",
        "### 2.2 Topics in Order",
        "1. [Core] Two pointers",
        "2. [Adv] Interval DP",
      ),
    );
    expect(modules[0]?.sections).toEqual([
      {
        number: "2.1",
        title: "Foundations",
        topics: [{ slug: "big-o-time", title: "Big-O time", tier: "core" }],
      },
      {
        number: "2.2",
        title: "Topics in Order",
        topics: [
          { slug: "two-pointers", title: "Two pointers", tier: "core" },
          { slug: "interval-dp", title: "Interval DP", tier: "adv" },
        ],
      },
    ]);
  });

  it("ignores ## headings that aren't modules, and everything under them", () => {
    const { modules } = parseSyllabus(
      md(
        "## How to Use",
        "- [Core] means must know",
        "## Module 1: CS",
        "### 1.1 OS",
        "- [Core] Threads",
        "## Roadmap",
        "### Phase 1: Foundations",
        "- [Core] Not a topic",
      ),
    );
    expect(modules).toHaveLength(1);
    expect(modules[0]?.sections.map((s) => s.number)).toEqual(["1.1"]);
    expect(modules[0]?.sections[0]?.topics.map((t) => t.title)).toEqual(["Threads"]);
  });
});

describe("Step 3: irregular parts of the file (IMP-2, IMP-3)", () => {
  it("ignores untagged items, and skips a section that has no tagged items", () => {
    const { modules } = parseSyllabus(
      md(
        "## Module 2: DSA",
        "### 2.2 Topics",
        "- [Core] Tries",
        "- Just some advice",
        "### 2.3 Practice Method",
        "- Don't solve randomly",
      ),
    );
    expect(modules[0]?.sections.map((s) => s.number)).toEqual(["2.2"]);
    expect(modules[0]?.sections[0]?.topics.map((t) => t.title)).toEqual(["Tries"]);
  });

  it("gives a module without ### headings one section numbered <n>.0", () => {
    const { modules } = parseSyllabus(
      md("## Module 6: Engineering Craft", "", "- [Core] Testing", "- [Adv] Terraform"),
    );
    expect(modules[0]?.sections).toEqual([
      {
        number: "6.0",
        title: "Engineering Craft",
        topics: [
          { slug: "testing", title: "Testing", tier: "core" },
          { slug: "terraform", title: "Terraform", tier: "adv" },
        ],
      },
    ]);
  });
});

describe("Step 4: clean titles and slugs (IMP-5, IMP-7)", () => {
  const topicFrom = (item: string) =>
    parseSyllabus(md("## Module 1: M", "### 1.1 S", item)).modules[0]?.sections[0]?.topics[0];

  it("removes bold markers from the title", () => {
    expect(topicFrom("- [Core] **Git in depth:** rebase, bisect")).toEqual({
      slug: "git-in-depth-rebase-bisect",
      title: "Git in depth: rebase, bisect",
      tier: "core",
    });
  });

  it("builds slugs from letters and digits only, joined by single dashes", () => {
    expect(topicFrom("- [Core] HTTP/1.1 vs HTTP/2 (headers)")?.slug).toBe(
      "http-1-1-vs-http-2-headers",
    );
  });

  it("uses {#custom-id} as the slug and removes it from the title", () => {
    expect(topicFrom("- [Adv] Tries and prefix trees {#tries}")).toEqual({
      slug: "tries",
      title: "Tries and prefix trees",
      tier: "adv",
    });
  });
});

describe('Step 5: "Done when" items (IMP-6)', () => {
  const doneWhenFrom = (paragraph: string) =>
    parseSyllabus(md("## Module 1: M", "### 1.1 S", "- [Core] T", "", paragraph)).modules[0]
      ?.doneWhen;

  it("splits at semicolons and drops a leading 'and' and the final period", () => {
    expect(doneWhenFrom("**Done when:** You can do A; explain B, C and D; and fix E.")).toEqual([
      { slug: "you-can-do-a", text: "You can do A" },
      { slug: "explain-b-c-and-d", text: "explain B, C and D" },
      { slug: "fix-e", text: "fix E" },
    ]);
  });

  it("supports {#custom-id} on an item", () => {
    expect(doneWhenFrom("**Done when:** Explain A {#a}; fix B.")).toEqual([
      { slug: "a", text: "Explain A" },
      { slug: "fix-b", text: "fix B" },
    ]);
  });

  it("returns no items for a module without a Done when", () => {
    expect(doneWhenFrom("Just a paragraph.")).toEqual([]);
  });
});

describe("Step 6: duplicate topics (IMP-7)", () => {
  it("throws an error naming both lines when a module has the same slug twice", () => {
    const text = md(
      "## Module 1: M", // line 1
      "### 1.1 A", // line 2
      "- [Core] Caching", // line 3
      "### 1.2 B", // line 4
      "- [Adv] Caching", // line 5
    );
    expect(() => parseSyllabus(text)).toThrow(/\b3\b.*\b5\b/);
  });

  it("allows the same slug in two different modules", () => {
    const text = md(
      "## Module 1: M",
      "### 1.1 A",
      "- [Core] Caching",
      "## Module 2: N",
      "### 2.1 B",
      "- [Core] Caching",
    );
    expect(parseSyllabus(text).modules).toHaveLength(2);
  });
});

describe("Step 7: the real syllabus", () => {
  const countTagged = (tag: string) =>
    realSyllabus.split("\n").filter((line) => new RegExp(`^(-|\\d+\\.) \\[${tag}\\] `).test(line))
      .length;

  it("finds all 9 modules and every tagged topic", () => {
    const { modules } = parseSyllabus(realSyllabus);
    const topics = modules.flatMap((m) => m.sections.flatMap((s) => s.topics));

    expect(modules.map((m) => m.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(topics.filter((t) => t.tier === "core")).toHaveLength(countTagged("Core"));
    expect(topics.filter((t) => t.tier === "adv")).toHaveLength(countTagged("Adv"));
  });

  it("finds the 20 problem patterns in section 2.2", () => {
    const patterns = parseSyllabus(realSyllabus).modules[1]?.sections.find(
      (s) => s.number === "2.2",
    )?.topics;
    expect(patterns).toHaveLength(20);
    expect(patterns?.[0]?.slug).toBe("arrays-and-hashing");
  });

  // Needs your syllabus edit: Module 2's "Done when" must use semicolons between its 3 skills.
  it("splits the Done when tests of modules 1, 2 and 8", () => {
    const { modules } = parseSyllabus(realSyllabus);
    expect([0, 1, 7].map((i) => modules[i]?.doneWhen.length)).toEqual([3, 3, 0]);
  });
});
