# packages/shared: contracts shared by web and api

Zod schemas and their inferred types: the single source of truth for API request/response shapes. Package name `@skillforge/shared`, imported as source (no build).

## File map

```
src/
  index.ts        re-exports every module (add new files here)
  cards.ts        flashcards CRUD contracts (manual card types, due/archived filters, cursor list, card_states summary)
  errors.ts       ErrorCodeSchema, ErrorResponseSchema: the { error: { code, message, details? } } contract (spec X-1)
  health.ts       HealthResponseSchema (/health), ReadinessResponseSchema (/health/ready)
  health.test.ts
  problems.ts     problem log: form fields, list query/page, detail, match. The `error:` texts are shown in the web form
  study-sessions.ts study sessions & live timer: start, stop, manual CRUD, Monday-week list
  syllabus.ts     syllabus tree, progress counts, Done-when checklist, topic detail and Markdown notes
```

## Rules

- Export the schema and its type together: `export const XSchema = z.object(...)`, `export type X = z.infer<typeof XSchema>`.
- Platform-neutral: no Node or browser APIs (there are no `@types/node` or DOM types here, so `console`/`process` won't even typecheck).
- One file per API area (`problems.ts`, `reviews.ts`…), mirroring `apps/api/src/modules/`.
- Changing a schema changes the contract for both apps: run `pnpm typecheck` at the root to see every affected place.
