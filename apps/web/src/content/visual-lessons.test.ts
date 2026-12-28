import { StudyCardSchema } from "@skillforge/shared";
import { describe, expect, it } from "vitest";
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
    ).toBe("compare");
    expect(
      getStudyCard(1, "what-happens-when-you-type-a-url-and-press-enter-end-to-end")?.visual?.kind,
    ).toBe("flow");
  });

  it("covers all 17 Core topics in Module 2.2", () => {
    const mod2Cards = STUDY_CARDS.filter((card) => card.moduleNumber === 2);
    expect(mod2Cards.length).toBe(17);
    expect(getStudyCard(99, "missing")).toBeUndefined();
  });
});
