// CLI entry point for `pnpm db:seed:demo` (spec DASH-7).
// Safety guard: requires `--confirm-demo` and refuses NODE_ENV=production.
import { loadConfig } from "../config.ts";
import { SINGLE_USER_ID } from "../modules/users/single-user.ts";
import { findUserById } from "../modules/users/users.repository.ts";
import { createDb } from "./client.ts";
import { assertDemoSeedAllowed, seedDemoData } from "./seed-demo.ts";

try {
  const config = loadConfig();
  assertDemoSeedAllowed(process.argv.slice(2), config.NODE_ENV);
  const { db, pool } = createDb(config.DATABASE_URL);
  try {
    const user = await findUserById(db, SINGLE_USER_ID);
    if (!user) {
      throw new Error("No single user found. Run `pnpm db:migrate` and `pnpm db:seed` first.");
    }
    const result = await seedDemoData(db, {
      userId: user.id,
      timezone: user.timezone,
      now: new Date(),
    });
    process.stdout.write(
      `Demo seed complete: ${String(result.problemsInserted)} problems · ${String(result.attemptsInserted)} attempts · ${String(result.sessionsInserted)} sessions\n`,
    );
  } finally {
    await pool.end();
  }
} catch (error) {
  process.stderr.write(
    `Demo seed failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
}
