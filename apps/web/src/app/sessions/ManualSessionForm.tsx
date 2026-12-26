"use client";

import type { StudyTopicOption } from "@skillforge/shared";
import { useState, useTransition } from "react";
import { Button } from "../../components/Button.tsx";
import { TextField } from "../../components/TextField.tsx";
import type { ApiFailure } from "../../lib/api-client.ts";
import { errorsByField } from "../../lib/problem-text.ts";
import { createManualSession } from "./actions.ts";
import styles from "./sessions.module.css";
import { TopicPicker } from "./TopicPicker.tsx";

export function ManualSessionForm({
  topics,
  today,
}: {
  topics: StudyTopicOption[];
  today: string;
}) {
  const [topicId, setTopicId] = useState("");
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState("");
  const [minutes, setMinutes] = useState("45");
  const [note, setNote] = useState("");
  const [failure, setFailure] = useState<ApiFailure | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const fieldErrors = errorsByField(failure?.details ?? []);

  return (
    <details className={styles.manual}>
      <summary className={styles.manualSummary}>+ Log past session manually</summary>
      <form
        noValidate
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          setFailure(null);
          setSavedMessage(null);
          startTransition(async () => {
            const err = await createManualSession({
              topicId,
              date,
              startTime: startTime.trim() || null,
              minutes: Number(minutes),
              note: note.trim() || null,
            });
            if (err) {
              setFailure(err);
              return;
            }
            setMinutes("45");
            setStartTime("");
            setNote("");
            setSavedMessage("Session added.");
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
            label="Start time (optional)"
            type="time"
            hint="Defaults to 12:00 local time."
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
          placeholder="Key takeaway or exercises finished"
          value={note}
          error={fieldErrors.note}
          onChange={(event) => {
            setNote(event.target.value);
          }}
        />

        {savedMessage ? (
          <p role="status" className={styles.notice}>
            {savedMessage}
          </p>
        ) : null}

        {failure?.details.length === 0 ? (
          <p role="alert" className={styles.error}>
            {failure.message}
          </p>
        ) : null}

        <div className={styles.buttons}>
          <Button type="submit" variant="primary" disabled={isPending}>
            {isPending ? "Saving…" : "Save session"}
          </Button>
        </div>
      </form>
    </details>
  );
}
