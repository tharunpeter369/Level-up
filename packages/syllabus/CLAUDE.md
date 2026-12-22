# packages/syllabus: syllabus Markdown parser

Turns `docs/top-1-percent-swe-syllabus.md` into data. Pure function, no files or database (spec IMP-1 to IMP-7, IMP-11). Package name `@skillforge/syllabus`.

Reads line by line, remembering the current module and section. Written by Claude at the author's request (originally a learning-mode task).

## File map

```
src/
  index.ts                 exports
  types.ts                 ParsedSyllabus → ParsedModule → ParsedSection → ParsedTopic, ParsedDoneWhenItem
  parse-syllabus.ts        parseSyllabus(markdown); helpers slugify, readItem, readDoneWhen
  parse-syllabus.test.ts   7 steps, easiest first; step 7 runs against the real syllabus
  raw-markdown.d.ts        types for `import text from "x.md?raw"` (used by the tests)
```

## Gotchas

- Run one step: `pnpm --filter @skillforge/syllabus exec vitest -t "Step 1"`.
- Array order is file order; the importer (`apps/api/src/modules/syllabus/import-syllabus.ts`) turns it into `sort_order` and handles re-import (IMP-8 to IMP-10).
