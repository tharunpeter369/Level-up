# Release 1 Spec: Live for the Author

**Status:** Approved in chat (2026-12-30)
**Goal:** Put SkillForge online for free, for the author only, so real study time is recorded while the app keeps improving.
**Not in this release:** other users. Everyone who gets in acts as the one single user, so the link and password must not be shared until Phase 2 login exists.

## Decisions

| Topic      | Decision                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------- |
| Hosts      | Vercel (web), Render (API), Neon (Postgres 18), all free plans, all in Singapore              |
| Redis      | Not deployed: no code uses it yet                                                             |
| Start data | Fresh database: full syllabus and the user, no local records                                  |
| Who wrote  | Claude wrote the two small access checks (author's choice). Phase 2 login stays learning mode |

## Acceptance criteria

- **REL-1** Every request to the website (pages, files, server actions) needs the site password. In production without `SITE_PASSWORD`, the site answers 503 instead of opening.
- **REL-2** Every API route except `/health` answers 401 without `API_SECRET`. In production, the API refuses to start without it.
- **REL-3** Migrations and the syllabus import run before a new API version goes live. If they fail, the old version stays.
- **REL-4** A sleeping API makes a page slow, not broken: the website waits up to 90 seconds.
- **REL-5** The sidebar says "No timer running" only when the API confirmed it.
- **REL-6** `pnpm db:backup` saves a copy that can be restored.

## Known limits

- No limit on password attempts (the rate limiter is a learning-mode task), so the password must be long and random.
- Free hosts can restart, sleep or change their plans. There is no uptime promise.
