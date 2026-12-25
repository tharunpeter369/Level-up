// Syllabus import against a real Postgres (spec IMP-8 to IMP-10).
import { readFileSync } from "node:fs";
import { parseSyllabus } from "@skillforge/syllabus";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDb, type Db } from "../../db/client.ts";
import { runMigrations } from "../../db/migrate.ts";
import { doneWhenItems, modules, sections, topics, userTopicProgress } from "../../db/schema.ts";
import { seedSingleUser } from "../../db/seed.ts";
import { SINGLE_USER_ID } from "../users/single-user.ts";
import { importSyllabus } from "./import-syllabus.ts";

const NOW = new Date("2026-12-28T10:00:00Z");

const md = (...topicLines: string[]) =>
  ["## Module 2: DSA", "### 2.2 Topics", ...topicLines, "", "**Done when:** Do A; and do B."].join(
    "\n",
  );

describe("importSyllabus (real Postgres via Testcontainers)", () => {
  let container: StartedPostgreSqlContainer | undefined;
  let db: Db;
  let closePool: (() => Promise<void>) | undefined;

  beforeAll(async () => {
    container = await new PostgreSqlContainer("pgvector/pgvector:pg18").start();
    await runMigrations(container.getConnectionUri());
    const created = createDb(container.getConnectionUri());
    db = created.db;
    closePool = () => created.pool.end();
    await seedSingleUser(db, { DEFAULT_USER_NAME: "Author", DEFAULT_USER_TIMEZONE: "UTC" });
  }, 120_000);

  afterAll(async () => {
    await closePool?.();
    await container?.stop();
  });

  // Every test starts with no syllabus and no progress.
  beforeEach(async () => {
    await db.execute(sql`truncate ${modules} cascade`);
  });

  const run = (markdown: string) => importSyllabus(db, parseSyllabus(markdown), NOW);
  const topicBySlug = async (slug: string) =>
    (await db.select().from(topics).where(eq(topics.slug, slug)))[0];

  it("creates everything the first time, and changes nothing the second time", async () => {
    const text = md("- [Core] Two pointers", "- [Adv] Interval DP");

    expect((await run(text)).topics).toEqual({ total: 2, created: 2, updated: 0, archived: 0 });
    expect((await run(text)).topics).toEqual({ total: 2, created: 0, updated: 0, archived: 0 });
    expect(await db.select().from(doneWhenItems)).toHaveLength(2);
  });

  it("keeps the same topic and its progress when a title with a {#id} is renamed", async () => {
    await run(md("- [Core] Tries {#tries}"));
    const before = await topicBySlug("tries");
    await db
      .insert(userTopicProgress)
      .values({ userId: SINGLE_USER_ID, topicId: before?.id ?? "", status: "done" });

    const summary = await run(md("- [Adv] Tries and prefix trees {#tries}"));

    expect(summary.topics).toEqual({ total: 1, created: 0, updated: 1, archived: 0 });
    expect(await topicBySlug("tries")).toMatchObject({
      id: before?.id,
      title: "Tries and prefix trees",
      tier: "adv",
    });
    expect(await db.select().from(userTopicProgress)).toMatchObject([
      { topicId: before?.id, status: "done" },
    ]);
  });

  it("archives a topic that left the file, and restores it when it comes back", async () => {
    await run(md("- [Core] Tries", "- [Core] Heaps"));
    const before = await topicBySlug("tries");

    expect((await run(md("- [Core] Heaps"))).topics.archived).toBe(1);
    expect((await topicBySlug("tries"))?.archivedAt).toEqual(NOW);
    // Already archived: not counted again.
    expect((await run(md("- [Core] Heaps"))).topics.archived).toBe(0);

    await run(md("- [Core] Tries", "- [Core] Heaps"));
    expect(await topicBySlug("tries")).toMatchObject({ id: before?.id, archivedAt: null });
  });

  it("changes nothing at all if the import fails halfway (IMP-9)", async () => {
    await run(md("- [Core] Tries"));
    const broken = parseSyllabus(md("- [Core] Renamed section topic", "- [Core] Heaps"));
    // The parser rejects duplicates, so force one here: the database refuses the second row.
    const section = broken.modules[0]?.sections[0];
    section?.topics.push(...section.topics.slice(0, 1));

    await expect(importSyllabus(db, broken, NOW)).rejects.toThrow();

    const all = await db.select().from(topics);
    expect(all.map((t) => [t.slug, t.archivedAt])).toEqual([["tries", null]]);
  });

  it("refuses a file without topics instead of archiving everything", async () => {
    await run(md("- [Core] Tries"));
    await expect(run("# Wrong file")).rejects.toThrow(/no topics/);
    expect((await topicBySlug("tries"))?.archivedAt).toBeNull();
  });

  it("imports the real syllabus, with the 20 problem patterns in section 2.2", async () => {
    const file = new URL("../../../../../docs/top-1-percent-swe-syllabus.md", import.meta.url);
    const summary = await run(readFileSync(file, "utf8"));

    expect(summary.modules).toBe(9);
    const patterns = await db
      .select({ title: topics.title })
      .from(topics)
      .innerJoin(sections, eq(topics.sectionId, sections.id))
      .where(eq(sections.number, "2.2"))
      .orderBy(topics.sortOrder);
    expect(patterns).toHaveLength(20);
    expect(patterns[0]?.title).toBe("Arrays and hashing");
  });
});
