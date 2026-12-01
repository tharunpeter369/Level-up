// PostToolUse (Edit|Write): format the file Claude just edited with the project's Prettier.
// Never blocks: if Prettier can't run, the edit stays as written and CI/lefthook catch it.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { toProjectPath } from "./lib.mjs";
import { projectDir, readHookInput } from "./read-input.mjs";

const input = await readHookInput();
const root = projectDir(input);
const filePath = String(input.tool_input?.file_path ?? "");
const prettier = join(root, "node_modules", ".bin", "prettier");

if (filePath && toProjectPath(root, filePath) !== null && existsSync(prettier)) {
  try {
    // --ignore-unknown skips file types Prettier doesn't handle; .prettierignore is respected.
    execFileSync(prettier, ["--write", "--ignore-unknown", filePath], {
      cwd: root,
      stdio: "ignore",
    });
  } catch {
    // e.g. a syntax error in the file: leave it for the author/CI to see.
  }
}
