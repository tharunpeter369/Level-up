"use client"; // ticks every second in the browser

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { formatElapsed } from "../lib/format-elapsed.ts";
import styles from "./TimerIndicator.module.css";

export interface RunningSession {
  topicTitle: string;
  /** ISO timestamp. The start time is stored, not a counter, so a reload loses nothing. */
  startedAt: string;
}

function subscribeToSeconds(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => {
    clearInterval(id);
  };
}

/** The current time in whole seconds, or null on the server (which can't know the browser's). */
function useNowInSeconds(): number | null {
  return useSyncExternalStore(
    subscribeToSeconds,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
}

/** Always visible, so a forgotten timer gets noticed (spec STUDY-2). Clicking opens /sessions. */
export function TimerIndicator({
  session,
  idleText = "No timer running",
}: {
  session: RunningSession | null;
  /** Shown without a session. Say so when we don't know yet, or couldn't find out. */
  idleText?: string;
}) {
  if (!session) return <p className={styles.idle}>{idleText}</p>;
  return <RunningTimer session={session} />;
}

function RunningTimer({ session }: { session: RunningSession }) {
  const now = useNowInSeconds();
  const elapsed =
    now === null ? "--:--" : formatElapsed(now - Date.parse(session.startedAt) / 1000);
  return (
    <Link href="/sessions" className={styles.running}>
      <div className={styles.meta}>
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.state}>Running</span>
      </div>
      <span className={styles.topic}>{session.topicTitle}</span>
      <span role="timer" aria-label="Time studied" className={styles.time}>
        {elapsed}
      </span>
    </Link>
  );
}
