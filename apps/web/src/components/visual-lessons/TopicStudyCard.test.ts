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

  it("renders the animated StoryPlayer across all 4 Module 1 story topics", () => {
    const cases: [string, string, string, string][] = [
      [
        "processes-vs-threads-context-switching-cpu-scheduling-basics",
        "35s animated explainer",
        "00:00 / 00:35",
        "6 · Chrome",
      ],
      [
        "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
        "30s animated explainer",
        "00:00 / 00:30",
        "2 · Virtual map",
      ],
      [
        "concurrency-race-conditions-mutexes-semaphores-deadlocks-and-how-to-prevent-them",
        "30s animated explainer",
        "00:00 / 00:30",
        "4 · Deadlock",
      ],
      [
        "blocking-vs-non-blocking-i-o-async-i-o-and-how-epoll-kqueue-enable-node-s-model",
        "30s animated explainer",
        "00:00 / 00:30",
        "4 · libuv pool",
      ],
    ];

    for (const [slug, badge, clock, chapter] of cases) {
      const card = getStudyCard(1, slug);
      expect(card, `Missing story card ${slug}`).toBeDefined();
      if (!card) continue;
      const html = renderToStaticMarkup(createElement(TopicStudyCard, { card }));
      expect(html).toContain(badge);
      expect(html).toContain(clock);
      expect(html).toContain(chapter);
      expect(html).toContain("<svg");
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
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain("<svg");
  });
});
