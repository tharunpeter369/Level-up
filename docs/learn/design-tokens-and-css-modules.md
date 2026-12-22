# Design Tokens and CSS Modules

## Design tokens: constants for your design

A **token** is a named value for a color, size or space, defined once in `apps/web/src/app/globals.css`:

```css
:root {
  --surface: #ffffff;
  --space-4: 1rem;
}
```

Components use the name: `background: var(--surface)`. It's the same reason you write `const MAX_CARDS = 30` instead of repeating `30`: one place to change, and the name says what it's for.

**Dark mode** is then only a second set of values. The browser picks it from your system setting, and no component knows about it:

```css
@media (prefers-color-scheme: dark) {
  :root {
    --surface: #1b2024;
  }
}
```

Tokens are named by **job** (`--surface`, `--muted`, `--bad`), not by look (`--white`, `--grey`). `--white` would be a strange name for a dark background.

**One rule of our own:** `--ember` (orange) is only for something running right now, like the study timer. If it were used for decoration too, you'd stop noticing it.

## CSS Modules: CSS that can't leak

In plain CSS, `.button` applies to the whole app. In a file ending in `.module.css`, each class belongs to the component that imports it:

```tsx
import styles from "./Button.module.css";
<button className={styles.button} />; // becomes something like "Button_button__x7f2"
```

Two components can both have `.title` without clashing. It's built into Next.js.

**Why not Tailwind?** It's popular and would work. But it's another dependency and syntax to learn, and tokens plus CSS Modules cover what we need with CSS you already know.

## Styling by state

Where an attribute already describes the state, the CSS uses it instead of an extra class:

```css
.link[aria-current] {
  font-weight: 600;
}
.input[aria-invalid] {
  border-color: var(--bad);
}
```

Screen readers announce those same attributes, so the look and the meaning can't disagree.

## Try it yourself

1. Run `pnpm dev` and open `http://127.0.0.1:3000/design`.
2. In `globals.css`, change `--radius` to `16px`. Which components change? Undo it.
3. Switch your Mac between light and dark mode and watch the page.

## Common mistakes

- Writing a raw color like `#fff` in a component: it breaks in dark mode.
- Showing meaning by color alone. Always include text ("Hard", not just red).
- Removing the focus outline: keyboard users then can't see where they are.

## Check yourself

1. Why is `--surface` a better name than `--white`?
2. How does a component know that dark mode is on?
3. What problem do CSS Modules solve?
