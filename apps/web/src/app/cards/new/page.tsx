import { StudySessionFormOptionsSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "../../../components/PageHeader.tsx";
import { callApi } from "../../../lib/api-client.ts";
import { dataOrErrorPage } from "../../../lib/page-data.ts";
import { createCard } from "../actions.ts";
import { CardForm } from "../CardForm.tsx";
import styles from "../cards.module.css";

export const metadata: Metadata = { title: "New card" };

export default async function NewCardPage({ searchParams }: PageProps<"/cards/new">) {
  const params = await searchParams;
  const initialTopicId = typeof params.topicId === "string" ? params.topicId : undefined;
  const options = dataOrErrorPage(
    await callApi(StudySessionFormOptionsSchema, "/study-sessions/form-options"),
  );

  return (
    <div className={styles.stack}>
      <Link href="/cards" className={styles.back}>
        ← Cards
      </Link>
      <PageHeader title="New card" />
      <CardForm
        topics={options.topics}
        initialValues={initialTopicId ? { topicId: initialTopicId } : undefined}
        submitLabel="Save card"
        cancelHref="/cards"
        action={createCard}
      />
    </div>
  );
}
