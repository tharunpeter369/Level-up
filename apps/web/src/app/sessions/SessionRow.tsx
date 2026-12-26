"use client";

import type { StudySessionItem, StudyTopicOption } from "@skillforge/shared";
import { useState, useTransition } from "react";
import { Button } from "../../components/Button.tsx";
import { ConfirmButton } from "../../components/ConfirmButton.tsx";
import { TextField } from "../../components/TextField.tsx";
import type { ApiFailure } from "../../lib/api-client.ts";
import { errorsByField, formatDay } from "../../lib/problem-text.ts";
import { formatDuration } from "../../lib/session-text.ts";
import { deleteManualSession, updateManualSession } from "./actions.ts";
import styles from "./sessions.module.css";
import { TopicPicker } from "./TopicPicker.tsx";

export function SessionRow({
  session,
  topics,
  today,
}: {
  session: StudySessionItem;
  topics: StudyTopicOption[];
  today: string;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [topicId, setTopicId] = useState(session.topicId);
  const [date, setDate] = useState(session.localDate);
  const [startTime, setStartTime] = useState(session.localStartTime);
  const [minutes, setMinutes] = useState(String(session.minutes));
  const [note, setNote] = useState(session.note ?? "");
  const [failure, setFailure] = useState<ApiFailure | null>(null);
  const [isPending, startTransition] = useTransition();

  const fieldErrors = errorsByField(failure?.details ?? []);

  if (!isEditing) {
    return (
      <li className={styles.item}>
        <div className={styles.main}>
          <div className={styles.topicLine}>
            <span className={styles.sectionTag}>{session.sectionNumber}</span>
            <span className={styles.topicTitle}>{session.topicTitle}</span>
          </div>
          {session.note ? <p className={styles.note}>{session.note}</p> : null}
        </div>
        <div className={styles.when}>
          <div className={styles.duration}>{formatDuration(session.minutes)}</div>
          <div>
            {formatDay(session.localDate)} · {session.localStartTime}
          </div>
        </div>
        <div className={styles.actions}>
          <Button
            onClick={() => {
              setTopicId(session.topicId);
              setDate(session.localDate);
              setStartTime(session.localStartTime);
              setMinutes(String(session.minutes));
              setNote(session.note ?? "");
              setFailure(null);
              setIsEditing(true);
            }}
          >
            Edit
          </Button>
          <ConfirmButton
            label="Delete"
            question="Delete this study session?"
            action={async () => (await deleteManualSession(session.id))?.message ?? null}
          />
        </div>
      </li>
    );
  }

  return (
    <li className={styles.editItem}>
      <form
        noValidate
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const err = await updateManualSession(session.id, {
              topicId,
              date,
              startTime,
              minutes: Number(minutes),
              note: note.trim() || null,
            });
            setFailure(err);
            if (!err) setIsEditing(false);
          });
        }}
      >
        <TopicPicker
          topics={topics}
          value={topicId}
          onChange={setTopicId}
          error={fieldErrors.topicId}
        />
        <div className={styles.formRow}>
          <TextField
            label="Date"
            type="date"
            max={today}
            value={date}
            error={fieldErrors.date}
            onChange={(event) => {
              setDate(event.target.value);
            }}
          />
          <TextField
            label="Start time"
            type="time"
            value={startTime}
            error={fieldErrors.startTime}
            onChange={(event) => {
              setStartTime(event.target.value);
            }}
          />
          <TextField
            label="Minutes (1–600)"
            type="number"
            min={1}
            max={600}
            value={minutes}
            error={fieldErrors.minutes}
            onChange={(event) => {
              setMinutes(event.target.value);
            }}
          />
        </div>
        <TextField
          label="Note (optional)"
          maxLength={500}
          value={note}
          error={fieldErrors.note}
          onChange={(event) => {
            setNote(event.target.value);
          }}
        />
        {failure?.details.length === 0 ? (
          <p role="alert" className={styles.error}>
            {failure.message}
          </p>
        ) : null}
        <div className={styles.buttons}>
          <Button type="submit" variant="primary" disabled={isPending}>
            {isPending ? "Saving…" : "Save changes"}
          </Button>
          <Button
            onClick={() => {
              setIsEditing(false);
            }}
          >
            Cancel
          </Button>
        </div>
      </form>
    </li>
  );
}
