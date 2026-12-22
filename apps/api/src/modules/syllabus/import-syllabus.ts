// Saves the parsed syllabus to the database (spec IMP-8 to IMP-10). Safe to run again after
// editing the Markdown: rows are matched by their stable id, changed rows are updated, and rows
// that left the file are archived, never deleted, so progress, notes and problems stay linked.
import type { ParsedSyllabus } from "@skillforge/syllabus";
import { eq } from "drizzle-orm";
import type { Db } from "../../db/client.ts";
import { doneWhenItems, modules, sections, topics } from "../../db/schema.ts";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export interface ImportSummary {
  modules: number;
  sections: number;
  topics: { total: number; created: number; updated: number; archived: number };
  doneWhenItems: number;
}

/** True if any of `wanted`'s fields differ from the stored row. */
function hasChanged<T extends object>(stored: T, wanted: Partial<T>): boolean {
  return (Object.keys(wanted) as (keyof T)[]).some((key) => stored[key] !== wanted[key]);
}

async function saveModule(
  tx: Tx,
  stored: (typeof modules.$inferSelect)[],
  number: number,
  fields: { title: string; sortOrder: number },
): Promise<string> {
  const wanted = { ...fields, archivedAt: null };
  const row = stored.find((m) => m.number === number);
  if (row) {
    if (hasChanged(row, wanted)) await tx.update(modules).set(wanted).where(eq(modules.id, row.id));
    return row.id;
  }
  const [created] = await tx
    .insert(modules)
    .values({ number, ...fields })
    .returning();
  if (!created) throw new Error(`Module ${String(number)} was not saved`);
  return created.id;
}

async function saveSection(
  tx: Tx,
  stored: (typeof sections.$inferSelect)[],
  number: string,
  fields: { moduleId: string; title: string; sortOrder: number },
): Promise<string> {
  const wanted = { ...fields, archivedAt: null };
  const row = stored.find((s) => s.number === number);
  if (row) {
    if (hasChanged(row, wanted)) {
      await tx.update(sections).set(wanted).where(eq(sections.id, row.id));
    }
    return row.id;
  }
  const [created] = await tx
    .insert(sections)
    .values({ number, ...fields })
    .returning();
  if (!created) throw new Error(`Section ${number} was not saved`);
  return created.id;
}

export async function importSyllabus(
  db: Db,
  syllabus: ParsedSyllabus,
  now: Date,
): Promise<ImportSummary> {
  // An empty result means a wrong file or a format change. Importing it would archive everything.
  if (!syllabus.modules.some((m) => m.sections.length > 0)) {
    throw new Error("The syllabus has no topics, so nothing was imported. Is it the right file?");
  }

  // One transaction: if anything below throws, Postgres undoes all of it (IMP-9).
  return db.transaction(async (tx) => {
    const stored = {
      modules: await tx.select().from(modules),
      sections: await tx.select().from(sections),
      topics: await tx.select().from(topics),
      items: await tx.select().from(doneWhenItems),
    };
    // Ids of every row that is in the file; whatever is left over gets archived at the end.
    const seen = new Set<string>();
    const summary: ImportSummary = {
      modules: syllabus.modules.length,
      sections: 0,
      topics: { total: 0, created: 0, updated: 0, archived: 0 },
      doneWhenItems: 0,
    };

    for (const [moduleIndex, parsedModule] of syllabus.modules.entries()) {
      const moduleId = await saveModule(tx, stored.modules, parsedModule.number, {
        title: parsedModule.title,
        sortOrder: moduleIndex,
      });
      seen.add(moduleId);

      // Topic order counts through the whole module, so topics sort correctly across sections.
      let topicOrder = 0;

      for (const [sectionIndex, parsedSection] of parsedModule.sections.entries()) {
        const sectionId = await saveSection(tx, stored.sections, parsedSection.number, {
          moduleId,
          title: parsedSection.title,
          sortOrder: sectionIndex,
        });
        seen.add(sectionId);
        summary.sections++;

        for (const { slug, title, tier } of parsedSection.topics) {
          const fields = { sectionId, title, tier, sortOrder: topicOrder++ };
          const row = stored.topics.find((t) => t.moduleId === moduleId && t.slug === slug);
          if (!row) {
            await tx.insert(topics).values({ moduleId, slug, ...fields });
            summary.topics.created++;
          } else {
            seen.add(row.id);
            const wanted = { ...fields, archivedAt: null };
            if (hasChanged(row, wanted)) {
              await tx.update(topics).set(wanted).where(eq(topics.id, row.id));
              summary.topics.updated++;
            }
          }
          summary.topics.total++;
        }
      }

      for (const [itemIndex, { slug, text }] of parsedModule.doneWhen.entries()) {
        const fields = { text, sortOrder: itemIndex };
        const row = stored.items.find((i) => i.moduleId === moduleId && i.slug === slug);
        if (!row) {
          await tx.insert(doneWhenItems).values({ moduleId, slug, ...fields });
        } else {
          seen.add(row.id);
          const wanted = { ...fields, archivedAt: null };
          if (hasChanged(row, wanted)) {
            await tx.update(doneWhenItems).set(wanted).where(eq(doneWhenItems.id, row.id));
          }
        }
        summary.doneWhenItems++;
      }
    }

    const isGone = (row: { id: string; archivedAt: Date | null }) =>
      !seen.has(row.id) && row.archivedAt === null;
    for (const row of stored.topics.filter(isGone)) {
      await tx.update(topics).set({ archivedAt: now }).where(eq(topics.id, row.id));
      summary.topics.archived++;
    }
    for (const row of stored.items.filter(isGone)) {
      await tx.update(doneWhenItems).set({ archivedAt: now }).where(eq(doneWhenItems.id, row.id));
    }
    for (const row of stored.sections.filter(isGone)) {
      await tx.update(sections).set({ archivedAt: now }).where(eq(sections.id, row.id));
    }
    for (const row of stored.modules.filter(isGone)) {
      await tx.update(modules).set({ archivedAt: now }).where(eq(modules.id, row.id));
    }

    return summary;
  });
}

/** IMP-10: one line that says what the import did. */
export function formatSummary({ modules, sections, topics, doneWhenItems }: ImportSummary): string {
  return [
    `modules ${String(modules)}`,
    `sections ${String(sections)}`,
    `topics ${String(topics.total)} (+${String(topics.created)} created, ~${String(topics.updated)} updated, -${String(topics.archived)} archived)`,
    `done-when items ${String(doneWhenItems)}`,
  ].join(" · ");
}
