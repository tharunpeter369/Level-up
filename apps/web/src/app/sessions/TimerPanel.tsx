"use client";

import type { RunningStudySession, StudyTopicOption } from "@skillforge/shared";
import { useState, useSyncExternalStore, useTransition } from "react";
import { Button } from "../../components/Button.tsx";
import { TextField } from "../../components/TextField.tsx";
import { formatElapsed } from "../../lib/format-elapsed.ts";
import { formatDuration } from "../../lib/session-text.ts";
import { startTimer, stopTimer } from "./actions.ts";
import styles from "./sessions.module.css";
import { TopicPicker } from "./TopicPicker.tsx";

function subscribeToSeconds(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => {
    clearInterval(id);
  };
}

function useNowSeconds(): number | null {
  return useSyncExternalStore(
    subscribeToSeconds,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
}

export function TimerPanel({
  topics,
  running,
}: {
  topics: StudyTopicOption[];
  running: RunningStudySession | null;
}) {
  const [selectedTopicId, setSelectedTopicId] = useState("");
  const [note, setNote] = useState("");
  const [manualMinutes, setManualMinutes] = useState("");
  const [needsDurationFix, setNeedsDurationFix] = useState(false);
  const [pendingSwitchTopicId, setPendingSwitchTopicId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const now = useNowSeconds();

  const elapsedSec =
    running && now !== null ? Math.max(0, now - Date.parse(running.startedAt) / 1000) : null;
  const elapsedLabel = elapsedSec === null ? "--:--" : formatElapsed(elapsedSec);
  const pendingTopic = pendingSwitchTopicId
    ? topics.find((topic) => topic.id === pendingSwitchTopicId)
    : undefined;

  function begin(topicId: string, stopCurrent: boolean) {
    setError(null);
    setFeedback(null);
    if (!topicId) {
      setError("Choose a topic first.");
      return;
    }
    startTransition(async () => {
      const result = await startTimer(topicId, stopCurrent);
      if (!result.ok) {
        if (result.error.status === 409 && !stopCurrent) {
          setPendingSwitchTopicId(topicId);
          return;
        }
        setError(result.error.message);
        return;
      }
      setPendingSwitchTopicId(null);
      setNeedsDurationFix(false);
      setManualMinutes("");
      setNote("");
      if (result.previousOutcome === "saved") {
        setFeedback("Previous session saved. New timer started.");
      } else if (result.previousOutcome === "discarded") {
        setFeedback("Previous timer was under 1 minute and discarded. New timer started.");
      }
    });
  }

  function handleStop() {
    setError(null);
    setFeedback(null);
    startTransition(async () => {
      const parsedMinutes =
        needsDurationFix || manualMinutes.trim() !== "" ? Number(manualMinutes) : undefined;
      const result = await stopTimer({
        minutes: parsedMinutes,
        note: note.trim() || null,
      });
      if (!result.ok) {
        const needsFix = result.error.details.some((d) => d.field.endsWith("minutes"));
        if (needsFix) setNeedsDurationFix(true);
        setError(result.error.message);
        return;
      }
      setNeedsDurationFix(false);
      setManualMinutes("");
      setNote("");
      setPendingSwitchTopicId(null);
      setFeedback(
        result.outcome === "discarded"
          ? "Under 1 minute — discarded."
          : `Saved ${formatDuration(result.minutes ?? 1)}.`,
      );
    });
  }

  return (
    <section className={styles.panel} aria-labelledby="timer-heading">
      <h2 id="timer-heading" className={styles.panelHeading}>
        Live timer
      </h2>

      {running ? (
        <div className={styles.stopForm}>
          <div className={styles.runningHeader}>
            <div className={styles.runningMeta}>
              <span className={styles.runningBadge}>
                <span className={styles.dot} aria-hidden="true" />
                Running
              </span>
              <span className={styles.runningTopic}>
                {running.sectionNumber} · {running.topicTitle}
              </span>
            </div>
            <span role="timer" aria-label="Elapsed study time" className={styles.runningClock}>
              {elapsedLabel}
            </span>
          </div>

          <div className={styles.stopActions}>
            <TextField
              label="Note (optional)"
              placeholder="What did you cover?"
              maxLength={500}
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
              }}
            />
            {needsDurationFix ? (
              <TextField
                label="Actual minutes (1–600)"
                type="number"
                min={1}
                max={600}
                value={manualMinutes}
                onChange={(event) => {
                  setManualMinutes(event.target.value);
                }}
              />
            ) : null}
            <Button variant="primary" disabled={isPending} onClick={handleStop}>
              {isPending ? "Stopping…" : "Stop and save"}
            </Button>
          </div>
        </div>
      ) : null}

      <div className={styles.startRow}>
        <TopicPicker
          label={running ? "Switch to another topic" : "Choose a topic to study"}
          topics={topics}
          value={selectedTopicId}
          onChange={(id) => {
            setSelectedTopicId(id);
            setPendingSwitchTopicId(null);
            setError(null);
          }}
        />
        <Button
          variant={running ? "secondary" : "primary"}
          disabled={isPending}
          onClick={() => {
            if (running) {
              if (!selectedTopicId) {
                setError("Choose a topic first.");
                return;
              }
              setPendingSwitchTopicId(selectedTopicId);
              return;
            }
            begin(selectedTopicId, false);
          }}
        >
          {isPending ? "Starting…" : "Start timer"}
        </Button>
      </div>

      {running && pendingTopic ? (
        <div role="status" className={styles.warning}>
          <p>
            Stop <strong>{running.topicTitle}</strong> and start{" "}
            <strong>{pendingTopic.title}</strong>?
          </p>
          <div className={styles.buttons}>
            <Button
              variant="primary"
              disabled={isPending}
              onClick={() => {
                begin(pendingTopic.id, true);
              }}
            >
              Stop &amp; switch
            </Button>
            <Button
              onClick={() => {
                setPendingSwitchTopicId(null);
              }}
            >
              Keep current timer
            </Button>
          </div>
        </div>
      ) : null}

      {feedback ? (
        <p role="status" className={styles.notice}>
          {feedback}
        </p>
      ) : null}

      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
    </section>
  );
}
