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

export const ArrayStepSchema = z.object({
  caption: z.string().min(1),
  badge: z.string().min(1).optional(),
  values: z.array(ArrayValueSchema).min(1).optional(),
  highlights: z.array(ArrayCellHighlightSchema).default([]),
  pointers: z.array(ArrayPointerSchema).default([]),
  window: ArrayWindowSchema.optional(),
  metrics: z.array(LessonMetricSchema).default([]),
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
  badge: z.string().min(1).optional(),
  activeNodeIds: z.array(z.string().min(1)).default([]),
  activeEdgeIds: z.array(z.string().min(1)).default([]),
  packet: FlowPacketSchema.optional(),
  nodeStates: z.array(FlowNodeStateSchema).default([]),
  metrics: z.array(LessonMetricSchema).default([]),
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
  badge: z.string().min(1).optional(),
  left: CompareSideStateSchema,
  right: CompareSideStateSchema,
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

// ── Union + StudyCard ────────────────────────────────────────────────────────

export const VisualLessonSchema = z.discriminatedUnion("kind", [
  ArrayVisualLessonSchema,
  FlowVisualLessonSchema,
  CompareVisualLessonSchema,
]);
export type VisualLesson = z.infer<typeof VisualLessonSchema>;

export const StudyCardSchema = z.object({
  moduleNumber: z.number().int().positive(),
  slug: z.string().min(1),
  title: z.string().min(1),
  oneLiner: z.string().min(1),
  analogy: z.string().min(1),
  whenToUse: z.string().min(1),
  complexityOrCost: z.string().min(1),
  commonTrap: z.string().min(1),
  visual: VisualLessonSchema.optional(),
});
export type StudyCard = z.infer<typeof StudyCardSchema>;
