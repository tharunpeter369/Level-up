# Phase 2 Spec: Memory Engine, Auth & Gamification

**Status:** Approved with defaults (2026-12-27) — review or tweak any choice below before Task 1 code starts
**Goal:** Turn SkillForge from a single-user tracker into a multi-user daily retention engine: real GitHub login, FSRS spaced repetition (including problem re-solves), learning-only XP, streaks with freezes, daily quests (Workday vs Weekend), and an installable PWA.
**Done when:** You review your due cards daily for 1 full week (including on your phone), solved problems come back as re-solves on schedule, and XP/streaks/quests update accurately with zero double-grants.
**Budget:** about 16 hours (Month 2 in `docs/skillforge-project-plan.md`).

> **Learning-mode areas (author writes the implementation):**
>
> - **Session / auth handling** (GitHub OAuth state check, hashed session tokens, httpOnly cookie sessions)
> - **FSRS integration** (scheduling logic around `ts-fsrs`)
> - **XP ledger, streaks, and daily quests** (pure rules + transactional persistence)
>
> Claude explains approaches, writes/reviews tests, builds scaffolding/UI wiring, and reviews the author's code line by line.

---

## Decisions (proposed — confirm before coding)

| Topic            | Proposed decision                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authentication   | GitHub OAuth (Authorization Code flow) + opaque random session tokens stored in Postgres (`sessions`), **SHA-256 hashed at rest**, `httpOnly` cookies.  |
| Phase 1 data     | Optional `OWNER_GITHUB_ID` env var lets the author's first login link to the existing `SINGLE_USER_ID` row so Phase 1 progress/notes stay intact.       |
| Spaced algorithm | **FSRS** via `ts-fsrs` (**new dependency — approve at start of FSRS task**), ratings `again` / `hard` / `good` / `easy`.                                |
| Card types       | `concept`, `pattern`, `complexity`, `output`, `cloze`, plus `resolve` (auto-created from logged problems so re-solves use the same queue).              |
| Daily caps       | **Workday (Mon–Fri):** 30 cards + 2 re-solves. **Weekend (Sat–Sun):** 50 cards + 4 re-solves.                                                           |
| XP ledger        | Append-only `xp_events` table with an idempotency key (`unique (user_id, source_key)`). Time spent, marking topics done, and logging in award **0 XP**. |
| Levels           | `totalXpForLevel(n) = 50 * n * n` (level 1 = 0 XP? Confirm formula in Open Questions below).                                                            |
| Streaks          | Computed in the user's `timezone`. A day counts when **at least 1 daily quest** is completed. 1 freeze earned per 7-day streak (max 2), auto-applied.   |
| Offline / PWA    | Installable Web App Manifest + icons + mobile-friendly `/reviews`. No complex offline mutation sync queue in Phase 2.                                   |

---

## User stories

1. As a user, I sign in with GitHub and stay signed in safely via an `httpOnly` cookie across reloads without exposing tokens to JavaScript.
2. As the author, signing in with my GitHub account keeps all my Phase 1 syllabus progress, notes, problems, and study sessions.
3. As a user, I create, edit, and archive flashcards linked to topics (`concept`, `pattern`, `complexity`, `output`, `cloze`).
4. As a user, problems I log automatically appear in my review queue later as `resolve` items so I re-solve them from scratch instead of forgetting them.
5. As a user, I review today's capped queue using keyboard shortcuts alone (`Space` to reveal, `1`–`4` for Again / Hard / Good / Easy).
6. As a user, every genuine learning action awards XP in an auditable ledger, never double-counted on retry.
7. As a user, I see lighter daily quests on weekdays and deeper quests on weekends, with my streak and freezes tracked accurately in my timezone.
8. As a user, I install SkillForge on my phone home screen (PWA) and review due cards comfortably at phone width.

---

## 1. GitHub OAuth & Cookie Sessions ✍️ _learning mode_

- **AUTH-1** `GET /auth/github` redirects to GitHub's authorize URL with a cryptographically random `state` stored in a short-lived (`10 min`), `httpOnly`, `SameSite=Lax` cookie.
- **AUTH-2** `GET /auth/github/callback` validates `state` (constant-time compare) and exchanges `code` for the GitHub user profile (`id`, `login`, `email` if available). Missing/mismatched `state` returns `400` and creates no session.
- **AUTH-3** Session token generation uses `crypto.randomBytes(32)` (base64url). **Only the SHA-256 hash** is stored in `sessions.token_hash`. Raw tokens are never logged or persisted.
- **AUTH-4** Session cookie (`sf_session`) flags: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=30d`, and `Secure` in production (`NODE_ENV === "production"`).
- **AUTH-5** Every non-public route requires a valid, unexpired session resolved in the existing request decorator (replaces Phase 1's `SINGLE_USER_ID` lookup without changing feature code). Unauthenticated requests return `401 UNAUTHORIZED`. `POST /auth/logout` deletes the session row and clears the cookie.
- **AUTH-6** User linking & isolation:
  - If `users.github_id` matches the GitHub ID → sign in that user.
  - Else if `OWNER_GITHUB_ID` matches and `SINGLE_USER_ID` has `github_id IS NULL` → attach `github_id` to `SINGLE_USER_ID` once (preserving Phase 1 data).
  - Else create a new user with `timezone` defaulting to `"UTC"` (editable in settings later).
  - Every user-owned query continues scoping by `user_id` from the session.
- **AUTH-7** Auth endpoints must remain safe when `AUTH_MODE=single` is explicitly set in local tests/dev if desired, OR require real session middleware in tests via a test helper; **production never runs single-user mode**.

## 2. Cards CRUD

- **CARD-1** Supported card types: `concept`, `pattern`, `complexity`, `output`, `cloze`, `resolve`.
- **CARD-2** Manual card fields:
  - `topicId` (required active topic UUID for manual cards)
  - `type` (`concept` | `pattern` | `complexity` | `output` | `cloze`)
  - `front` (1–2,000 chars, Markdown rendered safely without raw HTML)
  - `back` (1–5,000 chars, Markdown rendered safely without raw HTML)
  - `source` (`manual` in Phase 2; `ai` reserved for Phase 4)
- **CARD-3** Creating a card creates its initial `card_states` row inside the **same transaction** (`due_at = now`, FSRS new state).
- **CARD-4** Editing a card updates `front`, `back`, `type`, or `topicId` without resetting its FSRS schedule. Archiving/deleting a card removes it from `/reviews/due` (soft-archive via `archived_at` preserves `review_logs` history).
- **CARD-5** `/cards` lists the user's cards with filters (topic, type, due status) in the URL, and `/cards/new` + `/cards/[id]` handle create/edit/archive with keyboard support.

## 3. FSRS Review Queue & Re-solves ✍️ _learning mode (scheduling logic)_

- **REV-1** `ts-fsrs` (**new dependency — confirm before installing**) computes the next `due_at`, `stability`, `difficulty`, `reps`, `lapses`, and `state` from the current state, rating (`again=1`, `hard=2`, `good=3`, `easy=4`), and injected `now: Date`.
- **REV-2** The scheduler wrapper lives in a pure service/helper (`now: Date` passed in, zero DB imports) so unit tests are deterministic.
- **REV-3** **Problem re-solves:** When a problem is logged (`POST /problems`), ensure a corresponding `cards` row (`type = 'resolve'`, `problem_id = problem.id`, `unique (user_id, problem_id)`) exists. Its initial `due_at` is set `3 days` after the attempt date so solved problems re-enter the queue automatically.
- **REV-4** `GET /reviews/due` returns today's capped queue in the user's timezone (`due_at <= endOfTodayUtc`):
  - **Workday (Mon–Fri):** up to `30` non-resolve cards + up to `2` `resolve` cards.
  - **Weekend (Sat–Sun):** up to `50` non-resolve cards + up to `4` `resolve` cards.
  - Ordered oldest-due first, plus counts `{ dueCardsRemaining, dueResolvesRemaining, reviewedToday, mode }`.
- **REV-5** `POST /reviews/:cardId` runs in **one DB transaction**:
  1. Locks the `card_states` row (`SELECT ... FOR UPDATE`) scoped to `user_id`.
  2. Computes the next FSRS state and appends a `review_logs` row (`rating`, `reviewed_at`, `elapsed_days`, `scheduled_days`).
  3. Updates `card_states`.
  4. Emits `CardReviewed` (in-process) so XP and daily quests update atomically or in the same transaction.
- **REV-6** `/reviews` shows one card at a time with **keyboard-only flow**: `Space`/`Enter` flips front→back; `1` Again, `2` Hard, `3` Good, `4` Easy submits and advances. Shows the predicted next interval label above each button (e.g., `Again · 10m`, `Good · 4d`).
- **REV-7** Re-solve cards show the problem title, link, difficulty, patterns, and last summary (never a full problem statement), with a shortcut to log the new attempt.

## 4. XP Event Ledger & Levels ✍️ _learning mode_

- **XP-1** `xp_events` is **append-only** (never `UPDATE` or `DELETE` amounts). Total XP is computed from the sum of `xp_events.amount` for `user_id`.
- **XP-2** Every event carries a `source_key` with `unique (user_id, source_key)` so retries or duplicate events cannot double-grant XP (e.g., `review:<review_log_id>`, `attempt:<attempt_id>`, `done_when:<item_id>`, `quests:<YYYY-MM-DD>`).
- **XP-3** Exact Phase 2 amounts (from `docs/skillforge-project-plan.md` §4.3):
  - Card rated `good` or `easy`: **+2 XP**
  - Card rated `hard`: **+1 XP**
  - Card rated `again`: **0 XP** (no row or `0`-amount row; still counts toward daily review quest!)
  - Problem solved: Easy **+10**, Medium **+25**, Hard **+50** (with Phase 3 hint multiplier defaulting to `×1.0` for `solvedWithoutHelp = true`, or reduced when help was used — confirm exact factor in Open Questions!)
  - Re-solve without help after 7+ days since previous attempt: **+50% bonus**
  - All daily quests completed for the day: **+30 XP**
  - Module "Done when" check passed: **+40 XP** (one-time per `(user_id, item_id)` — unticking and re-ticking must NOT award again thanks to `source_key`)
  - Time spent, marking topics `done`, and logging in: **0 XP**
- **XP-4** Pure level calculation helper `computeLevel(totalXp)`: returns `{ level, currentLevelXp, nextLevelXp, progressPct }` using `totalXpForLevel(n) = 50 * n * n`.
- **XP-5** `GET /me/xp` returns total XP, level summary, and the 20 most recent ledger events.

## 5. Streaks & Daily Quests ✍️ _learning mode_

- **STRK-1** Daily quests are generated idempotently per `(user_id, date)` where `date` is `YYYY-MM-DD` in the user's `timezone`:
  - **Workday mode (Mon–Fri):**
    - Clear due reviews (`target`: `min(dueCountAtStart, 20)` or fixed `10` — confirm below)
    - Solve `1` problem
  - **Weekend mode (Sat–Sun):**
    - Solve `2` problems (at least `1` medium/hard)
    - Re-solve `2` due problems
- **STRK-2** Note: the "Explain 1 concept" quest from the project plan waits for Phase 4's AI grader so Phase 2 stays 100% deterministic.
- **STRK-3** A calendar day counts as **active** as soon as the user completes **at least 1 daily quest**. Completing **all** daily quests awards the `+30 XP` bonus once (`source_key = 'quests:YYYY-MM-DD'`).
- **STRK-4** Streak rules (pure function receiving `now` / `today`, `lastActiveDate`, `current`, `longest`, `freezesAvailable`):
  - Already active today → unchanged.
  - Active yesterday (`gap = 1 day`) → `current += 1`.
  - Missed exactly `1` day (`gap = 2 days`) and `freezesAvailable >= 1` → consume `1` freeze, `current += 1` (streak preserved).
  - Missed more days than available freezes → reset `current = 1`.
  - Update `longest = max(longest, current)`.
  - Every time `current` reaches a new multiple of `7` (`7, 14, 21, ...`), earn `+1` freeze up to max `2`.
- **STRK-5** Unit tests cover midnight timezone boundaries (`Asia/Kolkata` `+05:30`, DST transitions), consecutive days, single missed day with freeze, multiple missed days, freeze cap at 2, and earning a freeze on day 7.

## 6. PWA & Mobile Review Experience

- **PWA-1** Add `apps/web/src/app/manifest.ts` (Next.js App Router built-in manifest convention) with name `SkillForge`, short name, `display: "standalone"`, theme/background colors matching Direction B, and PNG icons (`192x192`, `512x512`).
- **PWA-2** `/reviews`, `/cards`, and `/login` work cleanly at `375px` phone width, with `>= 44px` touch targets for Flip and Rating buttons, and support Light, Dark, and Warm Paper reading comfort.
- **PWA-3** Zero heavy service worker frameworks required for Phase 2 unless explicitly approved; manifest + standalone layout + mobile meta tags deliver installability without stale-cache bugs.

## 7. Cross-cutting

- **X-1** Zero `any`; strict TypeScript + Zod contracts in `packages/shared/`.
- **X-2** New env vars added to `.env.example` with placeholders: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL`, `OWNER_GITHUB_ID`, `SESSION_SECRET` (if signing CSRF state).
- **X-3** Before first use of `ts-fsrs` and OAuth/cookie sessions, add guides to `docs/learn/` and list them in `docs/learn/README.md`.
- **X-4** Real-Postgres Testcontainers integration tests for session auth (`401` when logged out, user isolation), review transactions (`FOR UPDATE` concurrency), XP idempotency, and streak/quest persistence.

---

## Data model changes (matches `docs/data-model.md`)

1. **`users`** (alter): add `email text unique`, `github_id text unique`, `avatar_url text`.
2. **`sessions`**: `id uuid PK`, `user_id uuid FK→users cascade`, `token_hash text unique not null`, `expires_at timestamptz not null`, `created_at timestamptz`. Index `(user_id)`, `(expires_at)`.
3. **`cards`**: `id uuid PK`, `user_id uuid FK→users cascade`, `topic_id uuid FK→topics restrict`, `problem_id uuid null`, `type card_type enum`, `front text not null`, `back text not null`, `source card_source enum default 'manual'`, `archived_at timestamptz`, `created_at`, `updated_at`.
   - Composite FK `(problem_id, user_id) → problems(id, user_id) on delete cascade` when `problem_id IS NOT NULL`.
   - Partial unique `(user_id, problem_id) WHERE problem_id IS NOT NULL` (one resolve card per problem).
   - Length checks: `front` 1–2,000, `back` 1–5,000.
4. **`card_states`**: `card_id uuid PK FK→cards cascade`, `user_id uuid FK→users cascade`, `due_at timestamptz not null`, `stability double precision`, `difficulty double precision`, `reps integer not null default 0`, `lapses integer not null default 0`, `state smallint not null default 0`, `last_review_at timestamptz`, `updated_at`.
   - Index `(user_id, due_at)` for fast queue queries.
5. **`review_logs`**: `id uuid PK`, `card_id uuid FK→cards cascade`, `user_id uuid FK→users cascade`, `rating smallint not null` (`1..4`), `reviewed_at timestamptz not null`, `elapsed_days double precision`, `scheduled_days double precision`.
   - Index `(user_id, reviewed_at)` and `(card_id)`.
6. **`xp_events`**: `id uuid PK`, `user_id uuid FK→users cascade`, `type text not null`, `amount integer not null`, `ref_type text`, `ref_id uuid`, `source_key text not null`, `created_at timestamptz`.
   - Unique `(user_id, source_key)` (idempotency). Index `(user_id, created_at)`.
7. **`daily_quests`**: `id uuid PK`, `user_id uuid FK→users cascade`, `date date not null`, `type text not null`, `target integer not null`, `progress integer not null default 0`, `completed_at timestamptz`, `created_at`.
   - Unique `(user_id, date, type)`.
8. **`streaks`**: `user_id uuid PK FK→users cascade`, `current integer not null default 0`, `longest integer not null default 0`, `freezes_available integer not null default 0 check (freezes_available between 0 and 2)`, `last_active_date date`, `updated_at`.

---

## API endpoints

| Method & path                 | Auth   | Purpose                                                       |
| ----------------------------- | ------ | ------------------------------------------------------------- |
| `GET /auth/github`            | public | Start GitHub OAuth redirect with random `state` cookie        |
| `GET /auth/github/callback`   | public | Validate `state`, exchange code, create hashed session cookie |
| `POST /auth/logout`           | cookie | Delete session row and clear cookie                           |
| `GET /me`                     | cookie | Current user profile, timezone, level, streak summary         |
| `GET /cards`                  | cookie | List cards with filters (`topicId`, `type`, `due`) + cursor   |
| `POST /cards`                 | cookie | Create manual card + initial `card_states` row in 1 tx        |
| `GET/PATCH/DELETE /cards/:id` | cookie | View, edit, or soft-archive card                              |
| `GET /reviews/due`            | cookie | Today's capped queue (Workday vs Weekend) + remaining counts  |
| `POST /reviews/:cardId`       | cookie | Submit FSRS rating (1–4), log review, emit `CardReviewed`     |
| `GET /me/xp`                  | cookie | Total XP, level progress, recent 20 `xp_events`               |
| `GET /me/quests`              | cookie | Today's quests (lazy-created for user's timezone) + streak    |

---

## Task order (one PR per task)

1. **Docs & learning guides:** Approve `docs/specs/phase-2.md` + update `docs/data-model.md` on migration.
2. **Task 1 — GitHub OAuth + cookie sessions** ✍️ _learning mode_ (writes `docs/learn/oauth-and-sessions.md` first).
3. **Task 2 — Cards CRUD + schema migration** (new tables for cards, states, logs, XP, quests, streaks).
4. **Task 3 — FSRS scheduler & review queue** ✍️ _learning mode_ (approve `ts-fsrs`, write `docs/learn/fsrs.md` first).
5. **Task 4 — XP ledger, streaks & daily quests** ✍️ _learning mode_ (pure rules + event wiring + tests).
6. **Task 5 — Web UI for `/reviews`, `/cards`, `/login`, dashboard widgets & PWA manifest.**

---

## Decisions (locked defaults)

1. **Level formula:** `level = floor(sqrt(totalXp / 50)) + 1` (level 1 starts at `0 XP`, level 2 at `50 XP`, level 3 at `200 XP`).
2. **Needed-help problem XP:** `0.4×` base XP when `solvedWithoutHelp = false` (until Phase 3's hint ladder adds exact levels).
3. **Daily review quest target:** fixed `10` cards/day (simpler and consistent on busy weekdays).
4. **Local dev/test auth:** explicit test-only helper for Vitest/Testcontainers (no auth bypass flag in production or dev app code).
5. **New dependency:** `ts-fsrs` approved for Task 3 (to be installed only when Task 3 starts, alongside `docs/learn/fsrs.md`).
