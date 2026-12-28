# Claude Code Hooks

## Instructions vs enforcement

`CLAUDE.md` tells Claude the project's rules ("never edit an applied migration", "never push straight to `main`"). That's **context**: Claude reads it and usually follows it, but nothing _stops_ a mistake, especially late in a long session.

**Hooks** are enforcement. Claude Code runs them automatically at fixed moments, outside the AI's control:

```
Claude decides to use a tool (Edit, Bash, Read…)
        │
        ▼
  PreToolUse hooks  ── can BLOCK the action and tell Claude why
        │ (allowed)
        ▼
     tool runs
        │
        ▼
  PostToolUse hooks ── can clean up (e.g. format the edited file)
```

Same idea as your git hooks (lefthook), which check **your** commits. These check **Claude's** actions. And like ESLint vs code review: a rule a machine enforces beats a rule people have to remember.

## How a hook works

1. Configured in **`.claude/settings.json`** (committed, so it applies in every session and for anyone using Claude Code in this repo):
   ```json
   {
     "hooks": {
       "PreToolUse": [
         {
           "matcher": "Bash",
           "hooks": [
             {
               "type": "command",
               "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/guard-bash.mjs\""
             }
           ]
         }
       ]
     }
   }
   ```
   `matcher` picks which tools trigger it (`Bash`, `Edit|Write`, …).
2. Claude Code runs the command and sends it **JSON on stdin** describing the action, e.g. `{"tool_name":"Bash","tool_input":{"command":"git push"}}`.
3. The script decides. To block, it prints JSON:
   ```json
   {
     "hookSpecificOutput": {
       "hookEventName": "PreToolUse",
       "permissionDecision": "deny",
       "permissionDecisionReason": "git push is the author's job."
     }
   }
   ```
   Claude sees the reason and adjusts. Printing nothing means "allowed".

## SkillForge's hooks

| Script            | Event / matcher                                | Rule enforced                                                                                                                                                       |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `guard-bash.mjs`  | PreToolUse / `Bash`                            | Blocks force-pushes, `--all`, direct pushes to `main`/`master`, `gh pr merge`, and shell commands touching `.env` files. Feature-branch commits/pushes are allowed. |
| `guard-files.mjs` | PreToolUse / `Read\|Edit\|Write\|NotebookEdit` | No reading or editing `.env` secrets (`.env.example` is fine). No editing committed migration files in `apps/api/drizzle/`.                                         |
| `format.mjs`      | PostToolUse / `Edit\|Write`                    | Runs Prettier on the edited file, so Claude's edits always match the project style.                                                                                 |

The rule logic lives in `.claude/hooks/lib.mjs` as pure functions, tested by `lib.test.mjs` with Node's built-in test runner (`node --test`), which `pnpm test` and CI run.

**"Applied migration" = committed.** Once a migration file is in git, other databases (CI, a teammate, production) may have run it, so it's frozen. A freshly generated, uncommitted migration can still be edited.

## Limits (be honest about them)

- Hooks guard **Claude's tools**. They don't stop _you_: you can still edit `.env`, commit and push normally.
- The Bash guard looks for restricted `git push` targets/flags and `gh pr merge` where a command starts (after `;`, `&&`, `|`, `$(`, inside `sh -c "…"`…), so merely _mentioning_ them in text is allowed. Its first version matched command words anywhere and blocked a harmless journal update: a false positive, fixed with tests for both sides.
- The Bash guard matches command text. It catches the normal forms (`git commit`, `git -C dir push`, `sh -c "git push"`), but a deliberately obfuscated command could slip past. It's a guardrail against mistakes, not a security boundary.
- To review, edit or temporarily disable hooks: type `/hooks` in Claude Code.

## Try it yourself

1. Ask Claude to run `git push origin main` or `gh pr merge 1`. It should be blocked and explain why.
2. Ask Claude to "show me the .env file". Blocked.
3. Run the tests: `node --test ".claude/hooks/*.test.mjs"`.
4. Read `guard-bash.mjs` (about 30 lines): stdin in, JSON decision out.

## Check yourself

1. What's the difference between a rule in `CLAUDE.md` and a hook?
2. When does PreToolUse run, and what can it do that PostToolUse can't?
3. Why is an uncommitted migration editable but a committed one isn't?
4. Why is the rule logic in `lib.mjs` instead of directly in each hook script?
