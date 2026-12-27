import { CardListSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "../../components/Badge.tsx";
import { Button } from "../../components/Button.tsx";
import { ButtonLink } from "../../components/ButtonLink.tsx";
import { EmptyState } from "../../components/EmptyState.tsx";
import { PageHeader } from "../../components/PageHeader.tsx";
import { callApi } from "../../lib/api-client.ts";
import { CARD_TYPES, cardTypeMeta, formatDueLabel } from "../../lib/card-text.ts";
import { dataOrErrorPage } from "../../lib/page-data.ts";
import styles from "./cards.module.css";

export const metadata: Metadata = { title: "Cards" };

export default async function CardsPage({ searchParams }: PageProps<"/cards">) {
  const params = await searchParams;
  const type = typeof params.type === "string" ? params.type : undefined;
  const due = typeof params.due === "string" ? params.due : undefined;
  const includeArchived =
    typeof params.includeArchived === "string" ? params.includeArchived : undefined;
  const cursor = typeof params.cursor === "string" ? params.cursor : undefined;

  const result = await callApi(CardListSchema, "/cards", {
    query: { type, due, includeArchived, cursor },
  });
  const list = dataOrErrorPage(result);
  const now = new Date();
  const hasFilters = Boolean(type ?? due ?? includeArchived);

  const nextParams = new URLSearchParams();
  if (type) nextParams.set("type", type);
  if (due) nextParams.set("due", due);
  if (includeArchived) nextParams.set("includeArchived", includeArchived);
  if (list.nextCursor) nextParams.set("cursor", list.nextCursor);

  return (
    <div className={styles.stack}>
      <PageHeader
        title="Cards"
        action={
          <ButtonLink href="/cards/new" variant="primary">
            New card
          </ButtonLink>
        }
      />

      <form className={styles.filters} method="get" action="/cards">
        <label className={styles.filter}>
          Type
          <select name="type" defaultValue={type ?? ""}>
            <option value="">All types</option>
            {CARD_TYPES.map((entry) => (
              <option key={entry.value} value={entry.value}>
                {entry.label}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.filter}>
          Due
          <select name="due" defaultValue={due ?? ""}>
            <option value="">Any time</option>
            <option value="true">Due now</option>
            <option value="false">Scheduled later</option>
          </select>
        </label>

        <label className={styles.filter}>
          Status
          <select name="includeArchived" defaultValue={includeArchived ?? ""}>
            <option value="">Active only</option>
            <option value="true">Include archived</option>
          </select>
        </label>

        <Button type="submit">Filter</Button>
        {hasFilters ? (
          <Link href="/cards" className={styles.clearLink}>
            Clear
          </Link>
        ) : null}
      </form>

      {list.items.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No matching cards" : "No cards yet"}
          action={
            hasFilters ? (
              <ButtonLink href="/cards">Clear filters</ButtonLink>
            ) : (
              <ButtonLink href="/cards/new">Create your first card</ButtonLink>
            )
          }
        >
          {hasFilters
            ? "Try changing the filters above."
            : "Turn key concepts, patterns, and traps into flashcards to review later."}
        </EmptyState>
      ) : (
        <ul className={styles.list}>
          {list.items.map((card) => {
            const meta = cardTypeMeta(card.type);
            return (
              <li key={card.id} className={styles.row}>
                <div className={styles.rowMain}>
                  <Link href={`/cards/${card.id}`} className={styles.cardLink}>
                    {card.front}
                  </Link>
                  <div className={styles.rowMeta}>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    <span>
                      {card.sectionNumber} · {card.topicTitle}
                    </span>
                    {card.archivedAt ? <Badge tone="neutral">Archived</Badge> : null}
                  </div>
                </div>
                <span className={styles.dueMeta}>{formatDueLabel(card.state.dueAt, now)}</span>
              </li>
            );
          })}
        </ul>
      )}

      {list.nextCursor ? (
        <div className={styles.pager}>
          <ButtonLink href={`/cards?${nextParams.toString()}`}>Next page →</ButtonLink>
        </div>
      ) : null}
    </div>
  );
}
