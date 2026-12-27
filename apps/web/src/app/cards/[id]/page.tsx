import { CardItemSchema, StudySessionFormOptionsSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "../../../components/Badge.tsx";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { PageHeader } from "../../../components/PageHeader.tsx";
import { callApi } from "../../../lib/api-client.ts";
import { cardTypeMeta, formatDueLabel } from "../../../lib/card-text.ts";
import { dataOrErrorPage } from "../../../lib/page-data.ts";
import { TopicNotePreview } from "../../topics/[id]/TopicNotePreview.tsx";
import { archiveCard, updateCard } from "../actions.ts";
import { CardForm } from "../CardForm.tsx";
import styles from "../cards.module.css";

export const metadata: Metadata = { title: "Card" };

export default async function CardDetailPage({ params }: PageProps<"/cards/[id]">) {
  const { id } = await params;
  const [cardResult, optionsResult] = await Promise.all([
    callApi(CardItemSchema, `/cards/${encodeURIComponent(id)}`),
    callApi(StudySessionFormOptionsSchema, "/study-sessions/form-options"),
  ]);

  const card = dataOrErrorPage(cardResult);
  const options = dataOrErrorPage(optionsResult);
  const meta = cardTypeMeta(card.type);
  const canEdit = card.archivedAt === null && card.type !== "resolve";
  const updateAction = updateCard.bind(null, card.id);
  const archiveAction = archiveCard.bind(null, card.id);

  return (
    <div className={styles.stack}>
      <Link href="/cards" className={styles.back}>
        ← Cards
      </Link>

      <PageHeader title="Card detail" />

      <div className={styles.detailMeta}>
        <Badge tone={meta.tone}>{meta.label}</Badge>
        {card.archivedAt ? <Badge>Archived</Badge> : null}
        <Link href={`/topics/${card.topicId}`} className={styles.topicLink}>
          {card.sectionNumber} · {card.topicTitle}
        </Link>
        <span>{formatDueLabel(card.state.dueAt)}</span>
        <span>{String(card.state.reps)} reps</span>
      </div>

      <section className={styles.sectionBlock} aria-labelledby="front-heading">
        <h2 id="front-heading" className={styles.sectionHeading}>
          Front
        </h2>
        <div className={styles.previewBox}>
          <TopicNotePreview markdown={card.front} />
        </div>
      </section>

      <section className={styles.sectionBlock} aria-labelledby="back-heading">
        <h2 id="back-heading" className={styles.sectionHeading}>
          Back
        </h2>
        <div className={styles.previewBox}>
          <TopicNotePreview markdown={card.back} />
        </div>
      </section>

      {canEdit ? (
        <section className={styles.sectionBlock} aria-labelledby="edit-card-heading">
          <h2 id="edit-card-heading" className={styles.sectionHeading}>
            Edit card
          </h2>
          <CardForm
            topics={options.topics}
            initialValues={{
              topicId: card.topicId,
              type: card.type === "resolve" ? "concept" : card.type,
              front: card.front,
              back: card.back,
            }}
            submitLabel="Save changes"
            cancelHref="/cards"
            action={updateAction}
          />
        </section>
      ) : null}

      {card.archivedAt === null ? (
        <div className={styles.actions}>
          <ConfirmButton
            label="Archive card"
            question="Archive this card? Its review history will be kept."
            action={archiveAction}
          />
        </div>
      ) : null}
    </div>
  );
}
