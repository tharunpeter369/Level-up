import { VisualLessonSchema } from "@skillforge/shared";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getStudyCard, STUDY_CARDS } from "../../content/visual-lessons.ts";
import { TopicStudyCard } from "./TopicStudyCard.tsx";
import { VisualLessonPlayer } from "./VisualLessonPlayer.tsx";

const STORY_CARDS = STUDY_CARDS.flatMap((card) =>
  card.visual?.kind === "story" ? [{ slug: card.slug, card, visual: card.visual }] : [],
);

const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");

describe("TopicStudyCard SSR rendering", () => {
  it("renders the array lessons of Module 2 with all three tabs", () => {
    const cases: [number, string, string][] = [
      [2, "two-pointers", "Pair sum on a sorted array"],
      [2, "sliding-window-fixed-and-variable", "Fixed window of size 3"],
    ];

    for (const [moduleNumber, slug, expectedTitle] of cases) {
      const card = getStudyCard(moduleNumber, slug);
      expect(card, `Missing card ${String(moduleNumber)}:${slug}`).toBeDefined();
      if (!card) continue;
      const html = renderToStaticMarkup(
        createElement(TopicStudyCard, {
          card,
          prerequisiteLinks: [{ href: "/topics/mock-id", label: "Processes vs threads" }],
        }),
      );
      expect(html).toContain("New to this? Read first:");
      expect(html).toContain("Processes vs threads →");
      expect(html).toContain(expectedTitle);
      expect(html).toContain("<svg");
      expect(html).toContain("Reading: Default");
      expect(html).toContain("Type:");
      expect(html).toContain('role="tablist"');
      expect(html).toContain("1 · Learn");
      expect(html).toContain("2 · Practice");
      expect(html).toContain("3 · Interview");
      expect(html).toContain("Before you code · Decision guide");
      expect(html).toContain("If yes →");
      expect(html).toContain("If no →");
      expect(html).toContain("Start from zero · What is it?");
      expect(html).toContain("How it works (step by step)");
      expect(html).toContain("Words to know (simple meaning)");
      expect(html).toContain("Where real apps use this");
      expect(html).toContain("Edge cases to check");
      expect(html).toContain("Interview point of view");
      expect(html).toContain("Quick check (tap one answer)");
      if (slug === "two-pointers") {
        expect(html).toContain("മലയാളം");
        expect(html).toContain("More variations (2 bonus animations)");
        expect(html).toContain("Fill the missing line");
        expect(html).toContain("Which pattern fits?");
        expect(html).toContain("Bonus 1 · Find ALL matching pairs (target = 6)");
        expect(html).toContain("Bonus 2 · Same-direction slow/fast (remove duplicates)");
      }
      expect(html).toContain("Step 1 of");
      expect(html).toContain("Back");
      expect(html).toContain("Next");
      expect(html).toContain("Play");
      expect(html).toContain("Reset");
    }
  });

  it("renders the flow and compare players", () => {
    const flow = renderToStaticMarkup(
      createElement(VisualLessonPlayer, {
        lesson: VisualLessonSchema.parse({
          kind: "flow",
          title: "One request",
          goal: "See who asks whom",
          nodes: [
            { id: "app", label: "App", col: 0, row: 0 },
            { id: "db", label: "Database", col: 1, row: 0 },
          ],
          edges: [{ id: "ask", from: "app", to: "db", label: "query" }],
          steps: [
            { caption: "The app asks.", activeEdgeIds: ["ask"] },
            { caption: "The database answers." },
          ],
        }),
      }),
    );
    expect(flow).toContain("One request");
    expect(flow).toContain("Database");
    expect(flow).toContain("Step 1 of 2");

    const side = (title: string, progress: number) => ({
      title,
      detail: "rows read",
      metric: String(progress),
      progress,
      tone: "ok",
    });
    const compare = renderToStaticMarkup(
      createElement(VisualLessonPlayer, {
        lesson: VisualLessonSchema.parse({
          kind: "compare",
          title: "Two ways",
          goal: "See the difference",
          leftLabel: "Slow way",
          rightLabel: "Smart way",
          steps: [
            { caption: "Start.", left: side("Full scan", 10), right: side("Index", 5) },
            { caption: "End.", left: side("Full scan", 100), right: side("Index", 6) },
          ],
        }),
      }),
    );
    expect(compare).toContain("Two ways");
    expect(compare).toContain("Full scan");
    expect(compare).toContain("Step 1 of 2");
  });

  it.each(STORY_CARDS)("renders the animated story of $slug", ({ card, visual }) => {
    const html = renderToStaticMarkup(
      createElement(TopicStudyCard, {
        card,
        prerequisiteLinks: [{ href: "/topics/mock-id", label: "An earlier lesson" }],
      }),
    );
    expect(html).toContain("New to this? Read first:");
    expect(html).toContain("An earlier lesson →");
    expect(html).toContain(`${String(visual.durationSeconds)}s animated explainer`);
    for (const step of visual.steps) expect(html).toContain(escapeHtml(step.label));
    expect(html).toContain("<svg");
  });

  it("renders study-card-only Module 2.2 topics without an SVG player", () => {
    const card = getStudyCard(2, "arrays-and-hashing");
    expect(card).toBeDefined();
    if (!card) return;
    const html = renderToStaticMarkup(
      createElement(TopicStudyCard, {
        card,
        prerequisiteLinks: [{ href: "/topics/mock-id", label: "Processes vs threads" }],
      }),
    );
    expect(html).toContain("New to this? Read first:");
    expect(html).toContain("Processes vs threads →");
    expect(html).toContain("See it · Study card");
    expect(html).toContain("Everyday picture");
    expect(html).toContain("Watch out (common trap)");
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain("<svg");
  });

  it("renders lesson sections as headings, tables, numbered steps, and paragraphs", () => {
    const card = getStudyCard(1, "processes-vs-threads-context-switching-cpu-scheduling-basics");
    expect(card).toBeDefined();
    if (!card) return;
    const html = renderToStaticMarkup(createElement(TopicStudyCard, { card }));
    expect(html).toContain("CPU scheduling: who runs next?</h3>");
    expect(html).toContain('<th scope="col">In the restaurant</th>');
    expect(html).toContain('<th scope="row">Waiting</th>');
    expect(html).toMatch(/<ol[^>]*><li><span>Pause /);
  });

  it("shows when a topic matters in real work, and leaves the part out when a card has none", () => {
    const withPart = getStudyCard(
      1,
      "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
    );
    const without = getStudyCard(2, "two-pointers");
    if (!withPart || !without) throw new Error("Missing card");
    const html = renderToStaticMarkup(createElement(TopicStudyCard, { card: withPart }));
    expect(html).toContain("When will I need this in real work?</h3>");
    expect(html).toContain("What you notice");
    expect(html).toContain("What to think");
    expect(html).toContain("What to do");
    expect(renderToStaticMarkup(createElement(TopicStudyCard, { card: without }))).not.toContain(
      "When will I need this in real work?",
    );
  });
});
