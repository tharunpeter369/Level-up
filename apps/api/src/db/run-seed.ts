// CLI entry point for `pnpm db:seed` (spec SU-1). Run after `pnpm db:migrate`.
// Task 3 adds the syllabus import here.
import { loadConfig } from "../config.ts";
import { createDb } from "./client.ts";
import { loadSeedConfig, seedSingleUser } from "./seed.ts";

try {
  const { DATABASE_URL } = loadConfig();
  const seedConfig = loadSeedConfig();
  const { db, pool } = createDb(DATABASE_URL);
  try {
    const user = await seedSingleUser(db, seedConfig);
    process.stdout.write(`User ready: ${user.name} (${user.timezone})\n`);
  } finally {
    await pool.end();
  }
} catch (error) {
  process.stderr.write(`Seed failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
