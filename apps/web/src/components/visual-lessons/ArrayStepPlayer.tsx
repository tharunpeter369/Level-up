"use client";

import type { ArrayVisualLesson } from "@skillforge/shared";
import { computePointerOffsets } from "./player-state.ts";
import { PlayerShell } from "./PlayerShell.tsx";
import styles from "./visual-lessons.module.css";

const MIN_CELL_W = 58;
const MAX_CELL_W = 132;
const CELL_H = 48;
const CELL_GAP = 10;
const PAD_X = 20;
const WINDOW_TOP = 26;
const ARRAY_TOP = 34;

function computeCellWidth(lesson: ArrayVisualLesson): number {
  let maxChars = lesson.values.reduce<number>((max, val) => Math.max(max, String(val).length), 0);
  for (const step of lesson.steps) {
    for (const val of step.values ?? []) {
      maxChars = Math.max(maxChars, String(val).length);
    }
    for (const highlight of step.highlights) {
      if (highlight.tag) {
        maxChars = Math.max(maxChars, Math.ceil(highlight.tag.length * 0.72));
      }
    }
  }
  return Math.max(MIN_CELL_W, Math.min(MAX_CELL_W, Math.ceil(maxChars * 9.5 + 24)));
}

export function ArrayStepPlayer({
  lesson,
  lang = "en",
}: {
  lesson: ArrayVisualLesson;
  lang?: "en" | "ml";
}) {
  const count = lesson.values.length;
  const cellW = computeCellWidth(lesson);
  const isWide = cellW > 76;
  const width = PAD_X * 2 + count * cellW + (count - 1) * CELL_GAP;

  return (
    <PlayerShell title={lesson.title} goal={lesson.goal} steps={lesson.steps} lang={lang}>
      {(stepIndex) => {
        const step = lesson.steps[stepIndex];
        if (!step) return null;
        const caption = lang === "ml" && step.mlCaption ? step.mlCaption : step.caption;
        const values = step.values ?? lesson.values;
        const highlights = new Map(step.highlights.map((h) => [h.index, h]));
        const pointers = computePointerOffsets(step.pointers);
        const maxStack = pointers.reduce((max, entry) => Math.max(max, entry.stackOrder), 0);
        const height = ARRAY_TOP + CELL_H + 66 + maxStack * 26;

        return (
          <svg
            className={isWide ? styles.svgArrayWide : styles.svg}
            viewBox={`0 0 ${String(width)} ${String(height)}`}
            role="img"
            aria-label={`${lesson.title} — step ${String(stepIndex + 1)}: ${caption}`}
          >
            {step.window ? (
              <g>
                <rect
                  className={`${styles.windowBracket ?? ""} ${styles.animated ?? ""}`}
                  data-tone={step.window.tone}
                  x={PAD_X + step.window.start * (cellW + CELL_GAP) - 6}
                  y={WINDOW_TOP}
                  width={
                    (step.window.end - step.window.start + 1) * cellW +
                    (step.window.end - step.window.start) * CELL_GAP +
                    12
                  }
                  height={CELL_H + 16}
                  rx={10}
                />
                {step.window.label ? (
                  <text
                    className={styles.windowLabel}
                    data-tone={step.window.tone}
                    x={
                      PAD_X +
                      ((step.window.start + step.window.end + 1) * (cellW + CELL_GAP) - CELL_GAP) /
                        2
                    }
                    y={WINDOW_TOP - 8}
                    textAnchor="middle"
                  >
                    {step.window.label}
                  </text>
                ) : null}
              </g>
            ) : null}

            {values.map((value, index) => {
              const x = PAD_X + index * (cellW + CELL_GAP);
              const highlight = highlights.get(index);
              const tone = highlight?.tone ?? "neutral";
              return (
                <g key={String(index)}>
                  <rect
                    className={`${styles.cellRect ?? ""} ${styles.animated ?? ""}`}
                    data-tone={tone}
                    x={x}
                    y={ARRAY_TOP}
                    width={cellW}
                    height={CELL_H}
                    rx={8}
                  />
                  <text
                    className={isWide ? styles.cellValueCompact : styles.cellValue}
                    x={x + cellW / 2}
                    y={ARRAY_TOP + (highlight?.tag ? 22 : 30)}
                    textAnchor="middle"
                  >
                    {String(value)}
                  </text>
                  {highlight?.tag ? (
                    <text
                      className={styles.cellTag}
                      x={x + cellW / 2}
                      y={ARRAY_TOP + 38}
                      textAnchor="middle"
                    >
                      {highlight.tag}
                    </text>
                  ) : null}
                  <text
                    className={styles.cellIndex}
                    x={x + cellW / 2}
                    y={ARRAY_TOP + CELL_H + 24}
                    textAnchor="middle"
                  >
                    [{String(index)}]
                  </text>
                </g>
              );
            })}

            {pointers.map(({ pointer, stackOrder }) => {
              const centerX = PAD_X + pointer.index * (cellW + CELL_GAP) + cellW / 2;
              const pillY = ARRAY_TOP + CELL_H + 36 + stackOrder * 26;
              const pillW = Math.max(36, pointer.label.length * 8 + 16);
              return (
                <g
                  key={`${pointer.label}-${String(stackOrder)}`}
                  className={styles.animated}
                  style={{ transform: `translateX(${String(centerX)}px)` }}
                >
                  {stackOrder === 0 ? (
                    <line
                      className={styles.pointerArrow}
                      data-tone={pointer.tone}
                      x1={0}
                      y1={ARRAY_TOP + CELL_H + 27}
                      x2={0}
                      y2={pillY}
                    />
                  ) : null}
                  <rect
                    className={styles.pointerPill}
                    data-tone={pointer.tone}
                    x={-pillW / 2}
                    y={pillY}
                    width={pillW}
                    height={20}
                    rx={10}
                  />
                  <text className={styles.pointerText} x={0} y={pillY + 14} textAnchor="middle">
                    {pointer.label}
                  </text>
                </g>
              );
            })}
          </svg>
        );
      }}
    </PlayerShell>
  );
}
