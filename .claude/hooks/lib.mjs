// Pure rule checks used by the Claude Code hooks (no I/O here, so they're easy to test).
import { basename, isAbsolute, relative, sep } from "node:path";

/** `.env`, `.env.local`, `.env.production`… are secrets. `.env.example` is a committed template. */
export function isSecretFile(filePath) {
  const name = basename(filePath);
  return /^\.env(\..+)?$/.test(name) && name !== ".env.example";
}

const MIGRATIONS_DIR = ["apps", "api", "drizzle"].join(sep) + sep;

/** Path relative to the project root, or null when it's outside the project. */
export function toProjectPath(projectDir, filePath) {
  const rel = relative(
    projectDir,
    isAbsolute(filePath) ? filePath : `${projectDir}${sep}${filePath}`,
  );
  return rel.startsWith("..") || isAbsolute(rel) ? null : rel;
}

/**
 * A migration file is frozen once committed: other databases may already have run it.
 * `isCommitted` tells whether the path exists in git HEAD.
 */
export function isProtectedMigration(projectPath, isCommitted) {
  return projectPath !== null && projectPath.startsWith(MIGRATIONS_DIR) && isCommitted;
}

// Match `git push <args>` where a command starts (not inside quoted text like echo/grep).
const GIT_PUSH_CMD =
  /(?:^|[;&|(\n]|\$\(|\b(?:sh|bash|zsh)\s+-c\s+['"])\s*(?:(?:sudo|command|exec|env|nohup|time)\s+)*(?:\w+=\S*\s+)*git(?:\s+(?:-[cC]\s+\S+|--?[\w-]+(?:=\S+)?))*\s+push(?![\w-])([^;&|\n)]*)/g;
const FORCE_FLAG = /(?:^|\s)(?:--force(?:-with-lease|-if-includes)?|-f|--all)(?=\s|$|=|['"])/;
const PROTECTED_BRANCH = /(?:^|\s)(?:[\w./-]+:)?(?:refs\/heads\/)?(?:main|master)(?=\s|$|['"])/;
const GH_PR_MERGE =
  /(?:^|[;&|(\n]|\$\(|\b(?:sh|bash|zsh)\s+-c\s+['"])\s*(?:(?:sudo|command|exec|env|nohup|time)\s+)*(?:\w+=\S*\s+)*gh\s+pr\s+merge(?![\w-])/;
// A `.env` file token in a command (not `.env.example`): cat .env, source ../../.env, cp x .env.local…
const ENV_FILE = /(?:^|[\s'"=/<>(])\.env(?:\.(?!example\b)[\w.-]+)?(?=$|[\s'";|&)<>])/;

/** Returns why a shell command is not allowed, or null when it's fine. */
export function bashViolation(command) {
  for (const match of command.matchAll(GIT_PUSH_CMD)) {
    const args = match[1] ?? "";
    if (FORCE_FLAG.test(args)) {
      return "`git push --force` / `--all` is blocked to protect branch history. Push a normal feature branch commit instead.";
    }
    if (PROTECTED_BRANCH.test(args)) {
      return "Direct `git push` to `main`/`master` is blocked. Push to a feature branch and open a PR for the author to merge.";
    }
  }
  if (GH_PR_MERGE.test(command)) {
    return "`gh pr merge` is blocked: accepting and merging pull requests stays with the author.";
  }
  if (ENV_FILE.test(command)) {
    return "Commands touching .env files are blocked: they hold local secrets. Use .env.example for documentation, and ask the author to change .env themselves.";
  }
  return null;
}

/** Hook output that blocks the tool call and tells Claude why. */
export function deny(reason) {
  return JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: reason,
    },
  });
}
