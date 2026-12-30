"use client";

import type { StorySceneId, StoryVisualLesson } from "@skillforge/shared";
import { type KeyboardEvent, useEffect, useState } from "react";
import { Button } from "../Button.tsx";
import { DnsSceneArt } from "./DnsStory.tsx";
import { TcpSceneArt } from "./TcpStory.tsx";
import { TlsSceneArt } from "./TlsStory.tsx";
import { HttpSceneArt } from "./HttpStory.tsx";
import { RealtimeSceneArt } from "./RealtimeStory.tsx";
import { CorsSceneArt } from "./CorsStory.tsx";
import { UrlSceneArt } from "./UrlStory.tsx";
import { ProxySceneArt } from "./ProxyStory.tsx";
import { SqlSceneArt } from "./SqlStory.tsx";
import { IndexSceneArt } from "./IndexStory.tsx";
import { TransactionSceneArt } from "./TransactionStory.tsx";
import { NormalizationSceneArt } from "./NormalizationStory.tsx";
import { RowLockSceneArt } from "./RowLockStory.tsx";
import { MigrationSceneArt } from "./MigrationStory.tsx";
import { StorageSceneArt } from "./StorageStory.tsx";
import { PlannerSceneArt } from "./PlannerStory.tsx";
import { CapSceneArt } from "./CapStory.tsx";
import { ReplicationSceneArt } from "./ReplicationStory.tsx";
import { RetrySceneArt } from "./RetryStory.tsx";
import { RaftSceneArt } from "./RaftStory.tsx";
import { LatencySceneArt } from "./LatencyStory.tsx";
import { CpuCacheSceneArt } from "./CpuCacheStory.tsx";
import { ConcurrencySceneArt } from "./ConcurrencyStory.tsx";
import { EventLoopSceneArt } from "./EventLoopStory.tsx";
import { FileSystemSceneArt } from "./FileSystemStory.tsx";
import { MemorySceneArt } from "./MemoryStory.tsx";
import { advanceStory, storyKeyAction } from "./player-state.ts";
import { StorySceneArt } from "./ProcessThreadStory.tsx";
import styles from "./StoryPlayer.module.css";

function StorySceneSwitch({ sceneId }: { sceneId: StorySceneId }) {
  switch (sceneId) {
    case "memory-stack-heap-intro":
    case "memory-function-returns":
    case "memory-gc-sweep":
    case "memory-virtual-map":
    case "memory-paging":
    case "memory-overflow-vs-leak":
    case "memory-real-app":
      return <MemorySceneArt sceneId={sceneId} />;
    case "concurrency-race-clash":
    case "concurrency-mutex-fix":
    case "concurrency-semaphore":
    case "concurrency-deadlock-freeze":
    case "concurrency-lock-order-fix":
    case "concurrency-two-servers":
      return <ConcurrencySceneArt sceneId={sceneId} />;
    case "io-blocking-wait":
    case "io-epoll-doorbell":
    case "io-node-event-loop":
    case "io-start-together":
    case "io-libuv-pool":
    case "io-cpu-block-trap":
      return <EventLoopSceneArt sceneId={sceneId} />;
    case "files-system-call":
    case "files-page-cache":
    case "files-write-later":
    case "files-power-cut":
    case "files-many-small-writes":
      return <FileSystemSceneArt sceneId={sceneId} />;
    case "dns-name-to-address":
    case "dns-nearby-copies":
    case "dns-walk":
    case "dns-ttl":
    case "dns-move-server":
      return <DnsSceneArt sceneId={sceneId} />;
    case "tcp-packets":
    case "tcp-handshake":
    case "tcp-resend":
    case "tcp-vs-udp":
    case "tcp-reuse-connection":
      return <TcpSceneArt sceneId={sceneId} />;
    case "tls-open-wifi":
    case "tls-id-check":
    case "tls-shared-key":
    case "tls-handshake":
    case "tls-cert-fails":
      return <TlsSceneArt sceneId={sceneId} />;
    case "http-request-reply":
    case "http-status-families":
    case "http-browser-cache":
    case "http-shared-cache-leak":
    case "http-versions":
      return <HttpSceneArt sceneId={sceneId} />;
    case "live-problem":
    case "live-long-polling":
    case "live-sse":
    case "live-websocket":
    case "live-two-servers":
      return <RealtimeSceneArt sceneId={sceneId} />;
    case "cors-same-origin":
    case "cors-evil-page":
    case "cors-blocked-reply":
    case "cors-preflight":
    case "cors-cookie-flags":
      return <CorsSceneArt sceneId={sceneId} />;
    case "url-parts":
    case "url-find-and-connect":
    case "url-request":
    case "url-render":
    case "url-timeline":
    case "url-second-visit":
      return <UrlSceneArt sceneId={sceneId} />;
    case "proxy-two-sides":
    case "proxy-front-desk":
    case "proxy-distance":
    case "proxy-first-visitor":
    case "proxy-slow-start":
      return <ProxySceneArt sceneId={sceneId} />;
    case "sql-join":
    case "sql-left-join":
    case "sql-group-by":
    case "sql-window":
    case "sql-cte-steps":
    case "sql-null-trap":
      return <SqlSceneArt sceneId={sceneId} />;
    case "index-full-scan":
    case "index-tree-walk":
    case "index-composite-order":
    case "index-covering":
    case "index-not-used":
      return <IndexSceneArt sceneId={sceneId} />;
    case "txn-all-or-nothing":
    case "txn-dirty-read":
    case "txn-snapshot":
    case "txn-lost-update":
    case "txn-write-skew":
      return <TransactionSceneArt sceneId={sceneId} />;
    case "norm-copies":
    case "norm-split":
    case "norm-join-cost":
    case "norm-denormalize":
    case "norm-snapshot":
      return <NormalizationSceneArt sceneId={sceneId} />;
    case "lock-last-ticket":
    case "lock-for-update":
    case "lock-version":
    case "lock-deadlock":
    case "lock-skip-locked":
      return <RowLockSceneArt sceneId={sceneId} />;
    case "migrate-two-versions":
    case "migrate-expand":
    case "migrate-backfill":
    case "migrate-lock-queue":
    case "migrate-contract":
      return <MigrationSceneArt sceneId={sceneId} />;
    case "storage-btree-write":
    case "storage-lsm-write":
    case "storage-wal-crash":
    case "storage-mvcc-versions":
    case "storage-vacuum":
      return <StorageSceneArt sceneId={sceneId} />;
    case "plan-choices":
    case "plan-read-tree":
    case "plan-bad-estimate":
    case "plan-join-ways":
    case "plan-sort-spill":
      return <PlannerSceneArt sceneId={sceneId} />;
    case "cap-split":
    case "cap-refuse":
    case "cap-answer":
    case "cap-normal-day":
    case "cap-read-your-writes":
      return <CapSceneArt sceneId={sceneId} />;
    case "replica-copies":
    case "replica-lag":
    case "replica-failover":
    case "replica-shards":
    case "replica-hot-shard":
    case "replica-ring":
      return <ReplicationSceneArt sceneId={sceneId} />;
    case "retry-lost-reply":
    case "retry-key":
    case "retry-in-progress":
    case "retry-storm":
    case "retry-queue":
      return <RetrySceneArt sceneId={sceneId} />;
    case "raft-clocks":
    case "raft-election":
    case "raft-majority":
    case "raft-split":
    case "raft-fencing":
      return <RaftSceneArt sceneId={sceneId} />;
    case "latency-ladder":
    case "latency-round-trips":
    case "latency-parallel":
    case "latency-distance":
    case "latency-p99":
      return <LatencySceneArt sceneId={sceneId} />;
    case "cache-levels":
    case "cache-line-tray":
    case "cache-array-vs-list":
    case "cache-row-vs-column":
    case "cache-false-sharing":
      return <CpuCacheSceneArt sceneId={sceneId} />;
    case "process-vs-thread-intro":
    case "process-vs-thread-workers":
    case "process-vs-thread-sharing":
    case "process-vs-thread-crash":
    case "process-vs-thread-scheduler":
    case "process-vs-thread-switch":
    case "process-vs-thread-chrome":
    case "process-vs-thread-usecases":
      return <StorySceneArt sceneId={sceneId} />;
  }
}

const TICK_MS = 100;

function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Short video-style animated explainer player (e.g. 30 seconds across 6 focused scenes).
 * Supports smooth Play/Pause timeline, clickable chapters, keyboard arrows, and EN/ML captions.
 */
export function StoryPlayer({
  lesson,
  lang = "en",
}: {
  lesson: StoryVisualLesson;
  lang?: "en" | "ml";
}) {
  const steps = lesson.steps;
  const totalMs = steps.reduce<number>((sum, step) => sum + step.durationMs, 0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [predictions, setPredictions] = useState<Record<number, number>>({});

  // Compute active scene index and local progress within that scene.
  let acc = 0;
  let stepIndex = 0;
  let stepStartMs = 0;
  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i];
    if (!step) continue;
    if (elapsedMs < acc + step.durationMs || i === steps.length - 1) {
      stepIndex = i;
      stepStartMs = acc;
      break;
    }
    acc += step.durationMs;
  }

  const activeStep = steps[stepIndex];
  const caption =
    lang === "ml" && activeStep?.mlCaption ? activeStep.mlCaption : (activeStep?.caption ?? "");
  const predict = activeStep?.predict;
  const chosenPrediction = predictions[stepIndex];
  const predictedOption =
    chosenPrediction === undefined ? undefined : predict?.options[chosenPrediction];

  useEffect(() => {
    if (!playing) return;
    const durations = steps.map((step) => step.durationMs);
    const holdSteps = new Set(
      steps.flatMap((step, i) => (step.predict && predictions[i] === undefined ? [i] : [])),
    );
    const id = window.setInterval(() => {
      setElapsedMs((prev) => {
        const next = advanceStory(prev, TICK_MS, durations, holdSteps);
        if (!next.playing) setPlaying(false);
        return next.elapsedMs;
      });
    }, TICK_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [playing, steps, predictions]);

  function jumpToStep(targetIndex: number) {
    const clamped = Math.max(0, Math.min(steps.length - 1, targetIndex));
    let start = 0;
    for (let i = 0; i < clamped; i += 1) {
      start += steps[i]?.durationMs ?? 0;
    }
    setPlaying(false);
    setElapsedMs(start);
  }

  function handleTogglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    const stepEndMs = stepStartMs + (activeStep?.durationMs ?? 0);
    if (elapsedMs >= totalMs) {
      setElapsedMs(0);
    } else if (elapsedMs === stepEndMs - 1) {
      // Paused on a question: pressing Play again skips it.
      setElapsedMs(stepEndMs);
    }
    setPlaying(true);
  }

  function handleReset() {
    setPlaying(false);
    setElapsedMs(0);
    setPredictions({});
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    const target = event.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    ) {
      return;
    }
    const onButton = target instanceof Element && target.closest("button") !== null;
    const action = storyKeyAction(event.key, onButton);
    if (action === null) return;
    event.preventDefault();
    if (action === "back") jumpToStep(stepIndex - 1);
    else if (action === "forward") jumpToStep(stepIndex + 1);
    else handleTogglePlay();
  }

  return (
    <section
      className={styles.player}
      aria-label={`Animated explainer: ${lesson.title}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.header}>
        <div className={styles.headerText}>
          <div className={styles.eyebrowRow}>
            <span className={styles.kindBadge}>
              {String(lesson.durationSeconds)}s animated explainer
            </span>
            <span className={styles.timeReadout}>
              {formatClock(elapsedMs)} / {formatClock(totalMs)}
            </span>
          </div>
          <h4 className={styles.title}>{lesson.title}</h4>
          <p className={styles.goal}>{lesson.goal}</p>
        </div>
      </div>

      {/* Clickable 30-second progress timeline + scene chapter pills */}
      <div className={styles.timeline}>
        <div
          className={styles.progressSegments}
          style={{ gridTemplateColumns: steps.map((s) => `${String(s.durationMs)}fr`).join(" ") }}
        >
          {steps.map((step, idx) => {
            const pct =
              idx < stepIndex
                ? 100
                : idx > stepIndex
                  ? 0
                  : Math.min(100, ((elapsedMs - stepStartMs) / Math.max(1, step.durationMs)) * 100);
            return (
              <button
                key={`${step.sceneId}-${String(idx)}`}
                type="button"
                className={styles.segmentTrack}
                aria-label={`Jump to scene ${String(idx + 1)}: ${step.label}`}
                onClick={() => {
                  jumpToStep(idx);
                }}
              >
                <span className={styles.segmentFill} style={{ width: `${String(pct)}%` }} />
              </button>
            );
          })}
        </div>

        <div className={styles.chapterRow} role="group" aria-label="Animation chapters">
          {steps.map((step, idx) => (
            <button
              key={`chap-${step.sceneId}-${String(idx)}`}
              type="button"
              className={styles.chapterBtn}
              aria-pressed={idx === stepIndex}
              onClick={() => {
                jumpToStep(idx);
              }}
            >
              <span>{step.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.stage}>
        {activeStep ? (
          <svg
            key={activeStep.sceneId}
            className={styles.svg}
            viewBox="0 0 720 260"
            role="img"
            aria-label={`${lesson.title} — ${activeStep.label}: ${caption}`}
          >
            <StorySceneSwitch sceneId={activeStep.sceneId} />
          </svg>
        ) : null}
      </div>

      <div className={styles.captionBox} aria-live="polite" lang={lang === "ml" ? "ml" : undefined}>
        {activeStep?.badge ? <span className={styles.captionBadge}>{activeStep.badge}</span> : null}
        <p className={styles.caption}>{caption}</p>
      </div>

      {predict ? (
        <div className={styles.predictBox}>
          <p className={styles.predictPrompt}>
            <strong>Predict first:</strong> {predict.prompt}
          </p>
          <div className={styles.predictOptions}>
            {predict.options.map((opt, optIndex) => {
              const isSelected = chosenPrediction === optIndex;
              const tone = isSelected ? (opt.isCorrect ? "ok" : "warn") : undefined;
              return (
                <button
                  key={opt.label}
                  type="button"
                  className={styles.predictBtn}
                  aria-pressed={isSelected}
                  data-tone={tone}
                  onClick={() => {
                    setPlaying(false);
                    setPredictions((prev) => ({ ...prev, [stepIndex]: optIndex }));
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {predictedOption ? (
            <p
              className={styles.predictFeedback}
              data-tone={predictedOption.isCorrect ? "ok" : "warn"}
              aria-live="polite"
            >
              <strong>{predictedOption.isCorrect ? "Spot on! " : "Good guess — "}</strong>
              {predictedOption.feedback}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className={styles.controlsRow}>
        <div className={styles.controls}>
          <Button
            onClick={() => {
              jumpToStep(stepIndex - 1);
            }}
            disabled={stepIndex === 0}
          >
            Back
          </Button>
          <Button onClick={handleTogglePlay}>
            {playing
              ? "Pause"
              : elapsedMs >= totalMs
                ? `Replay ${String(lesson.durationSeconds)}s`
                : `Play ${String(lesson.durationSeconds)}s`}
          </Button>
          <Button
            onClick={() => {
              jumpToStep(stepIndex + 1);
            }}
            disabled={stepIndex >= steps.length - 1}
          >
            Next
          </Button>
          <Button onClick={handleReset} disabled={elapsedMs === 0 && !playing}>
            Reset
          </Button>
        </div>
        <span className={styles.kbdHint}>
          Keys: <kbd>Space</kbd> Play · <kbd>←</kbd> <kbd>→</kbd>
        </span>
      </div>
    </section>
  );
}
