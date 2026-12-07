// Claude Code sends each hook a JSON description of the tool call on stdin.
export async function readHookInput() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  return JSON.parse(raw);
}

/** The project root: Claude Code sets CLAUDE_PROJECT_DIR; fall back to the hook's cwd. */
export function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
}
