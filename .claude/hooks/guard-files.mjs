// PreToolUse (Read|Edit|Write|NotebookEdit): protect .env secrets and committed migrations.
import { execFileSync } from "node:child_process";
import { deny, isProtectedMigration, isSecretFile, toProjectPath } from "./lib.mjs";
import { projectDir, readHookInput } from "./read-input.mjs";

const input = await readHookInput();
const filePath = String(input.tool_input?.file_path ?? input.tool_input?.notebook_path ?? "");

if (filePath && isSecretFile(filePath)) {
  process.stdout.write(
    deny(
      `${filePath} holds local secrets, so Claude may not read or change it. Document new variables in .env.example and ask the author to update .env.`,
    ),
  );
} else if (filePath && input.tool_name !== "Read") {
  const root = projectDir(input);
  const projectPath = toProjectPath(root, filePath);
  if (projectPath && isProtectedMigration(projectPath, isCommitted(root, projectPath))) {
    process.stdout.write(
      deny(
        `${projectPath} is a committed migration: other databases may already have applied it, so it must never change. Create a new migration instead (edit src/db/schema.ts, then pnpm db:generate).`,
      ),
    );
  }
}

function isCommitted(root, projectPath) {
  try {
    execFileSync("git", ["cat-file", "-e", `HEAD:${projectPath}`], { cwd: root, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}
