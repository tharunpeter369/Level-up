// Shared building blocks for story scenes. The drawing area is 720 x 260 units.
import type { ReactNode } from "react";
import styles from "./StoryPlayer.module.css";

export type BoxTone = "plain" | "room" | "ok" | "warn" | "bad" | "heap" | "card" | "track";

const BOX_CLASS: Record<BoxTone, string | undefined> = {
  plain: styles.roomMuted,
  room: styles.room,
  ok: styles.roomOk,
  warn: styles.roomWarn,
  bad: styles.roomBad,
  heap: styles.heapTable,
  card: styles.stackCard,
  track: styles.pipeTrack,
};

const TITLE_CLASS: Record<BoxTone, string | undefined> = {
  plain: styles.labelStrong,
  room: styles.labelStrong,
  ok: styles.labelOk,
  warn: styles.labelWarn,
  bad: styles.labelBad,
  heap: styles.labelPrimary,
  card: styles.labelMono,
  track: styles.labelStrong,
};

const LINE_HEIGHT = 17;

/**
 * A labelled box. The text is centred; pass `top` for a container that holds other boxes, so its
 * title stays at the top edge. `mono` shows the lines as code.
 */
export function Box({
  x,
  y,
  w,
  h,
  tone = "plain",
  title,
  lines = [],
  top = false,
  mono = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: BoxTone;
  title?: string;
  lines?: readonly string[];
  top?: boolean;
  mono?: boolean;
}) {
  const rows = [
    ...(title ? [{ text: title, className: TITLE_CLASS[tone] }] : []),
    ...lines.map((text) => ({ text, className: mono ? styles.labelMono : styles.labelNote })),
  ];
  const firstY = top ? y + 22 : y + h / 2 + 4 - ((rows.length - 1) * LINE_HEIGHT) / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" className={BOX_CLASS[tone]} />
      {rows.map((row, index) => (
        <text
          key={`${String(index)}-${row.text}`}
          x={x + w / 2}
          y={firstY + index * LINE_HEIGHT}
          textAnchor="middle"
          className={row.className}
        >
          {row.text}
        </text>
      ))}
    </g>
  );
}

export type ArrowTone = "primary" | "ok" | "bad";

const WIRE_CLASS: Record<ArrowTone, string | undefined> = {
  primary: styles.wireDashed,
  ok: styles.wireOkDashed,
  bad: styles.wireBadDashed,
};

const HEAD_CLASS: Record<ArrowTone, string | undefined> = {
  primary: styles.arrowHead,
  ok: styles.workerBodyOk,
  bad: styles.workerBodyBad,
};

export function Arrow({
  from,
  to,
  tone = "primary",
}: {
  from: readonly [number, number];
  to: readonly [number, number];
  tone?: ArrowTone;
}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} className={WIRE_CLASS[tone]} />
      <path
        d="M0 0l-9 -6v12z"
        transform={`translate(${String(x2)} ${String(y2)}) rotate(${angle.toFixed(1)})`}
        className={HEAD_CLASS[tone]}
      />
    </g>
  );
}

const LABEL_CLASS = {
  strong: styles.labelStrong,
  small: styles.labelSmall,
  note: styles.labelNote,
  mono: styles.labelMono,
  ok: styles.labelOk,
  bad: styles.labelBad,
  warn: styles.labelWarn,
} as const;

export function Label({
  x,
  y,
  text,
  look = "small",
  align = "middle",
}: {
  x: number;
  y: number;
  text: string;
  look?: keyof typeof LABEL_CLASS;
  align?: "start" | "middle" | "end";
}) {
  return (
    <text x={x} y={y} textAnchor={align} className={LABEL_CLASS[look]}>
      {text}
    </text>
  );
}

export interface Lane {
  x: number;
  title: string;
  tone?: BoxTone;
  w?: number;
}

/**
 * Column headers with a line under each. Together with `Message` it shows who says what to whom;
 * time runs from top to bottom.
 */
export function Lanes({ lanes, bottom = 250 }: { lanes: readonly Lane[]; bottom?: number }) {
  return (
    <g>
      {lanes.map(({ x, title, tone = "room", w = 130 }) => (
        <g key={title}>
          <line x1={x} y1={70} x2={x} y2={bottom} className={styles.laneLine} />
          <Box x={x - w / 2} y={36} w={w} h={34} tone={tone} title={title} />
        </g>
      ))}
    </g>
  );
}

const SEQUENCE_CLASS = [
  styles.seq1,
  styles.seq2,
  styles.seq3,
  styles.seq4,
  styles.seq5,
  styles.seq6,
] as const;

/** Shows its children as step `order` (1-6) of a sequence. */
export function Step({ order, children }: { order: number; children: ReactNode }) {
  return <g className={SEQUENCE_CLASS[order - 1]}>{children}</g>;
}

/** One message between two lanes. A lost message stops halfway at a cross. */
export function Message({
  order,
  from,
  to,
  y,
  text,
  tone = "primary",
  lost = false,
}: {
  order: number;
  from: number;
  to: number;
  y: number;
  text: string;
  tone?: ArrowTone;
  lost?: boolean;
}) {
  const direction = to > from ? 1 : -1;
  const middle = (from + to) / 2;
  const end = lost ? middle : to - 4 * direction;
  const look = tone === "primary" ? "note" : tone;
  return (
    <Step order={order}>
      <Arrow from={[from + 4 * direction, y]} to={[end, y]} tone={tone} />
      {lost ? <Label x={end + 28 * direction} y={y + 5} look="bad" text="✕ lost" /> : null}
      <g className={styles.messageText}>
        <Label x={lost ? (from + middle) / 2 : middle} y={y - 7} look={look} text={text} />
      </g>
    </Step>
  );
}
