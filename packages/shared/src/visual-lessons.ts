// Contracts for Study Cards and interactive SVG visual lessons (spec: docs/specs/visual-lessons.md).
// Platform-neutral Zod schemas; no Node or browser APIs.
import { z } from "zod";

/**
 * Meaning tones allowed inside lessons. `--ember` is intentionally excluded because it is
 * reserved strictly for the live study timer across the app.
 */
export const LessonToneSchema = z.enum(["neutral", "primary", "ok", "warn", "bad"]);
export type LessonTone = z.infer<typeof LessonToneSchema>;

export const LessonMetricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  tone: LessonToneSchema.default("neutral"),
});
export type LessonMetric = z.infer<typeof LessonMetricSchema>;

// ── ArrayStepPlayer ──────────────────────────────────────────────────────────

export const ArrayPointerSchema = z.object({
  index: z.number().int().nonnegative(),
  label: z.string().min(1),
  tone: LessonToneSchema.default("primary"),
});
export type ArrayPointer = z.infer<typeof ArrayPointerSchema>;

export const ArrayCellHighlightSchema = z.object({
  index: z.number().int().nonnegative(),
  tone: LessonToneSchema,
  tag: z.string().min(1).optional(),
});
export type ArrayCellHighlight = z.infer<typeof ArrayCellHighlightSchema>;

export const ArrayWindowSchema = z.object({
  start: z.number().int().nonnegative(),
  end: z.number().int().nonnegative(),
  label: z.string().min(1).optional(),
  tone: LessonToneSchema.default("primary"),
});
export type ArrayWindow = z.infer<typeof ArrayWindowSchema>;

const ArrayValueSchema = z.union([z.string(), z.number()]);

export const LessonPredictOptionSchema = z.object({
  label: z.string().min(1),
  isCorrect: z.boolean(),
  feedback: z.string().min(1),
});
export type LessonPredictOption = z.infer<typeof LessonPredictOptionSchema>;

export const LessonPredictSchema = z
  .object({
    prompt: z.string().min(1),
    options: z.array(LessonPredictOptionSchema).min(2).max(4),
  })
  .superRefine((predict, ctx) => {
    if (!predict.options.some((opt) => opt.isCorrect)) {
      ctx.addIssue({
        code: "custom",
        message: "Predict prompt must include at least one correct option",
        path: ["options"],
      });
    }
  });
export type LessonPredict = z.infer<typeof LessonPredictSchema>;

export const ArrayStepSchema = z.object({
  caption: z.string().min(1),
  mlCaption: z.string().min(1).optional(),
  badge: z.string().min(1).optional(),
  values: z.array(ArrayValueSchema).min(1).optional(),
  highlights: z.array(ArrayCellHighlightSchema).default([]),
  pointers: z.array(ArrayPointerSchema).default([]),
  window: ArrayWindowSchema.optional(),
  metrics: z.array(LessonMetricSchema).default([]),
  predict: LessonPredictSchema.optional(),
});
export type ArrayStep = z.infer<typeof ArrayStepSchema>;

export const ArrayVisualLessonSchema = z
  .object({
    kind: z.literal("array"),
    title: z.string().min(1),
    goal: z.string().min(1),
    values: z.array(ArrayValueSchema).min(1),
    steps: z.array(ArrayStepSchema).min(2),
  })
  .superRefine((lesson, ctx) => {
    lesson.steps.forEach((step, stepIndex) => {
      const length = step.values?.length ?? lesson.values.length;
      if (step.values && step.values.length !== lesson.values.length) {
        ctx.addIssue({
          code: "custom",
          message: `Step ${String(stepIndex + 1)} values length must match base values length`,
          path: ["steps", stepIndex, "values"],
        });
      }
      step.pointers.forEach((pointer, pIndex) => {
        if (pointer.index >= length) {
          ctx.addIssue({
            code: "custom",
            message: `Pointer "${pointer.label}" index ${String(pointer.index)} is out of bounds`,
            path: ["steps", stepIndex, "pointers", pIndex, "index"],
          });
        }
      });
      step.highlights.forEach((highlight, hIndex) => {
        if (highlight.index >= length) {
          ctx.addIssue({
            code: "custom",
            message: `Highlight index ${String(highlight.index)} is out of bounds`,
            path: ["steps", stepIndex, "highlights", hIndex, "index"],
          });
        }
      });
      if (step.window) {
        if (step.window.start > step.window.end || step.window.end >= length) {
          ctx.addIssue({
            code: "custom",
            message: `Window [${String(step.window.start)}, ${String(step.window.end)}] is invalid for array length ${String(length)}`,
            path: ["steps", stepIndex, "window"],
          });
        }
      }
    });
  });
export type ArrayVisualLesson = z.infer<typeof ArrayVisualLessonSchema>;

// ── FlowStepPlayer ───────────────────────────────────────────────────────────

export const FlowNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  sublabel: z.string().min(1).optional(),
  col: z.number().int().min(0).max(4),
  row: z.number().int().min(0).max(2),
});
export type FlowNode = z.infer<typeof FlowNodeSchema>;

export const FlowEdgeSchema = z.object({
  id: z.string().min(1),
  from: z.string().min(1),
  to: z.string().min(1),
  label: z.string().min(1).optional(),
});
export type FlowEdge = z.infer<typeof FlowEdgeSchema>;

export const FlowNodeStateSchema = z.object({
  id: z.string().min(1),
  tone: LessonToneSchema,
  tag: z.string().min(1).optional(),
});
export type FlowNodeState = z.infer<typeof FlowNodeStateSchema>;

export const FlowPacketSchema = z.object({
  edgeId: z.string().min(1),
  label: z.string().min(1),
  tone: LessonToneSchema.default("primary"),
});
export type FlowPacket = z.infer<typeof FlowPacketSchema>;

export const FlowStepSchema = z.object({
  caption: z.string().min(1),
  mlCaption: z.string().min(1).optional(),
  badge: z.string().min(1).optional(),
  activeNodeIds: z.array(z.string().min(1)).default([]),
  activeEdgeIds: z.array(z.string().min(1)).default([]),
  packet: FlowPacketSchema.optional(),
  nodeStates: z.array(FlowNodeStateSchema).default([]),
  metrics: z.array(LessonMetricSchema).default([]),
  predict: LessonPredictSchema.optional(),
});
export type FlowStep = z.infer<typeof FlowStepSchema>;

export const FlowVisualLessonSchema = z
  .object({
    kind: z.literal("flow"),
    title: z.string().min(1),
    goal: z.string().min(1),
    nodes: z.array(FlowNodeSchema).min(2),
    edges: z.array(FlowEdgeSchema).min(1),
    steps: z.array(FlowStepSchema).min(2),
  })
  .superRefine((lesson, ctx) => {
    const nodeIds = new Set<string>();
    lesson.nodes.forEach((node, index) => {
      if (nodeIds.has(node.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate node id "${node.id}"`,
          path: ["nodes", index, "id"],
        });
      }
      nodeIds.add(node.id);
    });

    const edgeIds = new Set<string>();
    lesson.edges.forEach((edge, index) => {
      if (edgeIds.has(edge.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate edge id "${edge.id}"`,
          path: ["edges", index, "id"],
        });
      }
      edgeIds.add(edge.id);
      if (!nodeIds.has(edge.from)) {
        ctx.addIssue({
          code: "custom",
          message: `Edge "${edge.id}" references unknown source node "${edge.from}"`,
          path: ["edges", index, "from"],
        });
      }
      if (!nodeIds.has(edge.to)) {
        ctx.addIssue({
          code: "custom",
          message: `Edge "${edge.id}" references unknown target node "${edge.to}"`,
          path: ["edges", index, "to"],
        });
      }
    });

    lesson.steps.forEach((step, stepIndex) => {
      step.activeNodeIds.forEach((id, nIndex) => {
        if (!nodeIds.has(id)) {
          ctx.addIssue({
            code: "custom",
            message: `Step ${String(stepIndex + 1)} references unknown node "${id}"`,
            path: ["steps", stepIndex, "activeNodeIds", nIndex],
          });
        }
      });
      step.nodeStates.forEach((state, sIndex) => {
        if (!nodeIds.has(state.id)) {
          ctx.addIssue({
            code: "custom",
            message: `Step ${String(stepIndex + 1)} node state references unknown node "${state.id}"`,
            path: ["steps", stepIndex, "nodeStates", sIndex, "id"],
          });
        }
      });
      step.activeEdgeIds.forEach((id, eIndex) => {
        if (!edgeIds.has(id)) {
          ctx.addIssue({
            code: "custom",
            message: `Step ${String(stepIndex + 1)} references unknown edge "${id}"`,
            path: ["steps", stepIndex, "activeEdgeIds", eIndex],
          });
        }
      });
      if (step.packet && !edgeIds.has(step.packet.edgeId)) {
        ctx.addIssue({
          code: "custom",
          message: `Step ${String(stepIndex + 1)} packet references unknown edge "${step.packet.edgeId}"`,
          path: ["steps", stepIndex, "packet", "edgeId"],
        });
      }
    });
  });
export type FlowVisualLesson = z.infer<typeof FlowVisualLessonSchema>;

// ── ComparePlayer ────────────────────────────────────────────────────────────

export const CompareSideStateSchema = z.object({
  title: z.string().min(1),
  detail: z.string().min(1),
  metric: z.string().min(1),
  progress: z.number().min(0).max(100),
  tone: LessonToneSchema,
});
export type CompareSideState = z.infer<typeof CompareSideStateSchema>;

export const CompareStepSchema = z.object({
  caption: z.string().min(1),
  mlCaption: z.string().min(1).optional(),
  badge: z.string().min(1).optional(),
  left: CompareSideStateSchema,
  right: CompareSideStateSchema,
  predict: LessonPredictSchema.optional(),
});
export type CompareStep = z.infer<typeof CompareStepSchema>;

export const CompareVisualLessonSchema = z.object({
  kind: z.literal("compare"),
  title: z.string().min(1),
  goal: z.string().min(1),
  leftLabel: z.string().min(1),
  rightLabel: z.string().min(1),
  steps: z.array(CompareStepSchema).min(2),
});
export type CompareVisualLesson = z.infer<typeof CompareVisualLessonSchema>;

// ── StoryPlayer (short 30s animated conceptual explainers) ───────────────────

export const StorySceneIdSchema = z.enum([
  "process-vs-thread-intro",
  "process-vs-thread-workers",
  "process-vs-thread-sharing",
  "process-vs-thread-crash",
  "process-vs-thread-scheduler",
  "process-vs-thread-switch",
  "process-vs-thread-chrome",
  "process-vs-thread-usecases",
  "memory-stack-heap-intro",
  "memory-function-returns",
  "memory-gc-sweep",
  "memory-virtual-map",
  "memory-paging",
  "memory-overflow-vs-leak",
  "memory-real-app",
  "concurrency-race-clash",
  "concurrency-mutex-fix",
  "concurrency-semaphore",
  "concurrency-deadlock-freeze",
  "concurrency-lock-order-fix",
  "concurrency-two-servers",
  "io-blocking-wait",
  "io-epoll-doorbell",
  "io-node-event-loop",
  "io-start-together",
  "io-libuv-pool",
  "io-cpu-block-trap",
  "files-system-call",
  "files-page-cache",
  "files-write-later",
  "files-power-cut",
  "files-many-small-writes",
  "dns-name-to-address",
  "dns-nearby-copies",
  "dns-walk",
  "dns-ttl",
  "dns-move-server",
  "tcp-packets",
  "tcp-handshake",
  "tcp-resend",
  "tcp-vs-udp",
  "tcp-reuse-connection",
  "tls-open-wifi",
  "tls-id-check",
  "tls-shared-key",
  "tls-handshake",
  "tls-cert-fails",
  "http-request-reply",
  "http-status-families",
  "http-browser-cache",
  "http-shared-cache-leak",
  "http-versions",
  "live-problem",
  "live-long-polling",
  "live-sse",
  "live-websocket",
  "live-two-servers",
  "cors-same-origin",
  "cors-evil-page",
  "cors-blocked-reply",
  "cors-preflight",
  "cors-cookie-flags",
  "url-parts",
  "url-find-and-connect",
  "url-request",
  "url-render",
  "url-timeline",
  "url-second-visit",
  "proxy-two-sides",
  "proxy-front-desk",
  "proxy-distance",
  "proxy-first-visitor",
  "proxy-slow-start",
  "sql-join",
  "sql-left-join",
  "sql-group-by",
  "sql-window",
  "sql-cte-steps",
  "sql-null-trap",
  "index-full-scan",
  "index-tree-walk",
  "index-composite-order",
  "index-covering",
  "index-not-used",
  "txn-all-or-nothing",
  "txn-dirty-read",
  "txn-snapshot",
  "txn-lost-update",
  "txn-write-skew",
  "norm-copies",
  "norm-split",
  "norm-join-cost",
  "norm-denormalize",
  "norm-snapshot",
  "lock-last-ticket",
  "lock-for-update",
  "lock-version",
  "lock-deadlock",
  "lock-skip-locked",
  "migrate-two-versions",
  "migrate-expand",
  "migrate-backfill",
  "migrate-lock-queue",
  "migrate-contract",
  "storage-btree-write",
  "storage-lsm-write",
  "storage-wal-crash",
  "storage-mvcc-versions",
  "storage-vacuum",
  "plan-choices",
  "plan-read-tree",
  "plan-bad-estimate",
  "plan-join-ways",
  "plan-sort-spill",
  "cap-split",
  "cap-refuse",
  "cap-answer",
  "cap-normal-day",
  "cap-read-your-writes",
  "replica-copies",
  "replica-lag",
  "replica-failover",
  "replica-shards",
  "replica-hot-shard",
  "replica-ring",
  "retry-lost-reply",
  "retry-key",
  "retry-in-progress",
  "retry-storm",
  "retry-queue",
  "raft-clocks",
  "raft-election",
  "raft-majority",
  "raft-split",
  "raft-fencing",
  "latency-ladder",
  "latency-round-trips",
  "latency-parallel",
  "latency-distance",
  "latency-p99",
  "cache-levels",
  "cache-line-tray",
  "cache-array-vs-list",
  "cache-row-vs-column",
  "cache-false-sharing",
]);
export type StorySceneId = z.infer<typeof StorySceneIdSchema>;

export const StoryStepSchema = z.object({
  sceneId: StorySceneIdSchema,
  label: z.string().min(1),
  badge: z.string().min(1).optional(),
  caption: z.string().min(1),
  mlCaption: z.string().min(1).optional(),
  durationMs: z.number().int().min(1000).max(15000).default(5000),
  metrics: z.array(LessonMetricSchema).optional(),
  predict: LessonPredictSchema.optional(),
});
export type StoryStep = z.infer<typeof StoryStepSchema>;

export const StoryVisualLessonSchema = z.object({
  kind: z.literal("story"),
  title: z.string().min(1),
  goal: z.string().min(1),
  durationSeconds: z.number().int().min(5).max(120),
  steps: z.array(StoryStepSchema).min(2),
});
export type StoryVisualLesson = z.infer<typeof StoryVisualLessonSchema>;

// ── Union + StudyCard ────────────────────────────────────────────────────────

export const VisualLessonSchema = z.discriminatedUnion("kind", [
  ArrayVisualLessonSchema,
  FlowVisualLessonSchema,
  CompareVisualLessonSchema,
  StoryVisualLessonSchema,
]);
export type VisualLesson = z.infer<typeof VisualLessonSchema>;

export const LessonCodeExampleSchema = z.object({
  language: z.string().min(1),
  title: z.string().min(1),
  code: z.string().min(1),
});
export type LessonCodeExample = z.infer<typeof LessonCodeExampleSchema>;

export const LessonCheckSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});
export type LessonCheck = z.infer<typeof LessonCheckSchema>;

export const LessonGlossaryItemSchema = z.object({
  term: z.string().min(1),
  plain: z.string().min(1),
});
export type LessonGlossaryItem = z.infer<typeof LessonGlossaryItemSchema>;

export const LessonQuizOptionSchema = z.object({
  label: z.string().min(1),
  isCorrect: z.boolean(),
  feedback: z.string().min(1),
});
export type LessonQuizOption = z.infer<typeof LessonQuizOptionSchema>;

export const LessonQuizSchema = z
  .object({
    question: z.string().min(1),
    options: z.array(LessonQuizOptionSchema).min(2).max(4),
  })
  .superRefine((quiz, ctx) => {
    if (!quiz.options.some((opt) => opt.isCorrect)) {
      ctx.addIssue({
        code: "custom",
        message: "Quiz must include at least one correct option",
        path: ["options"],
      });
    }
  });
export type LessonQuiz = z.infer<typeof LessonQuizSchema>;

export const LessonInterviewQaSchema = z.object({
  question: z.string().min(1),
  sampleAnswer: z.string().min(1),
});
export type LessonInterviewQa = z.infer<typeof LessonInterviewQaSchema>;

export const LessonInterviewSchema = z.object({
  howItIsAsked: z.array(z.string().min(1)).min(1),
  qa: z.array(LessonInterviewQaSchema).min(1),
});
export type LessonInterview = z.infer<typeof LessonInterviewSchema>;

export const LessonDecisionItemSchema = z.object({
  question: z.string().min(1),
  ifYes: z.string().min(1),
  ifNo: z.string().min(1),
});
export type LessonDecisionItem = z.infer<typeof LessonDecisionItemSchema>;

export const LessonFadedCodeSchema = z
  .object({
    title: z.string().min(1),
    prompt: z.string().min(1),
    codeBefore: z.string().min(1),
    codeAfter: z.string().min(1),
    options: z.array(LessonQuizOptionSchema).min(2).max(4),
  })
  .superRefine((drill, ctx) => {
    if (!drill.options.some((opt) => opt.isCorrect)) {
      ctx.addIssue({
        code: "custom",
        message: "Faded code drill must include at least one correct option",
        path: ["options"],
      });
    }
  });
export type LessonFadedCode = z.infer<typeof LessonFadedCodeSchema>;

export const LessonPatternDrillItemSchema = z
  .object({
    scenario: z.string().min(1),
    choices: z.array(z.string().min(1)).min(2).max(4),
    answer: z.string().min(1),
    why: z.string().min(1),
  })
  .superRefine((item, ctx) => {
    if (!item.choices.includes(item.answer)) {
      ctx.addIssue({
        code: "custom",
        message: `Pattern drill answer "${item.answer}" must be one of its choices`,
        path: ["answer"],
      });
    }
  });
export type LessonPatternDrillItem = z.infer<typeof LessonPatternDrillItemSchema>;

/** Small lookup table inside a lesson, e.g. "In the restaurant" next to "In the computer". */
export const LessonTableSchema = z
  .object({
    columns: z.array(z.string().min(1)).min(2).max(4),
    rows: z.array(z.array(z.string().min(1))).min(1),
  })
  .superRefine((table, ctx) => {
    table.rows.forEach((row, rowIndex) => {
      if (row.length !== table.columns.length) {
        ctx.addIssue({
          code: "custom",
          message: `Row ${String(rowIndex + 1)} must have ${String(table.columns.length)} cells`,
          path: ["rows", rowIndex],
        });
      }
    });
  });
export type LessonTable = z.infer<typeof LessonTableSchema>;

/**
 * One extra idea on the Learn tab, for topics that teach more than one concept.
 * Shown in this order: body, code, table, points. Numbered points are steps, so they come before
 * the table. A blank line in `body` starts a new paragraph.
 */
export const LessonSectionSchema = z.object({
  heading: z.string().min(1),
  body: z.string().min(1),
  code: LessonCodeExampleSchema.optional(),
  table: LessonTableSchema.optional(),
  points: z.array(z.string().min(1)).min(1).optional(),
  /** Number the points when their order matters. */
  numbered: z.boolean().optional(),
});
export type LessonSection = z.infer<typeof LessonSectionSchema>;

/**
 * One moment at work when the topic matters: what you see in a real product, what that should make
 * you think, and what to do about it.
 */
export const LessonRealWorkSchema = z.object({
  situation: z.string().min(1),
  notice: z.string().min(1),
  think: z.string().min(1),
  act: z.string().min(1),
});
export type LessonRealWork = z.infer<typeof LessonRealWorkSchema>;

export const LessonTranslationSchema = z.object({
  category: z.string().min(1).optional(),
  oneLiner: z.string().min(1),
  whatIsIt: z.string().min(1),
  whyItMatters: z.string().min(1),
  analogy: z.string().min(1),
  analogyTable: LessonTableSchema.optional(),
  sections: z.array(LessonSectionSchema).min(1).optional(),
  realWork: z.array(LessonRealWorkSchema).min(1).optional(),
  realWorldUse: z.string().min(1).optional(),
  thinkFirst: z.array(LessonDecisionItemSchema).min(1).optional(),
  howItWorks: z.array(z.string().min(1)).min(1),
  wordsToKnow: z.array(LessonGlossaryItemSchema).optional(),
  whenToUse: z.string().min(1).optional(),
  complexityOrCost: z.string().min(1).optional(),
  commonTrap: z.string().min(1).optional(),
  edgeCases: z.array(z.string().min(1)).optional(),
  seniorEdgeCases: z.array(z.string().min(1)).optional(),
  interview: LessonInterviewSchema.optional(),
  fadedCode: LessonFadedCodeSchema.optional(),
  patternDrill: z.array(LessonPatternDrillItemSchema).min(1).optional(),
  quiz: LessonQuizSchema.optional(),
});
export type LessonTranslation = z.infer<typeof LessonTranslationSchema>;

export const LessonTranslationsSchema = z.object({
  ml: LessonTranslationSchema.optional(),
});
export type LessonTranslations = z.infer<typeof LessonTranslationsSchema>;

export const LessonGuideSchema = z.object({
  whatIsIt: z.string().min(1),
  whyItMatters: z.string().min(1),
  analogyTable: LessonTableSchema.optional(),
  sections: z.array(LessonSectionSchema).min(1).optional(),
  realWork: z.array(LessonRealWorkSchema).min(1).optional(),
  thinkFirst: z.array(LessonDecisionItemSchema).min(1).optional(),
  howItWorks: z.array(z.string().min(1)).min(1),
  wordsToKnow: z.array(LessonGlossaryItemSchema).optional(),
  realWorldUse: z.string().min(1).optional(),
  edgeCases: z.array(z.string().min(1)).optional(),
  seniorEdgeCases: z.array(z.string().min(1)).optional(),
  codeExample: LessonCodeExampleSchema.optional(),
  fadedCode: LessonFadedCodeSchema.optional(),
  patternDrill: z.array(LessonPatternDrillItemSchema).min(1).optional(),
  interview: LessonInterviewSchema.optional(),
  quiz: LessonQuizSchema.optional(),
  checkYourself: LessonCheckSchema.optional(),
  translations: LessonTranslationsSchema.optional(),
});
export type LessonGuide = z.infer<typeof LessonGuideSchema>;

export const StudyCardPrerequisiteSchema = z.object({
  moduleNumber: z.number().int().positive(),
  slug: z.string().min(1),
  label: z.string().min(1),
});
export type StudyCardPrerequisite = z.infer<typeof StudyCardPrerequisiteSchema>;

export const StudyCardSchema = z.object({
  moduleNumber: z.number().int().positive(),
  slug: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1).optional(),
  prerequisites: z.array(StudyCardPrerequisiteSchema).optional(),
  oneLiner: z.string().min(1),
  analogy: z.string().min(1),
  whenToUse: z.string().min(1),
  complexityOrCost: z.string().min(1),
  commonTrap: z.string().min(1),
  guide: LessonGuideSchema.optional(),
  visual: VisualLessonSchema.optional(),
  extraVisuals: z.array(VisualLessonSchema).optional(),
});
export type StudyCard = z.infer<typeof StudyCardSchema>;
