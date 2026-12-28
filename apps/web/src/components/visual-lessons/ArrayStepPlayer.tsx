"use client";

import type { ArrayVisualLesson } from "@skillforge/shared";
import { computePointerOffsets } from "./player-state.ts";
import { PlayerShell } from "./PlayerShell.tsx";
import styles from "./visual-lessons.module.css";

const CELL_W = 58;
const CELL_H = 48;
const CELL_GAP = 10;
const PAD_X = 20;
const WINDOW_TOP = 26;
const ARRAY_TOP = 34;

export function ArrayStepPlayer({ lesson }: { lesson: ArrayVisualLesson }) {
  const count = lesson.values.length;
  const width = PAD_X * 2 + count * CELL_W + (count - 1) * CELL_GAP;

  return (
    <PlayerShell title={lesson.title} goal={lesson.goal} steps={lesson.steps}>
      {(stepIndex) => {
        const step = lesson.steps[stepIndex];
        if (!step) return null;
        const values = step.values ?? lesson.values;
        const highlights = new Map(step.highlights.map((h) => [h.index, h]));
        const pointers = computePointerOffsets(step.pointers);
        const maxStack = pointers.reduce((max, entry) => Math.max(max, entry.stackOrder), 0);
        const height = ARRAY_TOP + CELL_H + 66 + maxStack * 26;

        return (
          <svg
            className={styles.svg}
            viewBox={`0 0 ${String(width)} ${String(height)}`}
            role="img"
            aria-label={`${lesson.title} — step ${String(stepIndex + 1)}: ${step.caption}`}
          >
            {step.window ? (
              <g>
                <rect
                  className={`${styles.windowBracket ?? ""} ${styles.animated ?? ""}`}
                  data-tone={step.window.tone}
                  x={PAD_X + step.window.start * (CELL_W + CELL_GAP) - 6}
                  y={WINDOW_TOP}
                  width={
                    (step.window.end - step.window.start + 1) * CELL_W +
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
                      ((step.window.start + step.window.end + 1) * (CELL_W + CELL_GAP) - CELL_GAP) /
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
              const x = PAD_X + index * (CELL_W + CELL_GAP);
              const highlight = highlights.get(index);
              const tone = highlight?.tone ?? "neutral";
              return (
                <g key={String(index)}>
                  <rect
                    className={`${styles.cellRect ?? ""} ${styles.animated ?? ""}`}
                    data-tone={tone}
                    x={x}
                    y={ARRAY_TOP}
                    width={CELL_W}
                    height={CELL_H}
                    rx={8}
                  />
                  <text
                    className={styles.cellValue}
                    x={x + CELL_W / 2}
                    y={ARRAY_TOP + (highlight?.tag ? 22 : 30)}
                    textAnchor="middle"
                  >
                    {String(value)}
                  </text>
                  {highlight?.tag ? (
                    <text
                      className={styles.cellTag}
                      x={x + CELL_W / 2}
                      y={ARRAY_TOP + 38}
                      textAnchor="middle"
                    >
                      {highlight.tag}
                    </text>
                  ) : null}
                  <text
                    className={styles.cellIndex}
                    x={x + CELL_W / 2}
                    y={ARRAY_TOP + CELL_H + 24}
                    textAnchor="middle"
                  >
                    [{String(index)}]
                  </text>
                </g>
              );
            })}

            {pointers.map(({ pointer, stackOrder }) => {
              const centerX = PAD_X + pointer.index * (CELL_W + CELL_GAP) + CELL_W / 2;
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
