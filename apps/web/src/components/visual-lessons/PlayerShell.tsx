"use client";

import type { LessonMetric } from "@skillforge/shared";
import { type KeyboardEvent, type ReactNode, useEffect, useState } from "react";
import { Button } from "../Button.tsx";
import { clampStep, nextStep, nextStepForAutoplay, prevStep } from "./player-state.ts";
import styles from "./visual-lessons.module.css";

interface StepMeta {
  caption: string;
  badge?: string;
  metrics?: LessonMetric[];
}

interface PlayerShellProps {
  title: string;
  goal: string;
  steps: readonly StepMeta[];
  children: (stepIndex: number) => ReactNode;
}

const AUTOPLAY_INTERVAL_MS = 2200;

/**
 * Shared frame for ArrayStepPlayer, FlowStepPlayer, and ComparePlayer.
 * Handles Back / Next / Play / Reset buttons, live captions, and ArrowLeft/ArrowRight keyboard use.
 */
export function PlayerShell({ title, goal, steps, children }: PlayerShellProps) {
  const stepCount = steps.length;
  const [rawIndex, setRawIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const stepIndex = clampStep(rawIndex, stepCount);
  const activeStep = steps[stepIndex];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setRawIndex((current) => {
        const next = nextStepForAutoplay(current, stepCount);
        if (!next.playing) setPlaying(false);
        return next.step;
      });
    }, AUTOPLAY_INTERVAL_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [playing, stepCount]);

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
      setPlaying(false);
      setRawIndex((current) => prevStep(current, stepCount));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setPlaying(false);
      setRawIndex((current) => nextStep(current, stepCount));
    }
  }

  function handleTogglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (stepIndex >= stepCount - 1) {
      setRawIndex(0);
    }
    setPlaying(true);
  }

  function handleReset() {
    setPlaying(false);
    setRawIndex(0);
  }

  const metrics = activeStep?.metrics ?? [];

  return (
    <section
      className={styles.player}
      aria-label={`Interactive visual lesson: ${title}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h4 className={styles.title}>{title}</h4>
          <p className={styles.goal}>{goal}</p>
        </div>
        <div className={styles.stepCounterRow}>
          {activeStep?.badge ? <span className={styles.stepBadge}>{activeStep.badge}</span> : null}
          <span className={styles.stepCounter}>
            Step {String(stepIndex + 1)} of {String(stepCount)}
          </span>
        </div>
      </div>

      <div className={styles.stage}>{children(stepIndex)}</div>

      <p className={styles.caption} aria-live="polite">
        {activeStep?.caption ?? ""}
      </p>

      {metrics.length > 0 ? (
        <ul className={styles.metrics}>
          {metrics.map((metric) => (
            <li key={metric.label} className={styles.metric} data-tone={metric.tone}>
              <span>{metric.label}:</span>
              <strong>{metric.value}</strong>
            </li>
          ))}
        </ul>
      ) : null}

      <div className={styles.controlsRow}>
        <div className={styles.controls}>
          <Button
            onClick={() => {
              setPlaying(false);
              setRawIndex((current) => prevStep(current, stepCount));
            }}
            disabled={stepIndex === 0}
          >
            Back
          </Button>
          <Button
            onClick={() => {
              setPlaying(false);
              setRawIndex((current) => nextStep(current, stepCount));
            }}
            disabled={stepIndex >= stepCount - 1}
          >
            Next
          </Button>
          <Button onClick={handleTogglePlay}>{playing ? "Pause" : "Play"}</Button>
          <Button onClick={handleReset} disabled={stepIndex === 0 && !playing}>
            Reset
          </Button>
        </div>
        <span className={styles.kbdHint}>
          Keys: <kbd>←</kbd> <kbd>→</kbd>
        </span>
      </div>
    </section>
  );
}
