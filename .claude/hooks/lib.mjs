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

// `git commit` / `git push` where a command starts: at the beginning, after ; & | ( $( or a
// newline, inside `sh -c "…"`, after prefixes like sudo/env, or VAR=value assignments. Global
// options (-C dir, -c k=v, --no-pager) may sit between `git` and the subcommand. Mentions inside
// text (`echo "run git push later"`, grep patterns, Markdown) are not commands and are allowed.
const GIT_WRITE =
  /(?:^|[;&|(\n]|\$\(|\b(?:sh|bash|zsh)\s+-c\s+['"])\s*(?:(?:sudo|command|exec|env|nohup|time)\s+)*(?:\w+=\S*\s+)*git(?:\s+(?:-[cC]\s+\S+|--?[\w-]+(?:=\S+)?))*\s+(commit|push)(?![\w-])/;
// A `.env` file token in a command (not `.env.example`): cat .env, source ../../.env, cp x .env.local…
const ENV_FILE = /(?:^|[\s'"=/<>(])\.env(?:\.(?!example\b)[\w.-]+)?(?=$|[\s'";|&)<>])/;

/** Returns why a shell command is not allowed, or null when it's fine. */
export function bashViolation(command) {
  const git = GIT_WRITE.exec(command);
  if (git) {
    return `\`git ${git[1]}\` is blocked: in this project the author runs git commit/push themselves. Leave the changes in the working tree and give them the commands (or suggest /git-commit).`;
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
