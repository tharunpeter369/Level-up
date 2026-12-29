# Lesson & Module Creation Checklist

**Reference gold standard:** `two-pointers` (`9.3 / 10`, excluding Phase 2 FSRS spaced repetition).
Every module (`1` through `9`) uses this checklist as its single source of truth during both **Stage 1 (Syllabus Gate)** and **Stage 2 (Module Lesson Build Gate)** before advancing to the next module.

---

## Stage 1 — Syllabus Gate (Score `>= 9.3 / 10`, up to 5 loops)

Check the module section inside `docs/top-1-percent-swe-syllabus.md`:

- [ ] **Existing titles & slugs untouched:** Never rename or delete existing `[Core]` / `[Adv]` topic titles (keeps database IDs and progress intact).
- [ ] **Completeness:** Every essential interview concept for that module is covered; any newly spotted gap is flagged clearly for author review.
- [ ] **Learning order (crawl → walk → run):** Concepts flow from fundamentals to harder trade-offs without sudden jumps; short `>` callout notes clarify decision habits where helpful.
- [ ] **Edge-case notes:** Every key `[Core]` topic has concise indented sub-bullets (`- *Edge cases to practice:* ...`) ignored safely by `parseSyllabus`.
- [ ] **Plain clarity:** Simple, everyday English; technical terms stay visible but are never buried in bloated prose.
- [ ] **Parser verification:** `pnpm --filter @skillforge/syllabus test` passes and `parseSyllabus` outputs the expected module/section/topic count (`9 / 32 / 212` unless a new topic was approved).

---

## Stage 2 — Per-Lesson Content Checklist (Locked 3-Tab `Two pointers` Template)

Module file location: `apps/web/src/content/modules/module-<N>.ts` (wired into `apps/web/src/content/visual-lessons.ts`; validated by `StudyCardSchema` from `@skillforge/shared`).

### Top Header (always visible)

- [ ] **`category` (`Type: ...` badge):** Answers _"What kind of problem/tool IS this?"_ in 1 second (e.g., _"Type: Searching & comparing pattern (not a sorting algorithm)"_).
- [ ] **`oneLiner`:** Plain-English summary stating what it is and why it matters.
- [ ] **`English | മലയാളം` toggle** (`translations.ml`): Natural, everyday Malayalam prose across all text fields (code snippets & diagram labels stay in English).
- [ ] **Warm Paper reading mode** supported automatically via `TopicStudyCard`.

### Tab `1 · Learn` (Calm comprehension — low cognitive load)

- [ ] **Main interactive SVG visual** (`ArrayStepPlayer`, `FlowStepPlayer`, or `ComparePlayer`) on flagship Core topics where visualization aids intuition — compact size so controls fit on one laptop screen.
- [ ] **Inline `Predict first:` prompt** inside at least 1–2 key animation steps (learner predicts the next move _before_ clicking Next).
- [ ] **Extra variations (`extraVisuals`)** tucked cleanly behind `<details>` (`More variations`) so beginners aren't hit by multiple diagrams at once.
- [ ] **`Start from zero · What is it?`** — zero assumed jargon.
- [ ] **`Why do we need it?`** — slow naive way vs smart way with real numbers/cost.
- [ ] **`Everyday picture` (`analogy`)** — relatable real-life comparison.
- [ ] **`How it works (step by step)`** — 3–6 short, numbered plain rules.
- [ ] **`Words to know (simple meaning)`** — keeps real engineering/interview jargon while defining every term in 5–10 simple words.

### Tab `2 · Practice` (Active recall — zero typing friction)

- [ ] **`fadedCode` (fill the missing line):** 1 short snippet with 1 missing key line and 2–4 tap choices + instant explaining feedback.
- [ ] **`patternDrill` (interleaving):** 2–4 short mixed scenarios with **no topic hint** forcing the learner to pick the right tool (e.g., _Index vs Seq Scan_ or _Two Pointers vs Hash Map vs Sliding Window_). Every `answer` matches one of its `choices`.
- [ ] **`quiz` (`Quick check`):** 2–4 tap options with warm, clear feedback explaining _why_ the chosen option is right or wrong.
- [ ] **`codeExample`:** Clean, short, real runnable-style snippet (`js` / `sql` / `http` / `ts` / `bash`) with helpful comments.

### Tab `3 · Interview` (Real-world & senior readiness)

- [ ] **`thinkFirst` Decision Guide (`{ question, ifYes, ifNo }`):** 2–4 branching questions telling the learner **exact paths** to take before coding/designing.
- [ ] **`whenToUse`:** Clearly covers BOTH **when to use** AND **when NOT to use**.
- [ ] **`complexityOrCost`:** Plain time/space or latency/write trade-off.
- [ ] **`commonTrap`:** Single biggest mistake beginners or interviewees make.
- [ ] **`realWorldUse`:** Where real production systems actually use this.
- [ ] **`edgeCases`:** Real edge cases (duplicates, empty/null, concurrency, failure modes, scale limits, senior follow-ups).
- [ ] **`interview`:** `howItIsAsked` chips (original phrasing, **no copied LeetCode statements**) + 2–3 spoken-style `qa` sample answers.

---

## Technical & Safety Gates (Every Module)

- [ ] Zero literal markdown backticks (`` ` ``) inside plain JSX/TS prose strings.
- [ ] Zero `any`, zero `console.log`, zero `.only`/`.skip`.
- [ ] Zero raw CSS colors/sizes; `--ember` reserved strictly for the live running timer.
- [ ] Zero new npm dependencies; zero DB migrations; zero `.env` access.
- [ ] Every slug in `module-<N>.ts` matches the exact parsed syllabus slug (`0` mismatches).
- [ ] `pnpm exec prettier --write` run on touched files; `pnpm format:check` passes.
- [ ] `pnpm typecheck` passes across all packages.
- [ ] `pnpm lint` (`--max-warnings 0`) passes.
- [ ] `pnpm test` passes.
- [ ] `pnpm --filter @skillforge/web build` passes.
- [ ] Honest **9-dimension score >= `9.3 / 10`** (never inflated; max 5 loops + plateau stop after 2 flat loops).
- [ ] **Manual check (author on laptop/phone):** Light, Dark, Warm Paper, phone width, keyboard `←`/`→`, and 10-second native Malayalam spot-check before merging PR.

---

## 9-Dimension Scoring Rubric (0–10 each; target average `>= 9.3`)

1. **Dual Coding** — visual diagrams + concise captions working together.
2. **Content & Edge Cases** — technical accuracy + complete edge cases + senior follow-ups.
3. **Plain English & Glossary** — simple everyday English + jargon kept _with_ plain meanings.
4. **Cognitive Load** — calm 3-tab structure, compact visuals, bonus diagrams collapsed.
5. **Active Recall** — `Predict first:` steps + `Quick check` quizzes with explaining feedback.
6. **Faded Code** — tap-to-fill 1 missing line with helpful right/wrong explanations.
7. **Interleaving** — mixed `Which tool/pattern fits?` drill with no topic hint.
8. **Decision Guide** — `If yes / If no` branching questions before coding/designing.
9. **Interview Q&A** — realistic prompts + natural, ready-to-say answers + real-world use.

_(Spaced repetition is intentionally handled by Phase 2 FSRS.)_

---

## Module Tracker

| #   | Module                                          | Topics (Core / Adv) | Stage 1 (Syllabus) | Stage 2 (Lessons)              | PR / Status        |
| --- | ----------------------------------------------- | ------------------- | ------------------ | ------------------------------ | ------------------ |
| 1   | CS Fundamentals                                 | 27 (21 / 6)         | done               | in-review (fixing rubric gaps) | `content-module-1` |
| 2   | Data Structures & Algorithms                    | 22 (19 / 3)         | pending            | `two-pointers` locked (9.3)    | pilot on `main`    |
| 3   | High-Level System Design                        | 49 (45 / 4)         | pending            | pending                        | run in chunks      |
| 4   | Low-Level Design, OOP & Clean Code              | 21 (20 / 1)         | pending            | pending                        | pending            |
| 5   | Deep Stack Mastery (Your MERN Edge)             | 29 (23 / 6)         | pending            | pending                        | pending            |
| 6   | Engineering Craft                               | 13 (12 / 1)         | pending            | pending                        | pending            |
| 7   | AI Engineering                                  | 21 (18 / 3)         | pending            | pending                        | pending            |
| 8   | Behavioral, Communication & Interview Execution | 12 (12 / 0)         | pending            | pending                        | pending            |
| 9   | Full-Stack AI & Forward Deployed Engineering    | 18 (15 / 3)         | pending            | pending                        | pending            |
