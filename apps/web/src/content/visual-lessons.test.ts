import { StudyCardSchema } from "@skillforge/shared";
import { describe, expect, it } from "vitest";
import { SHARED_GLOSSARY } from "./glossary.ts";
import { getStudyCard, STUDY_CARDS } from "./visual-lessons.ts";

describe("authored visual lessons and study cards", () => {
  it("validates every study card against StudyCardSchema", () => {
    for (const card of STUDY_CARDS) {
      const parsed = StudyCardSchema.safeParse(card);
      expect(parsed.success, `Card ${String(card.moduleNumber)}:${card.slug} failed`).toBe(true);
    }
  });

  it("uses unique (moduleNumber, slug) keys", () => {
    const seen = new Set<string>();
    for (const card of STUDY_CARDS) {
      const key = `${String(card.moduleNumber)}:${card.slug}`;
      expect(seen.has(key), `Duplicate card key: ${key}`).toBe(false);
      seen.add(key);
    }
  });

  it("includes all 5 pilot visual lessons with the expected player kinds", () => {
    expect(getStudyCard(2, "two-pointers")?.visual?.kind).toBe("array");
    expect(getStudyCard(2, "sliding-window-fixed-and-variable")?.visual?.kind).toBe("array");
    expect(
      getStudyCard(1, "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help")
        ?.visual?.kind,
    ).toBe("compare");
    expect(
      getStudyCard(
        1,
        "row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking",
      )?.visual?.kind,
    ).toBe("flow");
    expect(
      getStudyCard(1, "what-happens-when-you-type-a-url-and-press-enter-end-to-end")?.visual?.kind,
    ).toBe("flow");
  });

  it("covers all 27 topics in Module 1 with unique slugs and zero backticks in prose", () => {
    const mod1Cards = STUDY_CARDS.filter((card) => card.moduleNumber === 1);
    expect(mod1Cards.length).toBe(27);
    for (const card of mod1Cards) {
      expect(card.category?.startsWith("Type:"), `Missing Type: category on ${card.slug}`).toBe(
        true,
      );
      expect(card.guide, `Missing guide on ${card.slug}`).toBeDefined();
      expect(card.guide?.translations?.ml, `Missing Malayalam on ${card.slug}`).toBeDefined();
      expect(card.oneLiner.includes("`"), `Backtick in oneLiner on ${card.slug}`).toBe(false);
    }
  });

  it("covers all 17 Core topics in Module 2.2", () => {
    const mod2Cards = STUDY_CARDS.filter((card) => card.moduleNumber === 2);
    expect(mod2Cards.length).toBe(17);
    expect(getStudyCard(99, "missing")).toBeUndefined();
  });

  it("uses the animated story player on the 4 CS Fundamentals opener topics with ML captions", () => {
    const storyCards = STUDY_CARDS.filter(
      (card) => card.moduleNumber === 1 && card.visual?.kind === "story",
    );
    expect(storyCards.length).toBe(4);

    const processCard = getStudyCard(
      1,
      "processes-vs-threads-context-switching-cpu-scheduling-basics",
    );
    expect(processCard?.visual?.kind).toBe("story");
    if (processCard?.visual?.kind === "story") {
      expect(processCard.visual.durationSeconds).toBe(35);
      expect(processCard.visual.steps.length).toBe(7);
      expect(processCard.visual.steps.some((s) => s.sceneId === "process-vs-thread-chrome")).toBe(
        true,
      );
      expect(processCard.visual.steps.every((s) => Boolean(s.mlCaption))).toBe(true);
    }

    const thirtySecondCases: [string, string][] = [
      [
        "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
        "memory-virtual-map",
      ],
      [
        "concurrency-race-conditions-mutexes-semaphores-deadlocks-and-how-to-prevent-them",
        "concurrency-deadlock-freeze",
      ],
      [
        "blocking-vs-non-blocking-i-o-async-i-o-and-how-epoll-kqueue-enable-node-s-model",
        "io-libuv-pool",
      ],
    ];

    for (const [slug, expectedScene] of thirtySecondCases) {
      const card = getStudyCard(1, slug);
      expect(card?.visual?.kind, `Expected story visual on ${slug}`).toBe("story");
      if (card?.visual?.kind === "story") {
        expect(card.visual.durationSeconds).toBe(30);
        expect(card.visual.steps.length).toBe(5);
        expect(card.visual.steps.every((s) => s.durationMs === 6000)).toBe(true);
        expect(card.visual.steps.every((s) => Boolean(s.mlCaption))).toBe(true);
        expect(card.visual.steps.some((s) => s.sceneId === expectedScene)).toBe(true);
        expect(card.visual.steps.some((s) => Boolean(s.predict))).toBe(true);
      }
    }
  });

  it("covers all key technical terms in Processes vs threads edge cases via glossary", () => {
    const card = getStudyCard(1, "processes-vs-threads-context-switching-cpu-scheduling-basics");
    expect(card?.guide?.edgeCases?.length).toBeGreaterThanOrEqual(3);
    expect(card?.guide?.seniorEdgeCases?.length).toBeGreaterThanOrEqual(2);
    expect(card?.guide?.translations?.ml?.seniorEdgeCases?.length).toBeGreaterThanOrEqual(2);

    const knownTerms = new Set<string>([
      ...(card?.guide?.wordsToKnow?.map((w) => w.term.toLowerCase()) ?? []),
      ...SHARED_GLOSSARY.flatMap((g) => [g.term, ...(g.aliases ?? [])]).map((t) => t.toLowerCase()),
    ]);
    for (const term of [
      "core",
      "thrashing",
      "thread pool",
      "fork",
      "copy-on-write",
      "pid",
      "wait()",
      "zombie process",
      "orphan process",
      "ram",
      "redis",
      "os.cpus().length",
    ]) {
      expect(knownTerms.has(term), `Missing glossary definition for "${term}"`).toBe(true);
    }
  });

  it("keeps SVG labels within safe box widths across all cards", () => {
    for (const card of STUDY_CARDS) {
      const visuals = [...(card.visual ? [card.visual] : []), ...(card.extraVisuals ?? [])];
      for (const visual of visuals) {
        if (visual.kind === "array") {
          for (const value of visual.values) {
            expect(
              String(value).length,
              `Array value too long in ${card.slug}: "${String(value)}"`,
            ).toBeLessThanOrEqual(12);
          }
          for (const step of visual.steps) {
            for (const highlight of step.highlights) {
              expect(
                (highlight.tag ?? "").length,
                `Array tag too long in ${card.slug}: "${highlight.tag ?? ""}"`,
              ).toBeLessThanOrEqual(14);
            }
          }
        } else if (visual.kind === "flow") {
          for (const node of visual.nodes) {
            expect(
              node.label.length,
              `Flow node label too long in ${card.slug}: "${node.label}"`,
            ).toBeLessThanOrEqual(14);
            expect(
              (node.sublabel ?? "").length,
              `Flow node sublabel too long in ${card.slug}: "${node.sublabel ?? ""}"`,
            ).toBeLessThanOrEqual(18);
          }
        } else if (visual.kind === "compare") {
          for (const step of visual.steps) {
            for (const side of [step.left, step.right]) {
              expect(
                side.title.length,
                `Compare title too long in ${card.slug}: "${side.title}"`,
              ).toBeLessThanOrEqual(29);
            }
          }
        }
      }
    }
  });
});
