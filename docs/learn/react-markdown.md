# Learn: react-markdown

## What it is

`react-markdown` turns a Markdown string (`# Heading\n\nSome **bold** text`) into real React elements (`<h1>`, `<p>`, `<strong>`) inside a React component.

It does **not** build an HTML string and dump it into the page with `dangerouslySetInnerHTML`. Instead, it parses Markdown into a syntax tree (using the `remark` ecosystem) and builds React JSX nodes from that tree.

## Why we use it (and what we skipped)

- **Skipped `dangerouslySetInnerHTML` + `marked`:** turning Markdown into raw HTML string and injecting it into the DOM is easy to get wrong. If a single sanitization rule is missed, `<script>` or `<img onerror=...>` executes JavaScript (XSS).
- **Skipped `rehype-raw`:** `react-markdown` ignores raw HTML by default and prints it as literal text. Adding `rehype-raw` would re-enable raw HTML parsing and break our XSS safety guarantee (spec NOTE-3).
- **Chose `react-markdown`:** safe by default, works cleanly with React 19, lets us customize individual tags (for example, adding `target="_blank" rel="noopener noreferrer"` to `<a>` links), and gives us CSS Modules styling without global resets.

## How it works

1. `remark-parse` turns the Markdown text into an abstract syntax tree (AST): nodes like `heading`, `list`, `link`, `inlineCode`, `code`.
2. `remark-rehype` converts that Markdown tree into a safe HTML-shaped tree (called `hast`).
3. `react-markdown` walks that tree and renders React elements (`<h1>`, `<ul>`, `<a>`, `<code>`, `<pre>`).
4. Any raw HTML inside the Markdown (like `<script>alert(1)</script>` or `<b>hi</b>`) stays as plain text, so the browser displays the angle brackets instead of running or styling them.
5. `defaultUrlTransform` blocks dangerous link protocols such as `javascript:` and `data:`, allowing safe ones like `https:`, `http:`, and `mailto:`.

## How SkillForge uses it

In `apps/web/src/app/topics/[id]/TopicNoteEditor.tsx`:

- Each topic has one Markdown note (up to 50,000 characters), saved via `PUT /topics/:id/note`.
- Switching from **Edit** to **Preview** renders the draft through `<Markdown>` with **no** `rehype-raw` plugin.
- Custom `components` override `a` so links open safely in a new tab with `rel="noopener noreferrer"`.
- Styles live in `TopicNoteEditor.module.css` using our design tokens (`--bg`, `--sunken`, `--line`, `--primary`, `--font-data`), so light and dark modes match the rest of the app.

> **Why not render Markdown on the server?** While editing, the user switches between Edit and Preview immediately to inspect unsaved text. Rendering the preview client-side gives instant feedback without a round-trip to the API.

## Try it yourself

1. Open any topic page (`/topics/<id>`), type a note with a heading, a bullet list, inline `` `code` ``, and a fenced code block, then switch to **Preview**.
2. Paste `<img src=x onerror=alert(1)>` and `[click](javascript:alert(1))` into the note and switch to **Preview**. Confirm the HTML shows as plain text and the link does not run JavaScript.
3. Make an edit without saving, then click **Syllabus** in the sidebar. Confirm you get asked before leaving.

## Common mistakes

- Adding `rehype-raw` because "HTML didn't render" — that opens the door to XSS unless you also configure strict sanitization (`rehype-sanitize`).
- Forgetting `rel="noopener noreferrer"` when using `target="_blank"` on links.
- Forgetting to wrap the preview in a container style: unstyled `<pre><code>` blocks overflow on narrow phone screens without `overflow-x: auto`.
- Assuming `react-markdown` supports GitHub Flavored Markdown tables/task lists out of the box — those require `remark-gfm` (not needed for Phase 1 spec NOTE-2).

## Check yourself

1. Why is `react-markdown` safer than `dangerouslySetInnerHTML` for user-written notes?
2. What happens if you type `<b>hello</b>` in a SkillForge note preview? Why?
3. What does `defaultUrlTransform` protect against?
4. Why does SkillForge avoid adding `rehype-raw`?
