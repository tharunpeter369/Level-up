import { readFileSync } from "node:fs";
import { type LessonSection, StudyCardSchema } from "@skillforge/shared";
import { describe, expect, it } from "vitest";
// Test only: checks the lesson links against the real syllabus. The app itself must not import this package.
import { parseSyllabus } from "../../../../packages/syllabus/src/index.ts";
import { SHARED_GLOSSARY } from "./glossary.ts";
import { getStudyCard, STUDY_CARDS } from "./visual-lessons.ts";

const OS_LESSONS = [
  {
    slug: "processes-vs-threads-context-switching-cpu-scheduling-basics",
    titleParts: [/Process vs thread/, /Context switching/, /CPU scheduling/],
  },
  {
    slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
    titleParts: [/Stack vs heap/, /Virtual memory/, /Paging/, /Garbage collection/],
  },
  {
    slug: "concurrency-race-conditions-mutexes-semaphores-deadlocks-and-how-to-prevent-them",
    titleParts: [/Race condition/, /Mutex/, /Semaphore/, /Deadlock/],
  },
  {
    slug: "blocking-vs-non-blocking-i-o-async-i-o-and-how-epoll-kqueue-enable-node-s-model",
    titleParts: [/Blocking vs non-blocking/, /epoll and kqueue/, /event loop/i],
  },
  {
    slug: "file-systems-page-cache-system-calls",
    titleParts: [/File systems/, /Page cache/, /System calls/],
  },
];

const NETWORK_LESSONS = [
  {
    slug: "dns-resolution-step-by-step",
    titleParts: [/step by step/, /TTL/, /records/],
  },
  {
    slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
    titleParts: [/TCP\/IP model/, /TCP handshake/, /TCP vs UDP/],
  },
  {
    slug: "https-and-the-tls-handshake-certificates",
    titleParts: [/TLS handshake/, /Certificates/, /HTTPS/],
  },
  {
    slug: "http-1-1-vs-http-2-vs-http-3-status-codes-headers-caching-headers",
    titleParts: [/HTTP\/1\.1, HTTP\/2 and HTTP\/3/, /Status codes/, /Headers/, /Caching headers/],
  },
  {
    slug: "websockets-vs-server-sent-events-vs-long-polling",
    titleParts: [/WebSocket/, /Server-Sent Events/, /long polling/],
  },
  {
    slug: "cors-cookies-same-origin-policy",
    titleParts: [/CORS/, /Cookies/, /same origin/],
  },
  {
    slug: "what-happens-when-you-type-a-url-and-press-enter-end-to-end",
    titleParts: [/one minute/, /Step 1/, /Steps 2 to 4/, /Step 5/, /Step 6/],
  },
  {
    slug: "proxies-reverse-proxies-cdns-at-the-network-level-tcp-congestion-control-basics",
    titleParts: [/Forward proxy/, /reverse proxy/, /CDN/, /congestion control/],
  },
];

const DATABASE_LESSONS = [
  {
    slug: "sql-fluency-joins-group-by-subqueries-window-functions-ctes-learn-postgresql-properly-not-just-mongodb",
    titleParts: [/Joins/, /GROUP BY/, /[Ss]ubquer/, /CTE/, /[Ww]indow functions/],
  },
  {
    slug: "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
    titleParts: [/B-tree/, /[Cc]omposite/, /[Cc]overing/, /not help|does not use|not used/],
  },
  {
    slug: "transactions-and-acid-isolation-levels-and-their-anomalies-dirty-reads-phantom-reads-etc",
    titleParts: [/ACID/, /isolation levels/, /anomalies/],
  },
  { slug: "normalization-vs-denormalization", titleParts: [/Normalization/, /[Dd]enormalization/] },
  {
    slug: "row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking",
    titleParts: [/FOR UPDATE/, /Optimistic/, /Deadlock/, /SKIP LOCKED/],
  },
  {
    slug: "zero-downtime-database-migrations-expand-and-contract-pattern-safe-indexes-backfills",
    titleParts: [/[Ee]xpand/, /index/, /[Bb]ackfill/, /NOT NULL/],
  },
  {
    slug: "b-trees-vs-lsm-trees-write-ahead-logs-mvcc-vs-locking",
    titleParts: [/LSM/, /[Ww]rite-ahead log/, /MVCC/, /VACUUM/],
  },
  {
    slug: "query-planners-and-reading-explain-output",
    titleParts: [/planner/, /EXPLAIN/, /join/i],
  },
];

const DISTRIBUTED_LESSONS = [
  {
    slug: "cap-theorem-and-pacelc-consistency-models-strong-eventual-read-your-writes",
    titleParts: [/CAP/, /PACELC/, /[Cc]onsistency models/, /[Rr]ead-your-writes/],
  },
  {
    slug: "replication-and-partitioning-concepts",
    titleParts: [/[Rr]eplication/, /[Ss]harding|[Pp]artitioning/],
  },
  {
    slug: "idempotency-retries-and-why-exactly-once-delivery-is-hard",
    titleParts: [/[Ii]dempotency/, /[Rr]etr/, /exactly-once/i],
  },
  {
    slug: "consensus-raft-at-a-conceptual-level-clocks-and-ordering-leader-election",
    titleParts: [/[Cc]locks/, /[Ee]lect/, /[Mm]ajority/, /[Ff]encing/],
  },
];

const ARCHITECTURE_LESSONS = [
  {
    slug: "latency-numbers-every-programmer-should-know",
    titleParts: [/numbers/, /round trips/i, /p99/],
  },
  {
    slug: "cpu-caches-and-memory-locality-and-why-they-affect-performance",
    titleParts: [/cache/i, /line/, /[Ff]alse sharing/],
  },
];

/** Lessons written with the rules of docs/lesson-module-checklist.md (animated story, one section per title part). */
const STORY_LESSONS = [
  ...OS_LESSONS,
  ...NETWORK_LESSONS,
  ...DATABASE_LESSONS,
  ...DISTRIBUTED_LESSONS,
  ...ARCHITECTURE_LESSONS,
];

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

  it("links every card and every prerequisite to a real topic in the syllabus", () => {
    const markdown = readFileSync(
      new URL("../../../../docs/top-1-percent-swe-syllabus.md", import.meta.url),
      "utf8",
    );
    const topics = new Set(
      parseSyllabus(markdown).modules.flatMap((module) =>
        module.sections.flatMap((section) =>
          section.topics.map((topic) => `${String(module.number)}:${topic.slug}`),
        ),
      ),
    );
    const links = STUDY_CARDS.flatMap((card) => [card, ...(card.prerequisites ?? [])]);
    const broken = links
      .map((link) => `${String(link.moduleNumber)}:${link.slug}`)
      .filter((key) => !topics.has(key));
    expect(broken).toEqual([]);
  });

  it("keeps the array player for the first two coding patterns", () => {
    expect(getStudyCard(2, "two-pointers")?.visual?.kind).toBe("array");
    expect(getStudyCard(2, "sliding-window-fixed-and-variable")?.visual?.kind).toBe("array");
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

  describe.each(STORY_LESSONS)("Story lesson: $slug", ({ slug, titleParts }) => {
    const card = getStudyCard(1, slug);
    const guide = card?.guide;
    const ml = guide?.translations?.ml;

    it("has an animated story with captions slow enough to read", () => {
      const visual = card?.visual;
      if (visual?.kind !== "story") throw new Error("Expected a story visual");
      expect(visual.steps.reduce((sum, step) => sum + step.durationMs, 0)).toBe(
        visual.durationSeconds * 1000,
      );
      expect(visual.steps.every((step) => Boolean(step.mlCaption))).toBe(true);
      expect(visual.steps.some((step) => Boolean(step.predict))).toBe(true);
      expect(new Set(visual.steps.map((step) => step.sceneId)).size).toBe(visual.steps.length);
      for (const step of visual.steps) {
        const wordsPerMinute = step.caption.split(/\s+/).length / (step.durationMs / 60000);
        expect(wordsPerMinute, `Caption too fast: ${step.label}`).toBeLessThanOrEqual(200);
      }
    });

    it("teaches every part of the topic title in its own section", () => {
      const headings = guide?.sections?.map((section) => section.heading).join(" ") ?? "";
      for (const part of titleParts) expect(headings).toMatch(part);
    });

    it("says when the topic matters in real work", () => {
      expect(guide?.realWork?.length).toBeGreaterThanOrEqual(5);
    });

    it("has the same structure in both languages", () => {
      const shape = (sections: LessonSection[] | undefined) =>
        sections?.map((s) => [s.table?.rows.length, s.points?.length, s.numbered, s.code?.code]);
      expect(shape(ml?.sections)).toEqual(shape(guide?.sections));
      expect(ml?.analogyTable?.rows.length).toBe(guide?.analogyTable?.rows.length);
      for (const key of [
        "realWork",
        "thinkFirst",
        "howItWorks",
        "edgeCases",
        "seniorEdgeCases",
      ] as const) {
        expect(ml?.[key]?.length, key).toBe(guide?.[key]?.length);
      }
      expect(ml?.wordsToKnow?.map((w) => w.term)).toEqual(guide?.wordsToKnow?.map((w) => w.term));
      expect(ml?.interview?.qa.length).toBe(guide?.interview?.qa.length);
      expect(ml?.interview?.howItIsAsked.length).toBe(guide?.interview?.howItIsAsked.length);
      expect(ml?.patternDrill?.map((d) => [d.choices, d.answer])).toEqual(
        guide?.patternDrill?.map((d) => [d.choices, d.answer]),
      );
      const correct = (options: { isCorrect: boolean }[] | undefined) =>
        options?.map((option) => option.isCorrect);
      expect(correct(ml?.quiz?.options)).toEqual(correct(guide?.quiz?.options));
      expect(ml?.fadedCode?.options.map((o) => [o.label, o.isCorrect])).toEqual(
        guide?.fadedCode?.options.map((o) => [o.label, o.isCorrect]),
      );
    });

    it("mixes the position of the right answer", () => {
      const positions = guide?.patternDrill?.map((d) => d.choices.indexOf(d.answer)) ?? [];
      expect(positions.length).toBe(6);
      expect(new Set(positions).size).toBe(3);
    });

    it("keeps paragraphs short", () => {
      const texts = [
        guide?.whatIsIt,
        guide?.whyItMatters,
        guide?.realWorldUse,
        ...(guide?.sections?.map((section) => section.body) ?? []),
      ];
      for (const paragraph of texts.flatMap((text) => text?.split("\n\n") ?? [])) {
        expect(paragraph.split(/\s+/).length, paragraph.slice(0, 60)).toBeLessThanOrEqual(75);
      }
    });
  });

  it("uses the story player on every lesson of Module 1", () => {
    const storySlugs = STUDY_CARDS.filter(
      (card) => card.moduleNumber === 1 && card.visual?.kind === "story",
    ).map((card) => card.slug);
    expect(storySlugs).toEqual(STORY_LESSONS.map((lesson) => lesson.slug));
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
      "os.availableparallelism()",
      "registers",
      "program counter",
      "page table",
      "tlb",
      "time slice",
      "preemption",
      "concurrency",
      "parallelism",
      "main thread",
      "worker thread",
      "sharedarraybuffer",
      "compositor thread",
      "libuv",
      "event loop",
      "lock",
      "load balancer",
      "cluster module",
      "container",
      "starvation",
      "ssd",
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
