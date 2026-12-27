# Learning System Design: From Basics to Interview-Ready

**Status:** Locked blueprint (2026-12-26) — _do not start coding until Phase 1 Tasks 8 & 9 are done, and write a short feature spec in `docs/specs/` first._

A plain-language plan for turning SkillForge from a study tracker into a **complete, connected learning system** — built for the author first, and structured so it can grow into a SaaS later.

---

## 1. The SaaS Wedge (Who It's For)

Every existing app only solves one piece:

- **Boot.dev:** Great backend/DevOps game feel, no frontend/React, no visual animations, no FDE.
- **Brilliant:** Great visual intuition puzzles, no real coding or system design interviews.
- **Execute Program:** Great spaced-repetition language drills, dry and narrow.
- **Mimo / Sololearn ("Duolingo for coding"):** Fun streaks, **shallow learning** (tapping easy choices instead of solving real engineering problems).

**SkillForge's niche:**

> **"The 20-minute daily gym for working developers preparing for Senior, Full-Stack AI, and Forward Deployed Engineer (FDE) roles."**

Core rule: **reward real thinking and solving — never random clicks or time spent.**

---

## 2. The 6-Stage Learning Ladder (Zero Sudden Jumps)

Every topic follows the same step-by-step path (research name: _Mastery Learning + Faded Worked Examples + Spaced Repetition_):

| Stage | Name           | What the learner does                                                | Goal                           |
| ----- | -------------- | -------------------------------------------------------------------- | ------------------------------ |
| 1     | **See it**     | 1 plain sentence + everyday picture + step-by-step animation         | Instant intuition (no jargon)  |
| 2     | **Watch it**   | 1 complete solved example, explained line by line                    | Understand how it works        |
| 3     | **Half-do it** | Same code/design with 1–2 key blanks to fill in (_faded example_)    | Beat blank-page fear           |
| 4     | **Do it**      | Fresh problem or real bug fix from scratch (gentle hints if stuck)   | Build real muscle memory       |
| 5     | **Prove it**   | Timed challenge, explain in simple words, or messy FDE/prod scenario | Real interview & job readiness |
| 6     | **Keep it**    | **FSRS** spaced recall brings it back right before you forget        | Long-term retention            |

**Day-1 Placement Check:** A 5-minute quick quiz skips mastered topics straight to **Do it / Prove it**, and starts weak topics at **See it / Watch it**. Respects experienced developers' time.

---

## 3. Colors, Theme & Reading Comfort

Built on top of Direction B (`globals.css` CSS variables + CSS Modules, zero new libraries):

- **Strict color meaning (never color alone — always paired with text):**
  - **Blue (`--primary`):** Click here / active step / moving pointer
  - **Green (`--ok`):** Right answer / done / safe path
  - **Amber (`--warn`):** Watch out / hint / needs revision
  - **Red (`--bad`):** Wrong / bug / blocked
  - **Orange (`--ember`):** **Live timer only** (never reused inside lessons)
- **Themes:** Existing **Light** and **Dark** for tracking + an optional calm **Warm Paper** reading mode (soft cream background) for long lesson sessions.
- **Typography:** Hubot Sans (headings), Commissioner (`16–17px`, line height `1.65`, max width `65ch` for lesson text), Red Hat Mono (`tabular-nums` for code/numbers).
- **Motion:** Calm `250–400ms` CSS transitions, respecting `prefers-reduced-motion`.

---

## 4. Reusable Visual Players (Build Once, Reuse Everywhere)

Plain React + inline SVG + CSS transitions (fast, sharp at any zoom, dark-mode automatic, zero heavy animation libraries):

1. **`ArrayStepPlayer`** — Boxes with moving pointers and highlights (`Arrays`, `Two pointers`, `Sliding window`, `Prefix sums`, `Binary search`, `Stacks`).
2. **`FlowStepPlayer`** — Nodes + arrows + moving packet/signal (`URL → DNS → TCP → TLS`, `Caching`, `Queues`, `Load balancers`, `Event loop`, `RAG pipeline`).
3. **`ComparePlayer`** — Side-by-side "Slow way vs. Smart way" (`B-tree index vs. scan`, `FOR UPDATE lock vs. race condition`, `SQL vs. NoSQL`).

Every player supports **Back / Next / Play / Reset** and keyboard `←` / `→`.

---

## 5. The 20-Minute Daily Workout (Anti-Shallow Game)

Inspired by Duolingo's daily habit, redesigned so every minute builds real engineering skill:

- **2 min — Spot the bug / Predict output:** Find the 1-line bug, race condition, or event-loop order.
- **3 min — Pattern blitz:** Short problem summary → pick the DSA pattern or system design block fast.
- **10 min — Faded fix or mini code:** Fill in or fix real code that runs actual tests.
- **5 min — Real-work / FDE scenario:**
  - _"API spiked to 500s right after deploy. What 2 things do you check first?"_
  - _"Customer says 'make our AI search smarter.' Ask 3 discovery questions before quoting."_
- **Interleaving rule:** Always mix **old + new** topics in one session so the brain practices choosing the right tool cold, just like a real interview.
- **1-tap mistake tags:** On every miss, log _why_: `Forgot concept` · `Wrong pattern` · `Missed edge case` · `Rushed` · `Couldn't explain`. After 2 weeks, show the user's exact #1 blocker.
- **Explain it simply (voice later):** Start with a 2-sentence text box; add voice/mic practice in a later phase so learners practice speaking out loud.

---

## 6. Avoiding Content Burnout (80/20 + Harness Pipeline)

Do **not** write `212 × 6` lessons by hand upfront.

1. Start with **5 pilot Core lessons** (expand to the top 15–20 high-frequency topics that cover ~80% of interviews):
   - Two pointers (`Module 2.2`)
   - Sliding window (`Module 2.2`)
   - Postgres index vs. full scan (`Module 1.3`)
   - Row locking with `SELECT ... FOR UPDATE` (`Module 1.3`)
   - What happens when you type a URL and press Enter (`Module 1.2`)
2. Store lessons as **validated JSON/TS templates** (one schema per player/exercise).
3. Use an **AI-drafted, harness-checked pipeline:** AI drafts → automated Zod/test checks validate → **author reviews and approves** before publishing.

---

## 7. Future SaaS Notes (Keep Until Phase 9+)

- **Free core:** Tracking, syllabus, problem log, timer, basic daily drills (builds daily habit).
- **Paid tier later:** AI Socratic coach, voice mock interviews, personalized daily workouts, team/cohort mode.
- **Organic growth loop:** Honest **shareable proof cards** when a user clears a module's `Done when` + Boss round (_e.g. "Module 2 Core 85% · 40 problems solved alone · 21-day streak"_ — never fake certificates).

---

## 8. When to Build It

1. Finish **Phase 1** first (**Task 8: Markdown Notes** → **Task 9: Dashboard SQL**).
2. Write the short implementation spec (`docs/specs/visual-lessons.md`).
3. Build **Warm Paper reading tokens + 3 SVG players + 5 pilot lessons** on `/topics/[id]`.
4. Use them daily for **1–2 weeks**, measure what actually helps you remember, then build the **20-min Daily Workout** alongside Phase 2 (FSRS + XP + streaks).
