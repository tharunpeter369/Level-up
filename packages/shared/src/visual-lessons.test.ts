import { describe, expect, it } from "vitest";
import {
  LessonSectionSchema,
  ArrayVisualLessonSchema,
  CompareVisualLessonSchema,
  FlowVisualLessonSchema,
  LessonFadedCodeSchema,
  LessonGuideSchema,
  LessonPatternDrillItemSchema,
  LessonPredictSchema,
  StoryVisualLessonSchema,
  StudyCardSchema,
} from "./visual-lessons.ts";

describe("ArrayVisualLessonSchema", () => {
  it("accepts a valid array lesson", () => {
    const result = ArrayVisualLessonSchema.safeParse({
      kind: "array",
      title: "Two pointers",
      goal: "Find target sum",
      values: [1, 2, 3, 4],
      steps: [
        {
          caption: "Start at both ends",
          pointers: [
            { index: 0, label: "L", tone: "primary" },
            { index: 3, label: "R", tone: "primary" },
          ],
          window: { start: 0, end: 3, label: "Range" },
        },
        {
          caption: "Found pair",
          highlights: [
            { index: 1, tone: "ok", tag: "match" },
            { index: 2, tone: "ok", tag: "match" },
          ],
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects out-of-bounds pointer and invalid window", () => {
    const result = ArrayVisualLessonSchema.safeParse({
      kind: "array",
      title: "Bad lesson",
      goal: "Goal",
      values: [1, 2],
      steps: [
        {
          caption: "Step 1",
          pointers: [{ index: 5, label: "R" }],
          window: { start: 1, end: 0 },
        },
        { caption: "Step 2" },
      ],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("FlowVisualLessonSchema", () => {
  it("rejects unknown edge endpoints and unknown packet edges", () => {
    const result = FlowVisualLessonSchema.safeParse({
      kind: "flow",
      title: "Flow",
      goal: "Goal",
      nodes: [
        { id: "a", label: "A", col: 0, row: 0 },
        { id: "b", label: "B", col: 1, row: 0 },
      ],
      edges: [{ id: "e1", from: "a", to: "missing" }],
      steps: [
        { caption: "Step 1", activeNodeIds: ["a"], packet: { edgeId: "nope", label: "SYN" } },
        { caption: "Step 2", activeNodeIds: ["b"] },
      ],
    });
    expect(result.success).toBe(false);
  });
});

describe("CompareVisualLessonSchema and StudyCardSchema", () => {
  it("accepts a compare lesson with progress bounds 0..100", () => {
    const result = CompareVisualLessonSchema.safeParse({
      kind: "compare",
      title: "Index vs scan",
      goal: "Compare lookup cost",
      leftLabel: "Sequential scan",
      rightLabel: "B-tree index",
      steps: [
        {
          caption: "Query starts",
          left: {
            title: "Read",
            detail: "Starts at page 0",
            metric: "1 page",
            progress: 10,
            tone: "warn",
          },
          right: {
            title: "Root",
            detail: "Check root node",
            metric: "1 hop",
            progress: 33,
            tone: "primary",
          },
        },
        {
          caption: "Finished",
          left: {
            title: "Done",
            detail: "Scanned table",
            metric: "10,000 rows",
            progress: 100,
            tone: "bad",
          },
          right: { title: "Hit", detail: "Found row", metric: "3 hops", progress: 100, tone: "ok" },
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects ember tone in study cards", () => {
    const result = StudyCardSchema.safeParse({
      moduleNumber: 2,
      slug: "two-pointers",
      title: "Two pointers",
      oneLiner: "Move two indices toward each other.",
      analogy: "Two fingers scanning a book.",
      whenToUse: "Sorted arrays or pairs.",
      complexityOrCost: "O(n) time · O(1) space",
      commonTrap: "Moving the wrong pointer.",
      visual: {
        kind: "array",
        title: "Two pointers",
        goal: "Goal",
        values: [1, 2],
        steps: [
          { caption: "Step 1", pointers: [{ index: 0, label: "L", tone: "ember" }] },
          { caption: "Step 2" },
        ],
      },
    });
    expect(result.success).toBe(false);
  });
});

describe("LessonGuideSchema", () => {
  it("accepts a complete guide with glossary, interactive quiz, and Malayalam translation", () => {
    const result = LessonGuideSchema.safeParse({
      whatIsIt: "A pointer is just a number variable that remembers a slot.",
      whyItMatters: "Saves checking every pair.",
      howItWorks: ["Sort first.", "Move L or R."],
      wordsToKnow: [{ term: "O(n)", plain: "Work grows evenly with list size." }],
      thinkFirst: [
        {
          question: "Is the array sorted?",
          ifYes: "Use inward L/R two pointers.",
          ifNo: "Sort first or use a hash map if you need original indices.",
        },
      ],
      edgeCases: ["Empty array or length < 2 returns null."],
      interview: {
        howItIsAsked: ["Find pair sum in a sorted array"],
        qa: [
          {
            question: "Why not use a hash map?",
            sampleAnswer:
              "Because the array is already sorted, two pointers saves O(n) extra memory.",
          },
        ],
      },
      quiz: {
        question: "Which finger moves when the sum is too big?",
        options: [
          { label: "Move R left", isCorrect: true, feedback: "Correct!" },
          { label: "Move L right", isCorrect: false, feedback: "That makes the sum bigger." },
        ],
      },
      translations: {
        ml: {
          oneLiner: "രണ്ട് പോയിന്റുകൾ ഉപയോഗിച്ച് വേഗത്തിൽ ജോഡി കണ്ടെത്താം.",
          whatIsIt: "ഇത് ഒരു ലളിതമായ ഇൻഡെക്സ് നമ്പർ മാത്രമാണ്.",
          whyItMatters: "എല്ലാ ജോഡികളും പരിശോധിക്കേണ്ട ആവശ്യമില്ല.",
          analogy: "വില ലിസ്റ്റിൽ രണ്ട് വിരലുകൾ വെക്കുന്നത് പോലെ.",
          howItWorks: ["ലിസ്റ്റ് ക്രമീകരിക്കുക.", "L അല്ലെങ്കിൽ R നീക്കുക."],
        },
      },
    });
    expect(result.success).toBe(true);
  });

  it("accepts real-work situations and rejects one without an action", () => {
    const guide = { whatIsIt: "Something", whyItMatters: "Matters", howItWorks: ["Step 1"] };
    const entry = {
      situation: "The app restarts every night",
      notice: "Memory climbs all day.",
      think: "Something is kept that nobody needs.",
      act: "Compare two heap snapshots.",
    };
    expect(LessonGuideSchema.safeParse({ ...guide, realWork: [entry] }).success).toBe(true);
    expect(
      LessonGuideSchema.safeParse({ ...guide, realWork: [{ ...entry, act: "" }] }).success,
    ).toBe(false);
  });

  it("rejects empty howItWorks and a quiz with no correct option", () => {
    const emptySteps = LessonGuideSchema.safeParse({
      whatIsIt: "Something",
      whyItMatters: "Matters",
      howItWorks: [],
    });
    expect(emptySteps.success).toBe(false);

    const noCorrectOption = LessonGuideSchema.safeParse({
      whatIsIt: "Something",
      whyItMatters: "Matters",
      howItWorks: ["Step 1"],
      quiz: {
        question: "Pick one",
        options: [
          { label: "A", isCorrect: false, feedback: "Nope" },
          { label: "B", isCorrect: false, feedback: "Still nope" },
        ],
      },
    });
    expect(noCorrectOption.success).toBe(false);
  });

  it("validates fadedCode, patternDrill, and predict schemas", () => {
    expect(
      LessonFadedCodeSchema.safeParse({
        title: "findPair",
        prompt: "Pick the missing line",
        codeBefore: "if (sum > target) ",
        codeAfter: ";",
        options: [
          { label: "R--", isCorrect: false, feedback: "No" },
          { label: "L++", isCorrect: false, feedback: "No" },
        ],
      }).success,
    ).toBe(false);

    expect(
      LessonPatternDrillItemSchema.safeParse({
        scenario: "Sorted pair sum",
        choices: ["Two Pointers", "Hash Map"],
        answer: "Sliding Window",
        why: "Not in choices!",
      }).success,
    ).toBe(false);

    expect(
      LessonPredictSchema.safeParse({
        prompt: "What moves next?",
        options: [
          { label: "L++", isCorrect: false, feedback: "Nope" },
          { label: "R--", isCorrect: false, feedback: "Nope" },
        ],
      }).success,
    ).toBe(false);
  });

  it("validates StoryVisualLessonSchema", () => {
    const valid = StoryVisualLessonSchema.safeParse({
      kind: "story",
      title: "Process vs Thread in 30 seconds",
      goal: "Show isolation vs sharing visually",
      durationSeconds: 30,
      steps: [
        {
          sceneId: "process-vs-thread-intro",
          label: "1 · Process",
          caption: "Private room",
        },
        {
          sceneId: "process-vs-thread-workers",
          label: "2 · Threads",
          caption: "Shared table",
        },
      ],
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.steps[0]?.durationMs).toBe(5000);
    }

    const unknownScene = StoryVisualLessonSchema.safeParse({
      kind: "story",
      title: "Bad story",
      goal: "Goal",
      durationSeconds: 30,
      steps: [
        { sceneId: "does-not-exist", label: "1", caption: "x" },
        { sceneId: "process-vs-thread-intro", label: "2", caption: "y" },
      ],
    });
    expect(unknownScene.success).toBe(false);
  });

  it("accepts lesson sections and rejects table rows with missing cells", () => {
    const section = {
      heading: "Thread states",
      body: "First paragraph.\n\nSecond paragraph.",
      table: { columns: ["State", "Meaning"], rows: [["Ready", "Waiting for a core"]] },
    };
    expect(LessonSectionSchema.safeParse(section).success).toBe(true);
    const missingCell = { ...section, table: { ...section.table, rows: [["Ready"]] } };
    expect(LessonSectionSchema.safeParse(missingCell).success).toBe(false);
  });
});
