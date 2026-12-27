"use client";

import type { RunningStudySession } from "@skillforge/shared";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "../../../components/Button.tsx";
import { startTimer } from "../../sessions/actions.ts";
import styles from "../../syllabus/syllabus.module.css";

/** Start timer button on /topics/[id], asking in place if another timer is already running. */
export function TopicTimerButton({
  topicId,
  topicTitle,
  running,
}: {
  topicId: string;
  topicTitle: string;
  running: RunningStudySession | null;
}) {
  const [confirmSwitch, setConfirmSwitch] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (running?.topicId === topicId) {
    return (
      <Link href="/sessions" className={styles.timerRunning}>
        <span>Timer running for this topic</span>
        <span>Open Sessions →</span>
      </Link>
    );
  }

  function begin(stopCurrent: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await startTimer(topicId, stopCurrent);
      if (!result.ok) {
        if (result.error.status === 409 && !stopCurrent) {
          setConfirmSwitch(true);
          return;
        }
        setError(result.error.message);
        return;
      }
      setConfirmSwitch(false);
    });
  }

  return (
    <div className={styles.sectionBlock}>
      <div>
        <Button
          variant="primary"
          disabled={isPending}
          onClick={() => {
            if (running) {
              setConfirmSwitch(true);
              return;
            }
            begin(false);
          }}
        >
          {isPending ? "Starting…" : "Start timer"}
        </Button>
      </div>

      {running && confirmSwitch ? (
        <div role="status" className={styles.warning}>
          <p>
            Stop <strong>{running.topicTitle}</strong> and start <strong>{topicTitle}</strong>?
          </p>
          <div className={styles.rowActions}>
            <Button
              variant="primary"
              disabled={isPending}
              onClick={() => {
                begin(true);
              }}
            >
              Stop &amp; switch
            </Button>
            <Button
              onClick={() => {
                setConfirmSwitch(false);
              }}
            >
              Keep current timer
            </Button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
