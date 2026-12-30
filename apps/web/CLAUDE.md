# apps/web: Next.js frontend

Next.js 16 (App Router, Turbopack) + React 19. Package name `@skillforge/web`. Guide: `docs/learn/nextjs.md`.

## Commands (from repo root)

- `pnpm dev`: web on http://127.0.0.1:3000 and API on :3001 together. Web alone: `pnpm --filter @skillforge/web dev`.
- `pnpm --filter @skillforge/web test`: Vitest unit tests (node environment, no DOM yet)
- `pnpm build`: `next build` (CI runs it; catches Server/Client Component mistakes)
- `typecheck` runs `next typegen` first (route types into `.next/types`, referenced by the generated `next-env.d.ts`, which is gitignored)

## File map

```
vercel.json           production install command and region
next.config.ts        loads the ROOT .env (process.loadEnvFile), transpilePackages: ["@skillforge/shared"]
src/
  config.ts           server-only env, Zod-validated (API_URL, default http://127.0.0.1:3001; API_SECRET; SITE_PASSWORD)
  proxy.ts            runs before every request: the site password (REL-1). No matcher, so nothing skips it
  lib/                pure functions, each with a test next to it
    api.ts            getApiStatus(apiUrl, fetchFn): GET /health/ready, validated with the shared schema; never throws
    api-client.ts     callApi(schema, path, options): every other API call; returns { ok, data } or { ok, error }, doesn't throw
    api-request.ts    timeout and secret header shared by api.ts and api-client.ts
    site-password.ts  checkSiteAccess(): allowed / password-needed / not-configured (closed in production)
    page-data.ts      dataOrErrorPage(result): the data, or the 404 page (404, or 400 for a wrong address), or the error page
    problem-prefill.ts  fills in a known problem's details; remembers which values it filled in, so typed ones are never replaced
    problem-text.ts   difficulty labels, short pattern names, dates, API errors by form field
    session-text.ts   minutes → "1h 05m" and Monday-Sunday week ranges
    syllabus-text.ts  topic status labels, tier options, rounded progress percent
    dashboard-text.ts solo %, chart bar scaling, and compact Monday-week labels
    note-text.ts      note last-saved formatter and dirty-state helper
    describe-status.ts  ApiStatus → footer sentence (names the fixing command in development only)
    navigation.ts     NAV_ITEMS, isCurrentSection
    format-elapsed.ts seconds → "12:05" / "1:02:05"
    lesson-text.ts    splits lesson strings into short paragraphs and bold bullet titles
    smart-search.ts   zero-dependency ranked fuzzy search (Damerau-Levenshtein typos, synonyms, subsequences)
  components/         one component + its .module.css each
    AppShell          frame of every page: pinned rail, pinned TopBar, scrolling main canvas, pinned status footer
    TopBar            client; fixed top bar with circular Back button, breadcrumb, centered GlobalSearch, and + Log problem
    GlobalSearch      client; Cmd/Ctrl+K (and "/") typo-tolerant combobox search dropdown with keyboard navigation
    SearchData        async server component feeding live syllabus topics + Study Cards into GlobalSearch
    NavLinks          client; sidebar on desktop, bottom bar on phones
    ActiveTimer       async server component in the rail, loads GET /study-sessions/current
    TimerIndicator    client; idle, or ticking ember link to /sessions (click opens Stop)
    SystemStatus      async server component in the footer, inside Suspense
    PageHeader, EmptyState, Button, ButtonLink (link that looks like a button), TextField, Badge
    ConfirmButton     client; a delete button that asks first, in place
    visual-lessons/   TopicStudyCard (Warm Paper toggle), GlossaryText (tap-to-explain inline terms), LessonProse (paragraphs, two-column text, bullets, tables, sections, real-work cards), StoryPlayer (pauses on questions; + one scene file per lesson. Operating Systems: ProcessThreadStory, MemoryStory, ConcurrencyStory, EventLoopStory, FileSystemStory. Networking: DnsStory, TcpStory, TlsStory, HttpStory, RealtimeStory, CorsStory, UrlStory, ProxyStory. Databases: SqlStory, IndexStory, TransactionStory, NormalizationStory, RowLockStory, MigrationStory, StorageStory, PlannerStory. Distributed systems: CapStory, ReplicationStory, RetryStory, RaftStory. Hardware: LatencyStory, CpuCacheStory. story-parts = shared SVG Box/Arrow/Label, plus Lanes/Step/Message for "who sends what to whom" pictures), PlayerShell, ArrayStepPlayer, FlowStepPlayer, ComparePlayer, VisualLessonPlayer
  content/
    glossary.ts       shared cross-lesson EN/ML glossary powering GlossaryText popovers across all 3 tabs
    visual-lessons.ts validated visual lessons + Study Cards index (wires modules/* + Module 2.2 Core cards)
    modules/
      module-1/       Module 1 (CS Fundamentals): one file per lesson, 01-processes-vs-threads.ts to 27-cpu-caches.ts (EN + ML);
                      index.ts exports MODULE_1_CARDS in syllabus order. New lesson: add a file, list it in index.ts
  app/
    globals.css       design tokens (light/dark + scoped Warm Paper reading mode) + base styles
    layout.tsx        fonts (next/font), metadata title template, AppShell
    error.tsx, not-found.tsx   shown when a page throws / calls notFound()
    problems/         list + filters (page.tsx), new/, [id]/, [id]/edit/
      actions.ts      server actions: every change to problems and attempts goes through here
      ProblemForm     client; used by both "log" and "edit"
      PatternPicker   client; searchable combobox with 1-3 chips, Arrow keys + Enter + Backspace
    sessions/         live timer, manual entry, Mon-Sun week groups (TopicPicker combobox)
    syllabus/         collapsible modules, URL filters, inline TopicStatusSelect, SyllabusListState (remembers open modules & scroll)
    modules/[id]/     Done-when checklist (DoneWhenChecklist)
    topics/[id]/      status, Start timer button, TopicStudyCard (when authored), TopicNoteEditor (+ safe TopicNotePreview), SessionRow list, linked problems
    page.tsx          home dashboard (DASH-1..6), styled by dashboard.module.css
    design/           /design: every component on one page; 404 in production
```

## Patterns

- **Server Components by default**; `"use client"` only for interactive leaves (state, effects, event handlers).
- Data: fetch in Server Components, server-to-server to `API_URL` (no CORS, URL never reaches the browser). Use `cache: "no-store"` for live data. Validate every response with a schema from `@skillforge/shared`.
- **Changes** (create, edit, delete): a server action in the route's `actions.ts` → `callApi` → `revalidatePath` → `redirect`. On failure, return the error so the form can show it. A server action is a public endpoint: the API must validate everything.
- Filters live in the URL (`?difficulty=easy`), not in state, so they survive refresh and can be bookmarked.
- API helpers in `src/lib/` take an injectable `fetchFn` so tests don't need a running API.
- **Styling:** CSS Modules + the tokens in `globals.css`. Never write a raw color or size in a component; add a token if one is missing. `--ember` is only for something live right now (a running timer). New shared component: add it to `/design`.
- One primary button per screen.
- New page: `src/app/<route>/page.tsx` (default export, required by Next). Shared UI goes in `src/components/`.
- Status/meaning is never conveyed by color alone (text + `data-tone`).

## Gotchas

- Next.js 16 differs from older versions you may remember. Before using a Next API, check the docs bundled with this exact version: `apps/web/node_modules/next/dist/docs/` (e.g. `01-app/02-guides/upgrading/version-16.md`).
- `AGENTS.md` is generated and re-added by `next dev` (same advice, for other AI tools). Commit it as-is; don't edit it.
- Env: don't use `node --env-file` for Next (it forwards flags via NODE_OPTIONS, where that flag isn't allowed); the root `.env` is loaded in `next.config.ts`.
- Only `NEXT_PUBLIC_*` variables reach the browser; never put secrets there.
- `visual-lessons.test.ts` reads the real syllabus with the parser from `packages/syllabus` (relative import, tests only). The app gets topics from the API, never from that package.
- Relative imports use `.ts`/`.tsx` extensions like the rest of the repo.
- Lint: `@next/eslint-plugin-next` (core-web-vitals) + `eslint-plugin-react-hooks`; warnings fail lint.
- `next/font` downloads IBM Plex from Google at build time, so the first build needs internet.
- Not built yet: component tests (Testing Library), browser→API calls (CORS), PWA (Phase 2).
