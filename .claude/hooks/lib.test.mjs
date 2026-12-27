// Run with: node --test ".claude/hooks/*.test.mjs"   (part of `pnpm test` and CI)
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bashViolation, isProtectedMigration, isSecretFile, toProjectPath } from "./lib.mjs";

describe("isSecretFile", () => {
  it("treats .env and its variants as secrets", () => {
    for (const p of [".env", "/repo/.env", "apps/web/.env.local", ".env.production"]) {
      assert.equal(isSecretFile(p), true, p);
    }
  });

  it("allows .env.example and look-alikes", () => {
    for (const p of [".env.example", "src/env.ts", "my.env", ".envrc.md", ".lefthook-rc.sh"]) {
      assert.equal(isSecretFile(p), false, p);
    }
  });
});

describe("toProjectPath", () => {
  it("returns the path relative to the project root", () => {
    assert.equal(toProjectPath("/repo", "/repo/apps/api/x.ts"), "apps/api/x.ts");
    assert.equal(toProjectPath("/repo", "apps/api/x.ts"), "apps/api/x.ts");
  });

  it("returns null outside the project", () => {
    assert.equal(toProjectPath("/repo", "/etc/hosts"), null);
    assert.equal(toProjectPath("/repo", "/repo/../other/x.ts"), null);
  });
});

describe("isProtectedMigration", () => {
  it("protects committed files in apps/api/drizzle", () => {
    assert.equal(isProtectedMigration("apps/api/drizzle/0000_enable_pgvector.sql", true), true);
    assert.equal(isProtectedMigration("apps/api/drizzle/meta/_journal.json", true), true);
  });

  it("allows uncommitted (freshly generated) migrations", () => {
    assert.equal(isProtectedMigration("apps/api/drizzle/0001_new.sql", false), false);
  });

  it("ignores files outside the migrations folder", () => {
    assert.equal(isProtectedMigration("apps/api/drizzle.config.ts", true), false);
    assert.equal(isProtectedMigration("apps/api/src/db/schema.ts", true), false);
    assert.equal(isProtectedMigration(null, true), false);
  });
});

describe("bashViolation", () => {
  it("blocks force pushes, direct pushes to main/master, and PR merges", () => {
    for (const cmd of [
      "git push origin main",
      "git push -u origin master",
      "git push origin HEAD:main",
      "git push origin refs/heads/main",
      "git push --force",
      "git push -f origin issue-21",
      "git push --force-with-lease origin issue-21",
      "git push --all",
      "sh -c 'git push --force'",
      'bash -c "git push origin main"',
      "pnpm test && git push origin main",
      "gh pr merge 25",
      "gh pr merge 25 --squash",
    ]) {
      assert.notEqual(bashViolation(cmd), null, cmd);
    }
  });

  it("allows feature-branch commits/pushes and read-only git commands", () => {
    for (const cmd of [
      "git status --short",
      "git diff HEAD~1",
      "git log --oneline -5",
      "git switch -c task-7",
      "git show HEAD:apps/api/drizzle/meta/_journal.json",
      "git commit -m 'Add note editor'",
      "git -C apps/api commit --amend",
      "git push",
      "git push -u origin issue-21-markdown-notes",
      "git push origin main-fix",
      "echo committing is allowed on feature branches",
      "pnpm lint",
      // Mentions in text are not commands (this exact case was a real false positive):
      'echo "run git push origin main later" >> docs/journal.md',
      "grep -n 'git push --force' README.md",
      "printf '%s' '- `gh pr merge 1` was blocked' >> docs/journal.md",
      "git commit-graph verify",
    ]) {
      assert.equal(bashViolation(cmd), null, cmd);
    }
  });

  it("blocks commands that touch .env files", () => {
    for (const cmd of [
      "cat .env",
      "cat ../../.env",
      "source ./.env && env",
      "node --env-file=../../.env x.js",
      "cp .env.example .env",
      "grep SECRET apps/web/.env.local",
    ]) {
      assert.match(bashViolation(cmd) ?? "", /\.env/, cmd);
    }
  });

  it("allows .env.example and unrelated words", () => {
    for (const cmd of [
      "cat .env.example",
      "grep -n API_URL .env.example",
      "printenv NODE_ENV",
      "echo $NODE_ENV",
    ]) {
      assert.equal(bashViolation(cmd), null, cmd);
    }
  });
});
