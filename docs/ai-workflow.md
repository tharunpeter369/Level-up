# AI Engineering Workflow: Building a "Jarvis" Setup

A plain-language playbook for moving beyond one-off prompts to an **AI-native engineering workflow**—using SkillForge to master it and showcase it for senior, full-stack AI, and Forward Deployed Engineer (FDE) roles.

> **Core idea:** High-leverage solo builders don't type magical prompts. They shift from _typing every line_ to **designing a system (a harness) around AI agents**—context, specs, tools, guardrails, and closed verification loops.

Think of Iron Man: Jarvis isn't powerful just because Tony talks to it. Jarvis has schematics, live sensors, diagnostics, workshops, and strict safety overrides.

---

## 1. The 5 Pillars of a Real "Jarvis" Setup

Most people stay at **Level 1** (paste prompt → copy code → debug by hand). Top engineers operate at **Level 4–5**:

| Pillar                            | What it means in practice                                                       | SkillForge today                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **1. Persistent memory**          | Repo maps, specs, ADRs, and handoff docs so agents always know your rules       | ✅ **Strong:** `CLAUDE.md`, package maps, `docs/specs/`, `docs/adr/`, build journal  |
| **2. Think first, build second**  | Stress-test requirements and edge cases _before_ any code is written            | ✅ Spec-first rule (pair with `/grill-me` and `/plan`)                               |
| **3. Hard guardrails & proof**    | Hooks, strict types, real DB tests, and CI so agents **prove** their work       | ✅ `.claude/hooks/`, ESLint (`--max-warnings 0`), Testcontainers real Postgres, CI   |
| **4. Connected tools (MCP)**      | Giving agents real hands: design canvas, browser, docs, DB, GitHub              | 🟡 **Started:** Stitch MCP live; next: browser visual checks / Playwright            |
| **5. Parallel & automated loops** | Specialized agents, reusable `SKILL.md` playbooks, and recurring quality checks | ⬜ **Next:** custom skills for repeated workflows, `/teamwork`, `/goal`, `/schedule` |

---

## 2. The 6-Step Closed Loop (Use on Every Feature)

Never let an AI stop at "I wrote the code." Every task flows through the same loop:

1. **Align (`/grill-me`)** — Let the agent interview you for 2 minutes on scope, edge cases, and non-goals before coding.
2. **Spec & Plan (`/plan`)** — Update `docs/specs/` (or write a short spec). Agree on the files to touch and the acceptance criteria.
3. **Build in small slices** — One task, one branch. Delegate boilerplate/UI/wiring; **write core learning-mode logic yourself** with small hints.
4. **Close the loop (Proof)** — The agent runs `typecheck`, `lint`, `format:check`, unit tests, integration tests (real Postgres when touching API/DB), and `build`. For UI changes, verify in a real browser (desktop, phone width, dark mode, keyboard-only).
5. **Independent review** — Ask for a fresh review specifically hunting for race conditions, security gaps, missing edge cases, and rule violations (e.g. `.claude/skills/review-changes/SKILL.md`).
6. **Capture & compound** — Update `docs/journal.md`, package `CLAUDE.md` maps, and your interview prep Q&As. If you corrected a repeated mistake, persist it with `/learn` or a hook.

---

## 3. Built-In Leverage Tools to Master

Use the right tool for the job instead of dumping everything into one long chat:

| Tool / pattern        | When to use it                                                                  |
| --------------------- | ------------------------------------------------------------------------------- |
| **`/grill-me`**       | Before a new feature or spec—surface hidden edge cases quickly                  |
| **`/plan`**           | Before a multi-file change—approve the exact plan first                         |
| **`/goal`**           | A well-defined task where you want thorough completion and verification         |
| **`/teamwork`**       | Large tasks that split cleanly across parallel roles (design, code, review)     |
| **`/boost`**          | Tough bugs or architecture trade-offs needing deeper reasoning and verification |
| **`/browser`**        | Checking live UI state, keyboard flow, phone width, and dark mode               |
| **`/schedule`**       | Recurring hygiene checks (doc drift, dependency audits, weekly summaries)       |
| **`/learn`**          | Turning a correction or tricky setup into a permanent rule/skill                |
| **`/compact`**        | Long sessions—trim context before quality drops                                 |
| **MCP servers**       | Connect external tools (e.g. Stitch for live UI design + `DESIGN.md`)           |
| **Custom `SKILL.md`** | Package any 5-line instruction you repeat twice into a reusable command         |
| **Hooks & CI**        | Enforce non-negotiable rules mechanically (no secrets, no bad commits, strict)  |

---

## 4. What to Delegate vs. What to Own Yourself

High leverage does **not** mean outsourcing your brain.

| Delegate heavily to AI                              | Own yourself (Learning Mode)                          |
| --------------------------------------------------- | ----------------------------------------------------- |
| CSS tokens, layout polish, component wiring         | Auth & cookie sessions                                |
| CRUD boilerplate, Zod contracts, repetitive helpers | XP ledger, streaks, quests, mastery formula           |
| Initial test scaffolding & edge-case checks         | FSRS scheduling logic                                 |
| Mockups & contrast checks (via Stitch MCP)          | Web Worker code-runner sandbox                        |
| Doc formatting, code reviews, commit command drafts | Redis token-bucket rate limiter                       |
| Refactoring mechanical renames across packages      | AI provider adapter, fallback chain, circuit breaker  |
|                                                     | RAG chunking, hybrid search, ranking, retrieval evals |
|                                                     | Coach agent loop & confirmation gates                 |
|                                                     | Raw SQL analytics & dashboard queries                 |

**Golden rule:** After every task, make sure you can answer **"why is it built this way?"** in 30 seconds. If you can't, stop and ask before starting the next feature.

---

## 5. Level-Up Roadmap (1 Upgrade per Weekend)

Don't build the whole "Jarvis" system in one weekend—upgrade it _alongside_ SkillForge so it never eats study time:

- **Level 1 (Done):** Repo rules (`CLAUDE.md`), specs, ADRs, safety hooks, strict CI, Testcontainers.
- **Level 2 (Now):** Design-to-code loop via **Stitch MCP** (brief → multi-variant options → contrast audit → CSS tokens).
- **Level 3 (Next):** **Closed browser verification loop**—every UI task verified automatically on desktop, phone width, dark mode, and keyboard-only (and Playwright E2E in Phase 3).
- **Level 4 (Phase 2–3):** **Custom reusable skills** for your repeating flows (e.g. `finish-task`: run checks, update journal, update `interview-prep.md`, draft PR description).
- **Level 5 (Phase 4+):** **AI Engineering harness inside the product itself**—evals, fallback chains, circuit breakers, cost dashboards, RAG recall@5, and an MCP server exposing SkillForge.

---

## 6. How to Showcase This as a High-Value Skill

Never say _"I used AI to build my app."_ Every candidate says that now.

Instead, frame it around **harness engineering, reliability, and judgment**—exactly what hiring managers for Full-Stack AI and FDE roles pay for:

- **Resume / interview talking point:**
  > "I designed a spec-first AI engineering workflow with hard safety hooks (blocking secret reads, direct commits, and edits to applied migrations), Testcontainers verifying every API change against real Postgres, and strict CI where warnings fail."
- **Design workflow talking point:**
  > "I connected Stitch MCP to turn product specs into multi-variant design explorations, checked WCAG contrast across light/dark tokens mathematically, and ported the chosen direction into semantic CSS variables with zero new dependencies."
- **Keep real evidence:** Link to `docs/adr/`, `docs/specs/`, `.claude/hooks/`, `docs/journal.md` (real bugs caught), and later your eval pass rates and load-test numbers.
- **Public write-up (optional, great for LinkedIn):** Write one short post titled _"How I built SkillForge with AI guardrails (without losing engineering control)."_

---

## 7. Quick Feature Checklist (Copy Before Starting Any Task)

- [ ] Ran `/grill-me` or checked the existing spec in `docs/specs/`
- [ ] Agreed on scope, non-goals, and whether this is **learning mode** or **delegated**
- [ ] Created a feature branch (never build straight on `main`)
- [ ] Agent ran `typecheck`, `lint`, `format:check`, `test`, `test:int` (if API/DB), and `build`
- [ ] UI checked in a real browser (desktop, phone width, dark mode, keyboard-only)
- [ ] Fresh review done for edge cases, race conditions, and security
- [ ] Updated `docs/journal.md`, package maps, and interview prep Q&As (1–2 new questions)
- [ ] Can explain the 2–3 key decisions in plain English without reading the code
