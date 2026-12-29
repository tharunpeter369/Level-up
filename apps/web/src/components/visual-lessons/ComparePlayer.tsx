"use client";

import type { CompareSideState, CompareVisualLesson } from "@skillforge/shared";
import { PlayerShell } from "./PlayerShell.tsx";
import styles from "./visual-lessons.module.css";

const VIEW_W = 680;
const VIEW_H = 176;
const PANEL_W = 312;
const PANEL_H = 148;
const PANEL_Y = 14;
const BAR_MAX_W = PANEL_W - 40;

function CompareSide({ x, label, side }: { x: number; label: string; side: CompareSideState }) {
  const barWidth = Math.max(6, (side.progress / 100) * BAR_MAX_W);
  return (
    <g>
      <rect
        className={styles.comparePanel}
        x={x}
        y={PANEL_Y}
        width={PANEL_W}
        height={PANEL_H}
        rx={10}
      />
      <text className={styles.compareHeader} x={x + 20} y={PANEL_Y + 26}>
        {label.toUpperCase()}
      </text>
      <text className={styles.compareTitle} x={x + 20} y={PANEL_Y + 52}>
        {side.title}
      </text>
      <text className={styles.compareDetail} x={x + 20} y={PANEL_Y + 74}>
        {side.detail}
      </text>
      <rect
        className={styles.compareTrack}
        x={x + 20}
        y={PANEL_Y + 94}
        width={BAR_MAX_W}
        height={16}
        rx={8}
      />
      <rect
        className={`${styles.compareBar ?? ""} ${styles.animated ?? ""}`}
        data-tone={side.tone}
        x={x + 20}
        y={PANEL_Y + 94}
        width={barWidth}
        height={16}
        rx={8}
      />
      <text className={styles.compareMetric} x={x + 20} y={PANEL_Y + 132}>
        {side.metric}
      </text>
    </g>
  );
}

export function ComparePlayer({
  lesson,
  lang = "en",
}: {
  lesson: CompareVisualLesson;
  lang?: "en" | "ml";
}) {
  return (
    <PlayerShell title={lesson.title} goal={lesson.goal} steps={lesson.steps} lang={lang}>
      {(stepIndex) => {
        const step = lesson.steps[stepIndex];
        if (!step) return null;
        const caption = lang === "ml" && step.mlCaption ? step.mlCaption : step.caption;
        return (
          <svg
            className={styles.svgCompare}
            viewBox={`0 0 ${String(VIEW_W)} ${String(VIEW_H)}`}
            role="img"
            aria-label={`${lesson.title} — step ${String(stepIndex + 1)}: ${caption}`}
          >
            <CompareSide x={14} label={lesson.leftLabel} side={step.left} />
            <CompareSide x={354} label={lesson.rightLabel} side={step.right} />
          </svg>
        );
      }}
    </PlayerShell>
  );
}
