# Autonomous Workflow: Safe Automation With GitHub Mobile

How SkillForge runs semi-autonomously without infinite loops, broken `main`, or babysitting every step.

## 1. The 3 Pieces

1. **The harness:** `CLAUDE.md`, package maps, `docs/specs/`, strict TypeScript, ESLint (`--max-warnings 0`), Prettier, unit tests, Testcontainers (real Postgres), GitHub Actions CI, and `lefthook`.
2. **The loop breaker:** One small task per run, max **3 retries** on the same error, and hard stop rules.
3. **The mobile channel:** **GitHub Mobile** (Issues = task queue, PRs = review/merge screen, Comments = reply when blocked).

## 2. Labels (Your Mobile Dashboard)

| Label           | Meaning                                                |
| --------------- | ------------------------------------------------------ |
| `ready`         | Spec is clear; safe for an agent to build on a branch  |
| `in-progress`   | Currently being worked on                              |
| `blocked`       | Hit the 3-retry limit or ran into a real blocker       |
| `needs-human`   | Needs your decision, dependency approval, or PR review |
| `learning-mode` | Core interview topic — you write the logic with hints  |

## 3. Hard Stop / Loop-Breaker Rules

Every unattended run (`/goal`) must obey:

1. **One issue = one branch = one PR.** Never ask an agent to "build the whole app."
2. **Max 3 retries per failing error.** If the same error still fails after 3 attempts: **STOP**, comment what failed + what was tried + 2 options, add `blocked` + `needs-human`, and wait.
3. **Scope freeze.** If a task grows beyond its issue's "Done when" checkboxes, stop and ask.
4. **Hard safety locks.** Never read/edit `.env`, never edit applied migrations (`0000`, `0001`), never add dependencies without approval, never push or merge directly to `main`.

## 4. Decision Matrix: Decide Alone vs. Ask on Mobile

| Agent decides alone                                               | Agent stops & asks on GitHub Mobile                     |
| ----------------------------------------------------------------- | ------------------------------------------------------- |
| Following existing module patterns (`problems`, `study-sessions`) | Adding any new dependency                               |
| Styling with existing CSS tokens (`globals.css` / `DESIGN.md`)    | Changing product scope or an approved spec              |
| Fixing type, lint, format, or test errors (max 3 tries)           | Same error still failing after 3 retries                |
| Adding unit + Testcontainers real-Postgres tests                  | Touching `.env`, secrets, auth rules, or old migrations |
| Updating `CLAUDE.md` maps and `docs/journal.md`                   | Merging a PR into `main` (you tap **Merge** on mobile)  |

## 5. Daily Mobile Flow

1. Pick one `ready` issue in **GitHub Mobile** (or before leaving your laptop).
2. Start a run with **`/goal`**: give the issue number, its `"Done when"` list, and remind it to obey `docs/autonomous-workflow.md`.
3. When the run finishes (or gets stuck), check **GitHub Mobile**:
   - **PR green ✅:** Skim the summary and tap **Merge**.
   - **Labeled `blocked` / `needs-human`:** Read the 2 options and reply in a comment.

> **Important note:** Keep `learning-mode` issues (like Dashboard SQL, cookie auth, FSRS, rate limiter, AI fallback, RAG) hands-on — let automation handle UI polish, CRUD, tests, and docs so your own engineering depth stays interview-ready.
