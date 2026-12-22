import type { ParsedModule, ParsedSection, ParsedSyllabus } from "./types.ts";

/** "HTTP/2 (headers)" → "http-2-headers" */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // anything that isn't a letter or digit becomes a dash
    .replace(/^-|-$/g, ""); // no dash at the start or end
}

/** Cleans an item's text and works out its id: `Tries {#trie}` → text "Tries", slug "trie". */
function readItem(raw: string): { text: string; slug: string } {
  const customId = /\{#([\w-]+)\}\s*$/.exec(raw);
  const text = raw
    .replace(/\{#[\w-]+\}\s*$/, "")
    .replaceAll("**", "")
    .trim();
  return { text, slug: customId?.[1] ?? slugify(text) };
}

/** "You can do A; and fix B." → two items: "You can do A" and "fix B" */
function readDoneWhen(paragraph: string): ParsedModule["doneWhen"] {
  return paragraph
    .trim()
    .replace(/\.$/, "")
    .split(";")
    .map((part) => readItem(part.trim().replace(/^and /, "")));
}

/**
 * Turns the syllabus Markdown into data (spec: docs/specs/phase-1.md, IMP-1 to IMP-7, IMP-11).
 * Reads one line at a time and remembers which module and section it is in.
 */
export function parseSyllabus(markdown: string): ParsedSyllabus {
  const modules: ParsedModule[] = [];

  // Where we are in the file right now
  let currentModule: ParsedModule | undefined;
  let currentSection: ParsedSection | undefined;
  // Topic slugs seen in the current module → the line they were on
  let slugLines = new Map<string, number>();

  for (const [index, line] of markdown.split("\n").entries()) {
    const lineNumber = index + 1;

    // "## ..." starts a new module, or leaves the modules ("## Roadmap")
    if (line.startsWith("## ")) {
      currentModule = undefined;
      currentSection = undefined;
      slugLines = new Map();

      const match = /^## Module (\d+): (.+)$/.exec(line);
      if (match) {
        currentModule = {
          number: Number(match[1]),
          title: match[2] ?? "",
          sections: [],
          doneWhen: [],
        };
        modules.push(currentModule);
      }
      continue;
    }

    // Not inside a module: ignore the line
    if (!currentModule) continue;

    // "### 2.2 Topics in Order" starts a new section in the current module
    const sectionMatch = /^### (\d+\.\d+) (.+)$/.exec(line);
    if (sectionMatch) {
      currentSection = {
        number: sectionMatch[1] ?? "",
        title: sectionMatch[2] ?? "",
        topics: [],
      };
      currentModule.sections.push(currentSection);
      continue;
    }

    // "**Done when:** ..." is the module's checklist
    const doneWhenMatch = /^\*\*Done when:\*\* (.+)$/.exec(line);
    if (doneWhenMatch) {
      currentModule.doneWhen = readDoneWhen(doneWhenMatch[1] ?? "");
      continue;
    }

    // "- [Core] Two pointers" or "2. [Adv] Interval DP" adds a topic to the current section
    const topicMatch = /^(?:-|\d+\.) \[(Core|Adv)\] (.+)$/.exec(line);
    if (topicMatch) {
      // Module 6 has no "###" headings: create one section for it, numbered "6.0"
      if (!currentSection) {
        currentSection = {
          number: `${String(currentModule.number)}.0`,
          title: currentModule.title,
          topics: [],
        };
        currentModule.sections.push(currentSection);
      }

      const { text, slug } = readItem(topicMatch[2] ?? "");

      const firstLine = slugLines.get(slug);
      if (firstLine !== undefined) {
        throw new Error(
          `Duplicate topic "${slug}" in module ${String(currentModule.number)}: lines ${String(firstLine)} and ${String(lineNumber)}. Rename one, or give it a {#custom-id}.`,
        );
      }
      slugLines.set(slug, lineNumber);

      currentSection.topics.push({
        slug,
        title: text,
        tier: topicMatch[1] === "Core" ? "core" : "adv",
      });
    }
  }

  // Drop sections that only had advice in them (no tagged topics)
  for (const m of modules) {
    m.sections = m.sections.filter((section) => section.topics.length > 0);
  }

  return { modules };
}
