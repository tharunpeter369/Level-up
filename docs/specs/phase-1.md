# Phase 1 Spec: MVP Tracker

**Status:** Approved (2026-12-07), after three review passes
**Goal:** A version of SkillForge the author uses **every day** to track syllabus progress, solved problems and study time, replacing a spreadsheet.
**Done when:** the author logs every study session and every solved problem in the app daily, for at least one full week.
**Budget:** about 15 hours over 3–4 weekends. If it runs more than 2 weekends over, cut scope (see "Cut first" at the end), never study time.

## Decisions (agreed 2026-12-07)

| Topic             | Decision                                                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Login             | **Single user in Phase 1.** No login screen. Every user-owned table still has `user_id` from day one. GitHub login (cookie sessions) is the first task of Phase 2. |
| Problem log       | **Essentials:** title, link, difficulty, patterns, solved without help, date, one-line summary.                                                                    |
| Study time        | **Timer and manual entry.**                                                                                                                                        |
| Notes             | **Markdown with preview**, one note per topic.                                                                                                                     |
| Problem patterns  | **From the syllabus:** the topics of Module 2.2 are the pattern list.                                                                                              |
| "Done when" tests | **Split into separate checklist items.**                                                                                                                           |
| Re-import         | **Update and keep progress:** re-importing never loses statuses, notes, checks or problems.                                                                        |

## User stories

1. As the author, I see the whole syllabus (modules → sections → topics) so I know what's left to learn.
2. As the author, I set each topic's status (not started, learning, done, needs revision) so my progress is visible.
3. As the author, I keep Markdown notes on each topic so my learning lives next to the topic.
4. As the author, I tick off a module's "Done when" items as I pass them honestly.
5. As the author, I log each problem I solve in under a minute, with its patterns, so I can see which patterns I practice and which I avoid.
6. As the author, I time my study sessions (or add them afterwards) so I know how many hours I really study.
7. As the author, I open a dashboard that shows progress per module, problems per pattern and hours this week.
8. As the author, I edit my syllabus Markdown and re-import it without losing anything.

---

## 1. Single-user mode

- **SU-1** The import/seed script creates exactly one user (name and timezone from `.env`: `DEFAULT_USER_NAME`, `DEFAULT_USER_TIMEZONE`, an IANA name such as `Asia/Kolkata`). Running it again doesn't create a second user; it updates the existing user's name and timezone to the current `.env` values.
- **SU-2** The API acts as that user for every request. The user id comes from one place (a request decorator), so Phase 2 replaces it with the logged-in user without touching feature code.
- **SU-3** Every user-owned table (`user_topic_progress`, `notes`, `done_when_checks`, `problems`, `problem_attempts`, `study_sessions`) has a non-null `user_id`, and every query filters by it.
- **SU-4** The API still binds to `127.0.0.1` only. Single-user mode is never deployed publicly.

## 2. Syllabus import

**Input:** `docs/top-1-percent-swe-syllabus.md`. **Output:** modules, sections, topics and "Done when" items, upserted into Postgres.

Parsing rules:

- **IMP-1** A **module** starts at a line `## Module <n>: <title>`. Every other `##` heading (How to Use, Roadmap, Resources, Final Readiness Checklist…) and everything under it is ignored.
- **IMP-2** A **section** starts at `### <n>.<m> <title>` inside a module. A module without `###` headings (Module 6) gets one implicit section with the module's own title, numbered `<n>.0`.
- **IMP-3** Each list item (`- …` or `1. …`) inside a section that is tagged `[Core]` or `[Adv]` is a **topic**, in file order. **Untagged items are ignored:** they're advice and checklists (e.g. 2.3 Practice Method, 3.3 Interview Framework, 8.4 Interview Execution), not things to study. A section with no tagged items is not imported. When editing the syllabus for IMP-6, the author tags the untagged lists worth tracking (3.4 and 4.3 Practice Problems, 8.1 Story Bank, 7.5 Projects).
- **IMP-4** **Tier:** `[Core]` → `core`, `[Adv]` → `adv`. The tag is removed from the title.
- **IMP-5** Markdown emphasis is removed from titles (`**Git in depth:** interactive rebase…` → `Git in depth: interactive rebase…`).
- **IMP-6** **"Done when"**: the module's `**Done when:** …` paragraph is split at semicolons (`;`) into items; a leading "and " and the trailing period are removed. The author first edits the syllabus so every "Done when" separates its skills with semicolons (some currently use commas). A module without "Done when" (Module 8) has no items. Items follow the same identity and re-import rules as topics (IMP-7, IMP-8): slug from the text, optional `{#id}` override, archived (never deleted) when removed, so rewording an item keeps its tick only if it keeps its id.
- **IMP-7** **Stable identity:** a topic's id is a slug of its title (`arrays-and-hashing`), unique within its module. An optional `{#custom-id}` at the end of a line overrides it (stripped from the title), so a topic can be renamed without losing progress.
- **IMP-8** **Re-import:** same id → title, tier, order and section are updated. New id → created. Id no longer in the file → marked `archived_at`, **never deleted**; its progress, notes and problem links stay. An archived topic that reappears is restored. Because ids are unique **within a module**, moving a topic to a different module counts as removing it and adding a new one: the old one (with its progress) is archived. This is a known rule, not a bug.
- **IMP-9** The import runs in **one transaction**: if parsing or writing fails, nothing changes.
- **IMP-10** The import prints a summary: `modules 9 · sections N · topics N (+created, ~updated, -archived) · done-when items N`.
- **IMP-11** The parser is a pure function (`string → ParsedSyllabus`) in `packages/syllabus`, unit-tested with no database. The import script is separate.

Parser test cases (written first, from these rules): every rule above, plus an empty file, a module with no sections, an untagged list item (ignored), a section with only untagged items (not imported), bold text in a title, a `{#id}` override, a duplicate title within a module (error naming both lines), and a golden test against the real syllabus (8 modules; Core and Adv counts match the file).

## 3. Syllabus and topic pages

- **SYL-1** `/syllabus` lists modules in order, each with its sections and topics, showing each topic's tier and status. Archived topics are hidden.
- **SYL-2** Each module shows progress: `done / total` for Core topics, and for all topics.
- **SYL-3** Filters: tier (all / core / adv) and status. Filters live in the URL (`?tier=core&status=learning`) so a filtered view can be bookmarked.
- **SYL-4** `/topics/[id]` shows the topic's module, section, tier, status, note, logged study time and the problems linked to it.
- **SYL-5** **Status:** one of `not_started` (default), `learning`, `done`, `needs_revision`. Changeable from the syllabus list and the topic page; saved immediately; the change is reflected without a full page reload.
- **SYL-6** **Done when:** `/modules/[id]` shows the module's items as checkboxes. Ticking stores the date it was passed; unticking removes it.
- **SYL-7** Everything works with the keyboard alone, at phone width, and in dark mode.

## 4. Notes

- **NOTE-1** Each topic has at most one note (Markdown, up to 50,000 characters).
- **NOTE-2** Edit and Preview tabs. The preview renders headings, lists, links, inline code and fenced code blocks. Rendering needs a Markdown library (e.g. `react-markdown`): a **new dependency, approved by the author at the start of task 8**.
- **NOTE-3** Raw HTML in notes is **not** rendered (shown as text), so a note can never run scripts (XSS).
- **NOTE-4** Explicit **Save** (also `Ctrl/Cmd+S`). Leaving the page with unsaved changes asks for confirmation.
- **NOTE-5** The page shows when the note was last saved.

## 5. Problem log

- **PROB-1** `/problems/new` form fields:
  - **Title** (required, 1–200 characters)
  - **Link** (optional, must be an `http(s)` URL)
  - **Difficulty** (required: easy, medium or hard)
  - **Patterns** (1–3, picked from the pattern topics: the active topics of the section numbered `2.2`, defined in one constant; archived pattern topics are hidden from the picker and from DASH-3)
  - **Solved without help** (yes/no, default no)
  - **Date** (default today in the user's timezone; not in the future)
  - **Summary** (optional, up to 280 characters, in your own words)
- **PROB-2** Logging a problem whose link (or, without a link, title) is already logged does **not** create a duplicate problem; it adds a new **attempt** to the existing one. (Re-solving is tracked from day one; Phase 2's re-solve queue builds on it.)
  **Field ownership:** title, link, difficulty, patterns and summary belong to the **problem**; solved-without-help and date belong to the **attempt**. When the entered link (or title) matches an existing problem, the form pre-fills its problem fields; any changes **update** the problem, and the attempt is added. A link or summary left blank keeps the stored one; clearing it is done on the edit page.
  "Already logged" is decided on normalized values:
  - **Link:** lowercase the host, drop `www.`, the fragment and trailing slashes, and remove a trailing `/description` or `/solutions` path segment. On LeetCode only `/problems/<name>` counts. The query string is dropped on sites where the path names the problem (LeetCode, NeetCode, HackerRank, GeeksforGeeks, Codeforces, CodeChef); elsewhere it is kept, because it can name the problem (`problem.aspx?num=1000`), without tracking values such as `utm_source`. So `http://www.leetcode.com/problems/two-sum/description/?envType=study` and `https://leetcode.com/problems/two-sum` are the same problem.
  - **Title** (only when the new entry has no link): case-insensitive, with leading/trailing spaces trimmed and inner whitespace collapsed.
  - **Both directions:** when the new entry has a link and no problem has that normalized link, a link-less problem with the same normalized title is matched, and the link is added to it. So "Two Sum" logged without a link, then later with its link, stays one problem.
  - The normalized link is stored and unique per user (enforced by the database, not only the app).
- **PROB-3** `/problems` lists problems, newest attempt first, with title, difficulty, patterns, attempts count and whether the latest attempt was solved without help. Filters: pattern, difficulty, solved without help. Paginated by 50.
- **PROB-4** `/problems/[id]` shows a problem with all its attempts (date, solved without help). From there the problem and each attempt can be edited and deleted (delete asks for confirmation). Deleting a problem's last attempt deletes the problem.
- **PROB-5** Logging a problem from the form takes **under a minute**: pattern picking is searchable by typing, and the form is fully usable from the keyboard.
- **PROB-6** Problem statements are **never** stored, only your own summary (copyright; see the project plan).

## 6. Study sessions

- **STUDY-1** **Timer:** a Start button on `/sessions`, next to a searchable topic picker (task 6), and on each topic page once those exist (task 7). At most **one** timer runs at a time; starting another asks whether to stop the current one first.
- **STUDY-2** A running timer is stored on the server (`ended_at` empty), so a page reload, a closed tab or a restart doesn't lose it. The current timer (topic and elapsed time) is visible on every page.
- **STUDY-3** **Stop** saves the session. Every session, timed or manual, is **1–600 minutes**. Stopping a timer under 1 minute discards it. If a session ran over 4 hours, stopping shows the duration and lets the author correct it before saving (a forgotten timer); over 600 minutes it must be corrected to save.
- **STUDY-4** **Manual entry:** topic, date (not in the future), optional start time, minutes (1–600), optional note. Without a start time, the session starts at 12:00 in the user's timezone on that date, so it always lands on the chosen day.
- **STUDY-5** Sessions are listed in two places, and edited or deleted from both: the **topic page** (that topic's sessions, newest first) and **`/sessions`** (all sessions grouped by week, newest first, with each week's total). Editing changes the topic, start date/time and duration; delete asks for confirmation.
- **STUDY-6** Time is stored in UTC. Days and weeks are computed in the user's timezone; weeks start on **Monday**. A session counts toward the day it **started**.

## 7. Dashboard ✍️ _SQL queries written by the author (learning mode)_

- **DASH-1** `/` (home) is the dashboard. The Phase 0 system status moves to a small footer indicator.
- **DASH-2** **Progress per module:** Core done/total and all done/total, as bars.
- **DASH-3** **Problems per pattern:** for each Module 2.2 pattern, problems logged and the share solved without help, sorted by count, with patterns at **zero** included (they show what you avoid).
- **DASH-4** **Study time:** hours this week (Mon–today) and each of the previous 4 weeks.
- **DASH-5** **Recent activity:** the last 10 problems and sessions.
- **DASH-6** Each widget handles the empty state ("No problems logged yet → Log your first problem").
- **DASH-7** The dashboard loads in under 1 second locally with 1,000 problems and 2,000 sessions. A **test-data seed script** (`pnpm db:seed:demo`, never run against real data) generates them, so the target can be checked.

## 8. Cross-cutting

- **X-1** **Error format:** every API error returns `{ "error": { "code", "message" } }` with the right status code (400 validation, 404 not found, 409 conflict, 500 unexpected). `VALIDATION_ERROR` responses also include `details: [{ field, message }]`, so forms can show errors per field. Unknown errors log details and return a generic message. This is built **first**.
- **X-2** Every request body, query and params is validated with a Zod schema from `packages/shared`.
- **X-3** **UI basics** (before the first screen): color, type and spacing tokens with light and dark themes; a layout with navigation (Dashboard · Syllabus · Problems · Sessions) and the running-timer indicator. Optional input: rough sketches of the main screens (paper or Excalidraw).
- **X-4** Database changes only through Drizzle migrations; `docs/data-model.md` updated in the same change.
- **X-5** Every feature meets `docs/definition-of-done.md`; integration tests cover each endpoint's success, validation error and not-found cases.

## Data model changes (summary)

Detailed in `docs/data-model.md` during the schema task:

- **New `sections`** table (module_id, number, title, sort_order) between modules and topics.
- **`topics`**: add `slug`, `tier` (`core | adv`), `section_id`, `archived_at`. `parent_id` (subtopics) is **removed**: sections replace it.
- **New `done_when_items`** (module_id, slug, text, sort_order, archived_at) replacing the `done_when text[]` column; `done_when_checks` references items, not array positions (positions break on re-import).
- **`problems`**: patterns become a link table `problem_topics` (problem → Module 2.2 topic) instead of `text[]`; add `normalized_url` (unique per user, nullable). Attempts are created by `POST /problems` (PROB-2); the old `POST /problems/:id/attempts` endpoint is dropped.
- **`study_sessions`**: `ended_at` nullable (running timer); at most one running session per user (partial unique index).

## API endpoints (Phase 1)

| Method and path                                                                          | Purpose                                    |
| ---------------------------------------------------------------------------------------- | ------------------------------------------ |
| `GET /syllabus`                                                                          | Modules → sections → topics with my status |
| `PATCH /topics/:id/progress`                                                             | Set status                                 |
| `GET /topics/:id`                                                                        | Topic detail: note, time, linked problems  |
| `PUT /topics/:id/note`                                                                   | Save note                                  |
| `GET /modules/:id`, `PUT /done-when/:itemId/check`                                       | Module detail; tick or untick an item      |
| `GET /problems`, `POST /problems`                                                        | List; log a problem (new, or new attempt)  |
| `GET/PATCH/DELETE /problems/:id`                                                         | Problem detail with attempts; edit; delete |
| `PATCH/DELETE /attempts/:id`                                                             | Edit or delete one attempt                 |
| `GET /study-sessions/current`, `POST /study-sessions/start`, `POST /study-sessions/stop` | Timer                                      |
| `GET /study-sessions?topicId=&week=`                                                     | List sessions (topic page, `/sessions`)    |
| `POST /study-sessions`, `PATCH/DELETE /study-sessions/:id`                               | Manual entries and edits                   |
| `GET /me/dashboard`                                                                      | Dashboard data                             |

## Out of scope (later phases)

GitHub login and sessions (Phase 2 · first task) · flashcards, spaced repetition, XP, streaks, quests (Phase 2) · re-solve queue (Phase 2) · code editor (Phase 3) · AI anything (Phase 4) · skill tree, mastery (Phase 5) · search (Phase 6) · PWA and offline (Phase 2) · data export · multiple users.

## Build order (one task per session)

| #   | Task                                                                                             | Who writes it                                      |
| --- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| 1   | Error handler, response format                                                                   | Claude (done)                                      |
| 2   | Schema + migration for the tables above; single-user mode + seed (SU-1, SU-2); `data-model.md`   | Claude, author reviewed the SQL (done)             |
| 3   | Syllabus edits (semicolons, tags) + parser (tests first) + import script                         | Claude, at the author's request (done)             |
| 4   | UI basics: tokens, layout, navigation                                                            | Claude (done)                                      |
| 5   | Problem log                                                                                      | Claude (done)                                      |
| 6   | Study sessions: timer, manual entry, `/sessions` page with a topic picker                        | Claude                                             |
| 7   | Syllabus, module and topic pages + status; adds the Start button and session list to topic pages | Claude                                             |
| 8   | Notes (Markdown + preview)                                                                       | Claude                                             |
| 9   | Dashboard + demo-data seed script (DASH-7)                                                       | ✍️ **Author** writes the SQL; Claude builds the UI |

**Why this order (changed 2026-12-23):** the problem log and timer are used daily, so they come before the syllabus pages. The parser stays first because both need imported topics.

**Cut first if behind schedule:** dashboard recent activity (DASH-5) → syllabus filters (SYL-3) → >4h timer correction (STUDY-3, keep the discard rule) → note unsaved-changes warning (NOTE-4).

## Open questions

- None blocking. Revisit after one week of daily use: which fields did you skip, what did you wish you could log?
