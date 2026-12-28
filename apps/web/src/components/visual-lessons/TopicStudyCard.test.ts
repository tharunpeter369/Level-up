import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getStudyCard } from "../../content/visual-lessons.ts";
import { TopicStudyCard } from "./TopicStudyCard.tsx";

describe("TopicStudyCard SSR rendering", () => {
  it("renders ArrayStepPlayer, FlowStepPlayer, and ComparePlayer cards cleanly", () => {
    const cases: [number, string, string][] = [
      [2, "two-pointers", "Pair sum on a sorted array"],
      [2, "sliding-window-fixed-and-variable", "Fixed window of size 3"],
      [
        1,
        "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
        "Find user by email in 100,000 rows",
      ],
      [
        1,
        "row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking",
        "Two checkouts for the last 1 item",
      ],
      [
        1,
        "what-happens-when-you-type-a-url-and-press-enter-end-to-end",
        "From Enter key to painted pixels",
      ],
    ];

    for (const [moduleNumber, slug, expectedTitle] of cases) {
      const card = getStudyCard(moduleNumber, slug);
      expect(card, `Missing card ${String(moduleNumber)}:${slug}`).toBeDefined();
      if (!card) continue;
      const html = renderToStaticMarkup(createElement(TopicStudyCard, { card }));
      expect(html).toContain(expectedTitle);
      expect(html).toContain("<svg");
      expect(html).toContain("Reading: Default");
      expect(html).toContain("Step 1 of");
      expect(html).toContain("Back");
      expect(html).toContain("Next");
      expect(html).toContain("Play");
      expect(html).toContain("Reset");
    }
  });

  it("renders study-card-only Module 2.2 topics without an SVG player", () => {
    const card = getStudyCard(2, "arrays-and-hashing");
    expect(card).toBeDefined();
    if (!card) return;
    const html = renderToStaticMarkup(createElement(TopicStudyCard, { card }));
    expect(html).toContain("See it · Study card");
    expect(html).toContain("Everyday picture");
    expect(html).toContain("Watch out (common trap)");
    expect(html).not.toContain("<svg");
  });
});
