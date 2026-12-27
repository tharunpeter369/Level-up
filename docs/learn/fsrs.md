# FSRS (`ts-fsrs`): Spaced Repetition Scheduling

Instead of reviewing every flashcard every day (wasting time) or guessing when to review it (forgetting before interviews), SkillForge uses **FSRS** (Free Spaced Repetition Scheduler) via the `ts-fsrs` library — the same modern algorithm Anki switched to.

---

## 1. What it is (in plain English)

Every flashcard gets a personalized "forgetting curve" based on **three numbers**:

| Number                 | Meaning                                                               | Everyday picture                                       |
| ---------------------- | --------------------------------------------------------------------- | ------------------------------------------------------ |
| **Stability (S)**      | Roughly how many days until recall drops from 100% to 90%.            | Higher S = a stronger, stickier memory.                |
| **Difficulty (D)**     | How inherently hard this card is for you (`1` easy → `10` very hard). | "Two pointers" vs "segment tree lazy propagation".     |
| **Retrievability (R)** | Estimated chance (`0..1`) that you can recall the card **right now**. | Drops smoothly over time; reviewing resets it to 100%. |

Whenever you flip a card and rate it **Again (1) / Hard (2) / Good (3) / Easy (4)**, `ts-fsrs` updates `S`, `D`, and computes the next `due_at` date so you review it **right before** you would have forgotten it.

---

## 2. How it compares to older SM-2 (and naive intervals)

- **Naive fixed schedule** (`1d → 3d → 7d → 30d`): treats easy and hard cards identically and forgets to account for late reviews.
- **SM-2 (old Anki default)**: uses a simple "ease factor" that can trap hard cards in "ease hell" forever.
- **FSRS**: separates **stability** from **difficulty**, handles overdue reviews cleanly, and exposes **retrievability** — which also powers SkillForge's natural fading **topic mastery** score in Phase 5!

---

## 3. How SkillForge uses it

Spec: `docs/specs/phase-2.md` (`REV-1` to `REV-7`).

- **One table for current state:** `card_states` stores `due_at`, `stability`, `difficulty`, `reps`, `lapses`, `state`, and `last_review_at` (`PK = card_id`, indexed on `(user_id, due_at)` for fast daily queue queries).
- **One table for history:** `review_logs` records every rating (`1..4`), `reviewed_at`, `elapsed_days`, and `scheduled_days`. Never updated or deleted — used for analytics and tuning.
- **Pure scheduling wrapper (your learning-mode code):** Keep a small pure function that takes `(state, rating, now)` and returns `{ nextState, logEntry }` with **no DB or Fastify imports**. That makes unit tests instant and deterministic.
- **Safe concurrent reviews:** `POST /reviews/:cardId` runs inside **one Postgres transaction**:
  1. Lock `card_states` with `SELECT ... FOR UPDATE` (scoped to `user_id`) so double-clicking `Good` cannot apply two ratings off the same stale state.
  2. Compute the next state using `ts-fsrs` with an injected `now: Date`.
  3. Update `card_states` and append to `review_logs`.
  4. Emit `CardReviewed` so XP and daily quests update without double-granting.
- **Problem re-solves use the same engine:** Every logged problem gets one auto-created `cards` row (`type = 'resolve'`, `problem_id` set) due 3 days later, capped separately (`2/day` weekdays, `4/day` weekends).

---

## 4. Mapping between DB rows and `ts-fsrs`

`ts-fsrs` uses a `Card` object (`due`, `stability`, `difficulty`, `reps`, `lapses`, `state`, `last_review`). Your wrapper translates:

- `card_states` row → `ts-fsrs` `Card` (converting `null` stability/difficulty on brand-new cards via `createEmptyCard(now)`).
- Rating `1 | 2 | 3 | 4` → `Rating.Again | Rating.Hard | Rating.Good | Rating.Easy`.
- `fsrs.repeat(card, now)[rating]` → updated `card` + `log` (`elapsed_days`, `scheduled_days`).

Always pass `now: Date` in from the caller — never call `new Date()` inside the wrapper.

---

## 5. Try-it exercise (once `ts-fsrs` is installed in Task 3)

Run a quick Node snippet comparing two sequences starting from `createEmptyCard(new Date("2026-12-01T00:00:00Z"))`:

1. Rate **Good → Good → Good** (advancing `now` to each returned `due`).
2. Rate **Good → Again → Good**.

Compare `due`, `stability`, `difficulty`, and `lapses` after step 3.

---

## 6. Common mistakes

- Calling `new Date()` inside the scheduler (breaks deterministic unit tests).
- Updating `card_states` without `SELECT ... FOR UPDATE` (a double-click applies both ratings off the old state and loses one).
- Resetting `card_states` when the user edits a card's wording (`PATCH /cards/:id` must only touch `cards`).
- Forgetting to handle timezone end-of-day when querying `GET /reviews/due` (`due_at <= endOfTodayUtc` in the user's `timezone`, not UTC midnight).
- Deleting archived cards instead of soft-archiving (`archived_at`), which would wipe `review_logs`.

---

## 7. Check-yourself questions

1. What is the difference between **stability** and **difficulty** in FSRS?
2. Why do we keep **both** `card_states` (mutable current state) and `review_logs` (append-only history)?
3. Why does `POST /reviews/:cardId` lock `card_states` with `FOR UPDATE` inside a transaction?
4. Why does `GET /reviews/due` cap `resolve` cards separately from regular flashcards?
5. How does FSRS's `retrievability` connect to Phase 5's fading topic mastery score?
