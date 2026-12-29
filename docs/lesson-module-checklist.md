# Lesson & Module Creation Checklist

**Two Reference Gold Standards (every topic maps to one of these two shapes):**

- **Type A — Problem / Algorithm / Coding Pattern:** **`two-pointers`** (`9.3 / 10` excl. Phase 2 FSRS). Best when learners solve coding problems (`array` step animation, bonus variations in `<details>`, `If yes / If no` before coding, `fadedCode` + `patternDrill`).
- **Type B — Systems / Conceptual Study Topic:** **`processes-vs-threads`** (`9.6 / 10` target excl. Phase 2 FSRS). Best for CS/OS/DB/Networking/System Design concepts (`story` 30–35s animation when hard to picture, real-app walkthrough like Chrome/Node.js, containment vs siblings, who-decides layer model, beginner micro-stories + collapsed `seniorEdgeCases`, and zero unexplained words via `SHARED_GLOSSARY`).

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

- [ ] **Visual format decision (pick deliberately — don't animate everything):**
  - **`story` (30-second animated scenes):** Use **only** for hard-to-picture concepts where static boxes/bars fail — e.g., isolation vs sharing, crash blast radius, race conditions, timing/speed contrast, memory layout, or multi-actor protocols. Aim for 5–6 short scenes (5s each), minimal text, real moving shapes, zero unexplained jargon.
  - **`array` / `flow` (step diagram):** Use for algorithms, pointer movement, sliding windows, and ordered request pipelines where boxes/arrows already tell the full story.
  - **`compare` (side-by-side bars):** Use **only** when comparing real, easy-to-picture quantities (e.g., `100,000 rows vs 3 hops`). Never use abstract percentage bars for concepts like crashes or isolation.
  - If a topic is simple and already clear from words + one small diagram, keep it lightweight — do **not** add an animation just for decoration.
- [ ] **Main interactive SVG visual** (`StoryPlayer`, `ArrayStepPlayer`, `FlowStepPlayer`, or `ComparePlayer`) on flagship Core topics where visualization aids intuition — compact size so controls fit on one laptop screen.
- [ ] **Inline `Predict first:` prompt** inside at least 1–2 key animation steps (learner predicts the next move _before_ clicking Next).
- [ ] **Extra variations (`extraVisuals`)** tucked cleanly behind `<details>` (`More variations`) so beginners aren't hit by multiple diagrams at once.
- [ ] **`Start from zero · What is it?`** — zero assumed jargon. Explicitly clarify containment vs siblings whenever learners might confuse them (e.g., _"T2 & T3 are siblings inside the Process box — NOT inside T1"_).
- [ ] **Real-app walkthrough (required on flagship topics):** Never stop at a one-line analogy — walk through **one real product the learner already uses** showing how the parts work together in practice (e.g., **Chrome**: each tab = separate Process for safety, inside 1 tab = sibling Threads for JS/Audio/Paint; **Postgres** for indexes; **Swiggy/ticket checkout** for row locking). Keep the same concrete walkthrough inside `realWorldUse` and the visual when helpful.
- [ ] **`Why do we need it?`** — slow naive way vs smart way with real numbers/cost.
- [ ] **Minimalist storytelling (complete, zero fluff):** Every sentence earns its place. Include **all essential facts** (including _"who decides: you vs OS vs hardware"_ or _"where a working developer actually touches this"_) in plain, connected story form — never cut needed depth, and never pad with filler or exaggerated wording.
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
- [ ] **`edgeCases` (Beginner-first 3-line micro-stories):** Always start with everyday plain words (picture → what happens in code → fix). Never pack 4 unexplained jargon terms into one dense sentence.
- [ ] **`seniorEdgeCases` (optional collapsed `<details>`):** Move deeper OS/senior interview traps (like `fork + copy-on-write`, `zombie vs orphan`) here so first-time learners aren't overwhelmed — written in the same simple story style.
- [ ] **Zero-unexplained-word gate:** Every non-basic technical term used in a lesson **must** be defined in either that card's `wordsToKnow` **or** the shared cross-lesson glossary (`apps/web/src/content/glossary.ts`), which automatically adds tap-to-explain dotted underlines across all 3 tabs.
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

---

## Module 1 Audit (`CS Fundamentals` — 27 topics vs Dual Gold Standard)

Every topic is deliberately matched to the **right** visual format (never over-animating simple topics!):

| #   | Topic                                 | Current Visual          | Best Format Decision           | Status / Next Polish                                                           |
| --- | ------------------------------------- | ----------------------- | ------------------------------ | ------------------------------------------------------------------------------ |
| 1   | Processes vs threads                  | `story` (35s, 7 scenes) | **Type B Gold Standard**       | **Done** (`story` + Chrome + `seniorEdgeCases` + Node/libuv + EN/ML glossary)  |
| 2   | Memory: stack, heap & GC              | `compare`               | **Needs `story` (30s)**        | Planned next: stack sticky-notes vs heap warehouse + GC sweep + virtual memory |
| 3   | Concurrency: races, locks & deadlocks | `compare`               | **Needs `story` (30s)**        | Planned next: race clash → mutex → circular A↔B deadlock freeze                |
| 4   | Non-blocking I/O, epoll & Node        | `compare`               | **Needs `story` (30s)**        | Planned next: blocking chef vs Node Event Loop + epoll doorbell + libuv pool   |
| 5   | File systems, page cache & syscalls   | `none` (Adv)            | Lightweight + glossary         | Glossary live (`syscall`, `file descriptor`, `RAM`)                            |
| 6   | DNS resolution step by step           | `flow`                  | Keep `flow`                    | Ideal pipeline diagram + glossary live (`DNS`, `TTL`)                          |
| 7   | TCP vs UDP & 3-way handshake          | `flow`                  | Keep `flow`                    | Ideal handshake diagram + glossary live (`TCP`, `UDP`)                         |
| 8   | HTTPS, TLS handshake & certs          | `flow`                  | Keep `flow`                    | Ideal handshake diagram + glossary live (`TLS`, `HTTPS`)                       |
| 9   | HTTP/1.1 vs 2 vs 3, status & cache    | `compare`               | Keep `compare`                 | Streams & head-of-line contrast + glossary live (`TTL`)                        |
| 10  | WebSockets vs SSE vs long polling     | `compare`               | Keep `compare`                 | Connection comparison + real-world chat/AI streaming                           |
| 11  | CORS, cookies & same-origin           | `flow`                  | Keep `flow`                    | Preflight flow diagram + glossary live (`CORS`)                                |
| 12  | What happens when you type a URL      | `flow`                  | Keep `flow`                    | End-to-end flow diagram + glossary live (`DNS`, `TCP`, `TLS`, `CDN`)           |
| 13  | Proxies, CDNs & TCP congestion        | `none` (Adv)            | Lightweight + glossary         | Glossary live (`CDN`, `TCP`)                                                   |
| 14  | SQL fluency: joins, CTEs & windows    | `compare`               | Keep `compare`                 | Glossary live (`CTE`)                                                          |
| 15  | Postgres index vs full scan           | `compare`               | Keep `compare`                 | Real quantities (`100k rows` vs `3 hops`) + glossary live (`B-tree`)           |
| 16  | Transactions, ACID & isolation        | `compare`               | Keep `compare` + micro-stories | Glossary live (`ACID`, `MVCC`)                                                 |
| 17  | Normalization vs denormalization      | `compare`               | Keep `compare`                 | Clear read-vs-write trade-off                                                  |
| 18  | Row locking (`SELECT ... FOR UPDATE`) | `compare`               | Keep `compare`                 | Real checkout race scenario + glossary live (`deadlock`, `mutex`)              |
| 19  | Zero-downtime DB migrations           | `flow`                  | Keep `flow`                    | Expand/contract pipeline diagram                                               |
| 20  | B-trees vs LSM, WAL & MVCC            | `none` (Adv)            | Lightweight + glossary         | Glossary live (`B-tree`, `LSM tree`, `WAL`, `MVCC`)                            |
| 21  | Query planners & EXPLAIN output       | `none` (Adv)            | Lightweight + glossary         | Glossary live (`B-tree`, `memory page`)                                        |
| 22  | CAP theorem, PACELC & consistency     | `compare`               | Keep `compare`                 | Partition trade-off + glossary live (`quorum`)                                 |
| 23  | Replication & partitioning (sharding) | `flow`                  | Keep `flow`                    | Leader/replica flow + glossary live (`WAL`, `sharding`)                        |
| 24  | Idempotency, retries & duplicates     | `compare`               | Keep `compare`                 | Payment retry contrast + glossary live (`idempotency`)                         |
| 25  | Consensus (Raft), clocks & leaders    | `none` (Adv)            | Lightweight + glossary         | Glossary live (`Raft`, `quorum`)                                               |
| 26  | Latency numbers every dev should know | `array`                 | Keep `array`                   | Hardware ladder visual + glossary live (`CPU cache`, `RAM`)                    |
| 27  | CPU caches & memory locality          | `none` (Adv)            | Lightweight + glossary         | Glossary live (`CPU cache`, `CPU registers`, `p99`)                            |
