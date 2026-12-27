# Visual Lessons Pilot Spec

**Status:** Approved for pilot (2026-12-27) — Issue #24, blueprint `docs/learning-system-design.md`
**Goal:** Add calm, keyboard-accessible inline SVG visual lessons and concise Study Cards to `/topics/[id]` with zero new dependencies, zero DB migrations, and zero changes to existing API contracts.

## Scope & Decisions

| Topic            | Decision                                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content storage  | Validated TypeScript data modules in `apps/web/src/content/`, parsed against Zod schemas in `@skillforge/shared` (`visual-lessons.ts`).                           |
| Topic matching   | Keyed by `module.number` + `topic.slug` (same stable identity as the syllabus importer, spec IMP-7).                                                              |
| Animation engine | Plain React + inline SVG + CSS transitions. Zero heavy animation or charting libraries.                                                                           |
| Color discipline | Uses `--primary`, `--ok`, `--warn`, `--bad`, and neutral tokens with text labels. Never uses `--ember` (reserved strictly for the live timer).                    |
| Reading comfort  | Optional **Warm Paper** reading mode (`data-reading-mode="paper"`) scoped to the Study Card + lesson surface, with `65ch` max measure and `1.65` line height.     |
| Pilot coverage   | 5 Core visual lessons (Two pointers, Sliding window, Postgres index vs scan, Row locking `FOR UPDATE`, URL to Enter) plus Study Cards for Module 2.2 Core topics. |

## Acceptance Criteria

- **VL-1** `packages/shared/src/visual-lessons.ts` exports Zod schemas and inferred types for `ArrayVisualLesson`, `FlowVisualLesson`, `CompareVisualLesson`, `VisualLesson`, and `StudyCard`. Refinements reject invalid indices, missing node/edge references, and fewer than 2 steps.
- **VL-2** `globals.css` defines Warm Paper reading-mode tokens (`--paper-*`) scoped via `[data-reading-mode="paper"]` so the user can toggle calm cream reading mode inside a lesson without changing the rest of the app shell. Lesson prose enforces `max-width: 65ch` and `line-height: 1.65`. Both Light and Dark modes retain readable contrast (>= 4.5:1) when Warm Paper is off or on.
- **VL-3** Three reusable client components live in `apps/web/src/components/visual-lessons/`:
  - `ArrayStepPlayer` — boxes, optional sliding window bracket, moving pointers, per-step metrics.
  - `FlowStepPlayer` — nodes, directed edges, highlighted active path, moving packet pill.
  - `ComparePlayer` — side-by-side "Slow way vs. Smart way" animated progress bars and exact metrics.
- **VL-4** Every player provides **Back**, **Next**, **Play / Pause**, and **Reset** controls, step counter (`Step X of Y`), live caption (`aria-live="polite"`), and keyboard navigation (`ArrowLeft` / `ArrowRight` when focused inside the player container, `Space` does not hijack buttons). Transitions respect `prefers-reduced-motion`.
- **VL-5** Meaning is never conveyed by color alone: every highlight, pointer, node state, and comparison side pairs tone with text labels or tags.
- **VL-6** All 5 pilot Core visual lessons match the exact syllabus slugs:
  1. Module 2 · `two-pointers` (`ArrayStepPlayer`)
  2. Module 2 · `sliding-window-fixed-and-variable` (`ArrayStepPlayer`)
  3. Module 1 · `indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help` (`ComparePlayer`)
  4. Module 1 · `row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking` (`ComparePlayer`)
  5. Module 1 · `what-happens-when-you-type-a-url-and-press-enter-end-to-end` (`FlowStepPlayer`)
- **VL-7** Module 2.2 Core topics display a concise Study Card (1-line intuition, everyday analogy, when to use, complexity, common trap) even before their custom SVG visual is authored.
- **VL-8** `/topics/[id]` renders `TopicStudyCard` above Notes when content exists for that topic, and renders nothing extra for topics without content yet. `Start timer` stays the page's single primary button.
- **VL-9** Unit tests validate every authored lesson and card against the Zod schemas, plus lookup and player-step helper edge cases.

## Out of Scope (Later Phases)

- Daily 20-minute workout engine, faded code blanks, mistake tags, and FSRS scheduling (Phase 2).
- Persisting reading-mode preference to Postgres (local `useState` / optional `localStorage` is enough for the pilot).
- AI-drafted lesson pipeline and admin review UI.
