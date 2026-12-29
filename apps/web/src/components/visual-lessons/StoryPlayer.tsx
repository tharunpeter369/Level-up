"use client";

import type { StorySceneId, StoryVisualLesson } from "@skillforge/shared";
import { type KeyboardEvent, useEffect, useState } from "react";
import { Button } from "../Button.tsx";
import { ConcurrencySceneArt } from "./ConcurrencyStory.tsx";
import { EventLoopSceneArt } from "./EventLoopStory.tsx";
import { MemorySceneArt } from "./MemoryStory.tsx";
import { StorySceneArt } from "./ProcessThreadStory.tsx";
import styles from "./StoryPlayer.module.css";

function StorySceneSwitch({ sceneId }: { sceneId: StorySceneId }) {
  switch (sceneId) {
    case "memory-stack-heap-intro":
    case "memory-virtual-map":
    case "memory-gc-sweep":
    case "memory-overflow-vs-leak":
    case "memory-real-app":
      return <MemorySceneArt sceneId={sceneId} />;
    case "concurrency-race-clash":
    case "concurrency-mutex-fix":
    case "concurrency-semaphore":
    case "concurrency-deadlock-freeze":
    case "concurrency-lock-order-fix":
      return <ConcurrencySceneArt sceneId={sceneId} />;
    case "io-blocking-wait":
    case "io-epoll-doorbell":
    case "io-node-event-loop":
    case "io-libuv-pool":
    case "io-cpu-block-trap":
      return <EventLoopSceneArt sceneId={sceneId} />;
    case "process-vs-thread-intro":
    case "process-vs-thread-workers":
    case "process-vs-thread-sharing":
    case "process-vs-thread-crash":
    case "process-vs-thread-race":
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
    const id = window.setInterval(() => {
      setElapsedMs((prev) => {
        const next = prev + TICK_MS;
        if (next >= totalMs) {
          setPlaying(false);
          return totalMs;
        }
        return next;
      });
    }, TICK_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [playing, totalMs]);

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
    if (elapsedMs >= totalMs) {
      setElapsedMs(0);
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
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      jumpToStep(stepIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      jumpToStep(stepIndex + 1);
    } else if (event.key === " ") {
      event.preventDefault();
      handleTogglePlay();
    }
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
