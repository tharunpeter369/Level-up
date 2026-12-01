// PreToolUse (Bash): block `git commit` / `git push` and shell access to .env secrets.
import { bashViolation, deny } from "./lib.mjs";
import { readHookInput } from "./read-input.mjs";

const input = await readHookInput();
const reason = bashViolation(String(input.tool_input?.command ?? ""));
if (reason) process.stdout.write(deny(reason));
