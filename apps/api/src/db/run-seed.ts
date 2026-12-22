// CLI entry point for `pnpm db:seed` (spec SU-1, IMP-10). Run after `pnpm db:migrate`, and again
// whenever the syllabus Markdown changes.
import { readFile } from "node:fs/promises";
import { parseSyllabus } from "@skillforge/syllabus";
import { loadConfig } from "../config.ts";
import { formatSummary, importSyllabus } from "../modules/syllabus/import-syllabus.ts";
import { createDb } from "./client.ts";
import { loadSeedConfig, seedSingleUser } from "./seed.ts";

const SYLLABUS_FILE = new URL("../../../../docs/top-1-percent-swe-syllabus.md", import.meta.url);

try {
  const { DATABASE_URL } = loadConfig();
  const seedConfig = loadSeedConfig();
  const syllabus = parseSyllabus(await readFile(SYLLABUS_FILE, "utf8"));
  const { db, pool } = createDb(DATABASE_URL);
  try {
    const user = await seedSingleUser(db, seedConfig);
    process.stdout.write(`User ready: ${user.name} (${user.timezone})\n`);
    const summary = await importSyllabus(db, syllabus, new Date());
    process.stdout.write(`Syllabus imported: ${formatSummary(summary)}\n`);
  } finally {
    await pool.end();
  }
} catch (error) {
  process.stderr.write(`Seed failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
