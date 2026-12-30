# Lesson & Module Creation Checklist

**Two Reference Gold Standards (every topic maps to one of these two shapes):**

- **Type A — Problem / Algorithm / Coding Pattern:** **`two-pointers`** (`9.3 / 10` excl. Phase 2 FSRS). Best when learners solve coding problems (`array` step animation, bonus variations in `<details>`, `If yes / If no` before coding, `fadedCode` + `patternDrill`).
- **Type B — Systems / Conceptual Study Topic:** **`processes-vs-threads`** (rebuilt 2026-12-29; copy its structure). Best for CS/OS/DB/Networking/System Design concepts (`story` animation when hard to picture, one `sections` entry per concept named in the topic title, real-app walkthrough like Chrome/Node.js, a `realWork` part that says when you need the topic, containment vs siblings, who-decides layer model, beginner micro-stories + collapsed `seniorEdgeCases`, and zero unexplained words via `SHARED_GLOSSARY`).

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

Module file location: `apps/web/src/content/modules/module-<N>/`, one file per lesson (`06-dns.ts`) plus an `index.ts` that lists them in syllabus order (wired into `apps/web/src/content/visual-lessons.ts`; validated by `StudyCardSchema` from `@skillforge/shared`).

### Top Header (always visible)

- [ ] **`category` (`Type: ...` badge):** Answers _"What kind of problem/tool IS this?"_ in 1 second (e.g., _"Type: Searching & comparing pattern (not a sorting algorithm)"_).
- [ ] **`oneLiner` (Zero-ChatGPT rule):** A complete beginner must understand the `oneLiner` without googling a single phrase! Never compress 4 jargon words into one tagline (avoid vague labels like _"fake address space"_ or _"flexible heap"_ — say _"private room-number map"_ and _"storage space for objects that grow"_).
- [ ] **`prerequisites` cross-topic links:** Whenever a lesson relies on an earlier topic (e.g., `#2 Memory` mentions `process`/`thread`), list it in `prerequisites` so the page shows a 1-click **`New to this? Read first:`** link right below the summary.
- [ ] **`English | മലയാളം` toggle** (`translations.ml`): Natural, everyday Malayalam prose across all text fields (code snippets & diagram labels stay in English).
- [ ] **Warm Paper reading mode** supported automatically via `TopicStudyCard`.

### Tab `1 · Learn` (Calm comprehension — low cognitive load)

- [ ] **Visual format decision (pick deliberately — don't animate everything):**
  - **`story` (short animated scenes):** Use **only** for hard-to-picture concepts where static boxes/bars fail — e.g., isolation vs sharing, crash blast radius, race conditions, timing/speed contrast, memory layout, or multi-actor protocols. Aim for 5–8 short scenes. Set each `durationMs` from its caption: **at most 200 words per minute** (25 words = 8s or more). Minimal text, real moving shapes, zero unexplained jargon.
  - **`array` / `flow` (step diagram):** Use for algorithms, pointer movement, sliding windows, and ordered request pipelines where boxes/arrows already tell the full story.
  - **`compare` (side-by-side bars):** Use **only** when comparing real, easy-to-picture quantities (e.g., `100,000 rows vs 3 hops`). Never use abstract percentage bars for concepts like crashes or isolation.
  - If a topic is simple and already clear from words + one small diagram, keep it lightweight — do **not** add an animation just for decoration.
- [ ] **Main interactive SVG visual** (`StoryPlayer`, `ArrayStepPlayer`, `FlowStepPlayer`, or `ComparePlayer`) on flagship Core topics where visualization aids intuition — compact size so controls fit on one laptop screen.
- [ ] **Inline `Predict first:` prompt** inside at least 1–2 key animation steps (learner predicts the next move _before_ clicking Next). In a `story`, ask about the **next** scene: the current picture and caption must not already show the answer. Autoplay pauses until the learner answers.
- [ ] **Extra variations (`extraVisuals`)** tucked cleanly behind `<details>` (`More variations`) so beginners aren't hit by multiple diagrams at once.
- [ ] **`Start from zero · What is it?` (Physical-layer & zero-assumption rule):** Assume a reader knows basic English + beginner JS, **nothing more** — never assume they know which hardware/software layer something lives in! Explicitly answer 3 questions using a **kid-clear picture** (like **CPU = chef**, **RAM = kitchen counter**, **SSD = back warehouse**, **OS = security guard**):
  1. **Where does it physically live?** (e.g., _Stack & Heap live in RAM, NOT inside the CPU chip!_)
  2. **What does it DO vs NOT do?** (e.g., _RAM only holds data — zero brain! The CPU reads it, computes, and writes it back._)
  3. **WHY does it exist / why live there?** (e.g., _Why is the virtual-memory map kept inside the OS instead of Chrome? Because apps cannot be trusted with each other's real RAM!_)
  - Clarify containment vs siblings whenever learners might confuse them (e.g., _"T2 & T3 are siblings inside the Process box — NOT inside T1"_).
  - Open with a **tiny 3–4 line real code example** when code clarifies the concept immediately (e.g., `const age = 25;` on Stack vs `const user = { name: "Asha" };` on Heap).
- [ ] **Every part of the topic title is taught:** if the title names three things, each gets its own `sections` entry (heading, short body, optional code / table / points), a practice question and an interview answer.
- [ ] **One picture, one meaning:** in an analogy each object stands for exactly one thing everywhere in the lesson (chef = CPU core, never also a thread). Put the mapping in `analogyTable`.
- [ ] **Short paragraphs:** put a blank line (`\n\n`) between ideas; 2–3 sentences per paragraph. No capitals for emphasis.
- [ ] **Run every code example and test every claim about Node.js** before publishing (e.g. worker threads do _not_ share normal objects). Run it **twice at the same moment** too, if two users could do that in a real app: a sample can work alone and still break with two callers. Run SQL samples on a real Postgres, also while another transaction is open.
- [ ] **Real-app walkthrough (required on flagship topics):** Never stop at a one-line analogy — walk through **one real product the learner already uses** showing how the parts work together in practice (e.g., **Chrome**: each tab = separate Process for safety, inside 1 tab = sibling Threads for JS/Audio/Paint; **Postgres** for indexes; **Swiggy/ticket checkout** for row locking). Keep the same concrete walkthrough inside `realWorldUse` and the visual when helpful.
- [ ] **`When will I need this in real work?` (`realWork`, required on systems topics):** 5–6 situations from building an app, website or SaaS product. Each has `situation` (what is happening), `notice` (the symptom you see), `think` (which idea from this lesson explains it) and `act` (what to do, starting with how to measure or confirm it). Say when _not_ to act too. A lesson without this part teaches facts the learner cannot use.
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
- [ ] **`seniorEdgeCases` (optional collapsed `<details>`):** Move deeper senior interview traps (like `fork + copy-on-write`, `zombie vs orphan`) here so first-time learners aren't overwhelmed — written in the same simple story style.
- [ ] **Zero-unexplained-word gate:** Every non-basic technical term used in a lesson **must** be defined in either that card's `wordsToKnow` **or** the shared cross-lesson glossary (`apps/web/src/content/glossary.ts`), which automatically adds tap-to-explain dotted underlines across all 3 tabs. Tap the underlined words once: a word with two meanings (a web _page_ and a memory _page_) must not open the wrong one. Reword the sentence or remove the alias.
- [ ] **`interview`:** `howItIsAsked` chips (original phrasing, **no copied LeetCode statements**) + 2–3 spoken-style `qa` sample answers.

---

## Technical & Safety Gates (Every Module)

- [ ] Zero literal markdown backticks (`` ` ``) inside plain JSX/TS prose strings.
- [ ] Zero `any`, zero `console.log`, zero `.only`/`.skip`.
- [ ] Zero raw CSS colors/sizes; `--ember` reserved strictly for the live running timer.
- [ ] Zero new npm dependencies; zero DB migrations; zero `.env` access.
- [ ] Every slug and every `prerequisites` link matches a real syllabus topic (checked by `visual-lessons.test.ts`).
- [ ] `pnpm exec prettier --write` run on touched files; `pnpm format:check` passes.
- [ ] `pnpm typecheck` passes across all packages.
- [ ] `pnpm lint` (`--max-warnings 0`) passes.
- [ ] `pnpm test` passes.
- [ ] `pnpm --filter @skillforge/web build` passes.
- [ ] **Numbers are honest:** a number from a script with a `sleep` or from a simulation says so in the text. Only a real run is called a measurement.
- [ ] **Review loop done** (`docs/definition-of-done.md`): a reviewer who did not write the lesson checked every fact, 🔴 and 🟡 items are fixed, and the fixes were reviewed too. When a fact changes, search the whole lesson for the old one: quiz, drill, interview answers, captions, glossary and Malayalam.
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

| #   | Module                                          | Topics (Core / Adv) | Stage 1 (Syllabus) | Stage 2 (Lessons)                             | PR / Status        |
| --- | ----------------------------------------------- | ------------------- | ------------------ | --------------------------------------------- | ------------------ |
| 1   | CS Fundamentals                                 | 27 (21 / 6)         | done               | all 27 rebuilt, author's read-through pending | `content-module-1` |
| 2   | Data Structures & Algorithms                    | 22 (19 / 3)         | pending            | `two-pointers` locked (9.3)                   | pilot on `main`    |
| 3   | High-Level System Design                        | 49 (45 / 4)         | pending            | pending                                       | run in chunks      |
| 4   | Low-Level Design, OOP & Clean Code              | 21 (20 / 1)         | pending            | pending                                       | pending            |
| 5   | Deep Stack Mastery (Your MERN Edge)             | 29 (23 / 6)         | pending            | pending                                       | pending            |
| 6   | Engineering Craft                               | 13 (12 / 1)         | pending            | pending                                       | pending            |
| 7   | AI Engineering                                  | 21 (18 / 3)         | pending            | pending                                       | pending            |
| 8   | Behavioral, Communication & Interview Execution | 12 (12 / 0)         | pending            | pending                                       | pending            |
| 9   | Full-Stack AI & Forward Deployed Engineering    | 18 (15 / 3)         | pending            | pending                                       | pending            |

---

## Module 1 Audit (`CS Fundamentals` — 27 topics vs Dual Gold Standard)

Every topic is deliberately matched to the **right** visual format (never over-animating simple topics!):

| #   | Topic                                 | Current Visual          | Best Format Decision     | Status / Next Polish                                                                                                  |
| --- | ------------------------------------- | ----------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| 1   | Processes vs threads                  | `story` (75s, 8 scenes) | **Type B Gold Standard** | **Rebuilt** (added context switching + scheduling, fixed facts, real-work part); ML read-through pending              |
| 2   | Memory: stack, heap & GC              | `story` (68s, 7 scenes) | **Story**                | **Rebuilt** 2026-12-29 (paging + page faults, exit 134 vs 137, real-work part); ML read-through pending               |
| 3   | Concurrency: races, locks & deadlocks | `story` (62s, 6 scenes) | **Story**                | **Rebuilt** 2026-12-29 (semaphore, two servers, real-work part); ML read-through pending                              |
| 4   | Non-blocking I/O, epoll & Node        | `story` (65s, 6 scenes) | **Story**                | **Rebuilt** 2026-12-29 (what epoll does not cover, real-work part); ML read-through pending                           |
| 5   | File systems, page cache & syscalls   | `story` (53s, 5 scenes) | **Story** (was none)     | **Rebuilt** 2026-12-29 (fsync + safe save, real-work part); ML read-through pending                                   |
| 6   | DNS resolution step by step           | `story` (55s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (TTL and record types, who caches the answer, real-work part); ML read-through pending         |
| 7   | TCP vs UDP & 3-way handshake          | `story` (54s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (ports, lost packets, connection reuse, real-work part); ML read-through pending               |
| 8   | HTTPS, TLS handshake & certs          | `story` (55s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (certificate chain, what TLS does not protect, real-work part); ML read-through pending        |
| 9   | HTTP/1.1 vs 2 vs 3, status & cache    | `story` (55s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (status codes, cache headers, HTTP/1.1 vs 2 vs 3, real-work part); ML read-through pending     |
| 10  | WebSockets vs SSE vs long polling     | `story` (54s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (reconnect, how to choose, real-work part); ML read-through pending                            |
| 11  | CORS, cookies & same-origin           | `story` (55s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (blocked simple requests still run, cookie words, real-work part); ML read-through pending     |
| 12  | What happens when you type a URL      | `story` (58s, 6 scenes) | **Story**                | **Rebuilt** 2026-12-30 (joins lessons 6-11 into one journey, real-work part); ML read-through pending                 |
| 13  | Proxies, CDNs & TCP congestion        | `story` (48s, 5 scenes) | **Story** (was none)     | **Rebuilt** 2026-12-30 (forward vs reverse proxy, CDN, slow start, real-work part); ML read-through pending           |
| 14  | SQL fluency: joins, CTEs & windows    | `story` (62s, 6 scenes) | **Story**                | **Rebuilt** 2026-12-30 (NULL traps, WHERE vs HAVING, real-work part); ML read-through pending                         |
| 15  | Postgres index vs full scan           | `story` (54s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (column order, covering index, when it does not help, real-work part); ML read-through pending |
| 16  | Transactions, ACID & isolation        | `story` (56s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (every anomaly shown, same connection in Node, real-work part); ML read-through pending        |
| 17  | Normalization vs denormalization      | `story` (55s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (1NF to 3NF, keeping copies right, JSON columns, real-work part); ML read-through pending      |
| 18  | Row locking (SELECT ... FOR UPDATE)   | `story` (55s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (version column, deadlock, SKIP LOCKED, real-work part); ML read-through pending               |
| 19  | Zero-downtime DB migrations           | `story` (56s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (six steps, lock queue, safe NOT NULL, real-work part); ML read-through pending                |
| 20  | B-trees vs LSM, WAL & MVCC            | `story` (56s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (VACUUM and bloat, real-work part); ML read-through pending                                    |
| 21  | Query planners & EXPLAIN output       | `story` (55s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (estimated vs actual rows, three joins, sort spill, real-work part); ML read-through pending   |
| 22  | CAP theorem, PACELC & consistency     | `story` (54s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (read-your-writes, split brain, real-work part); ML read-through pending                       |
| 23  | Replication & partitioning (sharding) | `story` (66s, 6 scenes) | **Story**                | **Rebuilt** 2026-12-30 (lag, failover, quorum, moving data, real-work part); ML read-through pending                  |
| 24  | Idempotency, retries & duplicates     | `story` (58s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (key per intention, backoff, repair job, real-work part); ML read-through pending              |
| 25  | Consensus (Raft), clocks & leaders    | `story` (57s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (majority, fencing tokens, real-work part); ML read-through pending                            |
| 26  | Latency numbers every dev should know | `story` (58s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (round trips, slowest call, p99, real-work part); ML read-through pending                      |
| 27  | CPU caches & memory locality          | `story` (58s, 5 scenes) | **Story**                | **Rebuilt** 2026-12-30 (cache line, row vs column, false sharing, real-work part); ML read-through pending            |
