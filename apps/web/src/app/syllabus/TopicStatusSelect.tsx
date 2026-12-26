"use client";

import type { TopicStatus } from "@skillforge/shared";
import { useState, useTransition } from "react";
import { TOPIC_STATUSES } from "../../lib/syllabus-text.ts";
import { setTopicStatus } from "./actions.ts";
import styles from "./syllabus.module.css";

/** Compact status dropdown that updates immediately and reverts if saving fails (SYL-5). */
export function TopicStatusSelect({
  topicId,
  topicTitle,
  initialStatus,
}: {
  topicId: string;
  topicTitle: string;
  initialStatus: TopicStatus;
}) {
  const [status, setStatus] = useState<TopicStatus>(initialStatus);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className={styles.statusControl}>
      <select
        aria-label={`Status for ${topicTitle}`}
        className={styles.statusSelect}
        data-status={status}
        value={status}
        disabled={isPending}
        onChange={(event) => {
          const next = event.target.value as TopicStatus;
          const previous = status;
          setStatus(next);
          setError(null);
          startTransition(async () => {
            const result = await setTopicStatus(topicId, next);
            if (!result.ok) {
              setStatus(previous);
              setError(result.error.message);
            }
          });
        }}
      >
        {TOPIC_STATUSES.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <span role="alert" className={styles.error}>
          {error}
        </span>
      ) : null}
    </div>
  );
}
