import { ModuleDetailSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "../../../components/EmptyState.tsx";
import { PageHeader } from "../../../components/PageHeader.tsx";
import { callApi } from "../../../lib/api-client.ts";
import { dataOrErrorPage } from "../../../lib/page-data.ts";
import styles from "../../syllabus/syllabus.module.css";
import { DoneWhenChecklist } from "./DoneWhenChecklist.tsx";

export const metadata: Metadata = { title: "Module" };

export default async function ModulePage({ params }: PageProps<"/modules/[id]">) {
  const { id } = await params;
  const mod = dataOrErrorPage(
    await callApi(ModuleDetailSchema, `/modules/${encodeURIComponent(id)}`),
  );

  return (
    <div className={styles.stack}>
      <Link href="/syllabus" className={styles.back}>
        ← Syllabus
      </Link>
      <PageHeader title={`Module ${String(mod.number)}: ${mod.title}`} />
      <p className={styles.muted}>
        Core {String(mod.core.done)}/{String(mod.core.total)} done · All {String(mod.all.done)}/
        {String(mod.all.total)} done
      </p>

      <section className={styles.sectionBlock} aria-labelledby="done-when-heading">
        <h2 id="done-when-heading" className={styles.cardHeading}>
          Done when
        </h2>
        {mod.doneWhenItems.length === 0 ? (
          <EmptyState title="No checklist items">
            This module doesn&apos;t define any &ldquo;Done when&rdquo; items yet.
          </EmptyState>
        ) : (
          <DoneWhenChecklist moduleId={mod.id} initialItems={mod.doneWhenItems} />
        )}
      </section>
    </div>
  );
}
