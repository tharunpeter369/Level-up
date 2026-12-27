---
name: git-commit
description: >-
  Inspect uncommitted changes, group them by idea, and output safe copy-paste
  git add and git commit commands for the author to run. Use when the user asks
  for commit commands or to commit changes.
---

Read and follow [`.claude/skills/git-commit/SKILL.md`](../../../.claude/skills/git-commit/SKILL.md) strictly.
Never run `git add`, `git commit`, or `git push` yourself; give the author
copy-paste commands naming explicit file paths (quote paths containing `[id]`
for zsh).
