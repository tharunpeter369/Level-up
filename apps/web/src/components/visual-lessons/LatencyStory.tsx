import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, type BoxTone, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type LatencyStorySceneId = Extract<StorySceneId, `latency-${string}`>;

const PLACES: readonly {
  name: string;
  real: string;
  felt: string;
  tone: BoxTone;
  height: number;
}[] = [
  { name: "CPU cache", real: "1 ns", felt: "1 second", tone: "ok", height: 34 },
  { name: "RAM", real: "100 ns", felt: "almost 2 minutes", tone: "ok", height: 58 },
  { name: "SSD", real: "100 µs", felt: "1 day", tone: "warn", height: 86 },
  {
    name: "Other continent",
    real: "100 to 200 ms",
    felt: "3 to 6 years",
    tone: "bad",
    height: 118,
  },
];

function LadderScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="What if 1 ns were 1 second?" />
      <Label x={14} y={71} look="strong" align="start" text="Real time" />
      <Label x={14} y={210} look="strong" align="start" text="It feels like" />
      <Label x={14} y={228} align="start" text="not to scale" />
      {PLACES.map(({ name, real, felt, tone, height }, index) => {
        const x = 118 + index * 149;
        return (
          <Step key={name} order={index + 1}>
            <Box x={x} y={42} w={140} h={50} title={name} lines={[real]} />
            <Box x={x} y={236 - height} w={140} h={height} tone={tone} title={felt} />
          </Step>
        );
      })}
    </g>
  );
}

// One V is one trip: to the database and back. The picture shows 12 of the 101 trips.
const MANY_TRIPS = Array.from({ length: 12 }, (_, index) => {
  const y = 58 + index * 7;
  return `L330 ${String(y + 3.5)}L108 ${String(y + 7)}`;
}).join("");

const PX_PER_MS = 0.1;

function RoundTripsScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={219} y={24} look="strong" text="The same 100 orders with names" />
      <Label x={580} y={24} look="strong" text="Waiting time, to scale" />
      <Label x={219} y={46} text="12 of the 101 trips are drawn" />
      <Box x={14} y={46} w={90} h={106} title="App" />
      <Box x={334} y={46} w={100} h={106} tone="heap" title="Database" />
      <Step order={1}>
        <path d={`M108 58${MANY_TRIPS}`} className={styles.wireBad} />
        <Label x={219} y={164} look="bad" text="✕ 1 list + 100 single queries" />
      </Step>
      <Step order={2}>
        <rect x={460} y={76} width={2400 * PX_PER_MS} height={36} className={styles.pillBgBad} />
        <Label x={580} y={99} look="bad" text="101 trips · 2,400 ms" />
      </Step>
      <Box x={14} y={182} w={90} h={62} title="App" />
      <Box x={334} y={182} w={100} h={62} tone="heap" title="Database" />
      <Step order={3}>
        <Arrow from={[108, 204]} to={[330, 204]} tone="ok" />
        <Label x={219} y={196} look="ok" text="JOIN" />
        <Arrow from={[330, 224]} to={[108, 224]} tone="ok" />
        <Label x={219} y={241} look="ok" text="all 100 rows" />
      </Step>
      <Step order={4}>
        <rect x={460} y={195} width={23 * PX_PER_MS} height={36} className={styles.workerBodyOk} />
        <Label x={472} y={218} look="ok" align="start" text="✓ 1 trip · 23 ms" />
      </Step>
      <Label x={580} y={150} look="note" text="we added 20 ms per trip" />
    </g>
  );
}

// Two units are one millisecond.
const timeX = (ms: number) => 60 + ms * 2;

function TimeBar({
  from,
  ms,
  y,
  tone,
  text,
}: {
  from: number;
  ms: number;
  y: number;
  tone: BoxTone;
  text?: string;
}) {
  return (
    <Box x={timeX(from)} y={y} w={ms * 2} h={28} tone={tone} title={text ?? `${String(ms)} ms`} />
  );
}

function ParallelScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Three calls that do not need each other" />
      {[0, 100, 200, 300].map((ms) => (
        <g key={ms}>
          <line x1={timeX(ms)} y1={62} x2={timeX(ms)} y2={234} className={styles.laneLine} />
          <Label x={timeX(ms)} y={250} text={`${String(ms)} ms`} />
        </g>
      ))}
      <Label x={66} y={54} look="strong" align="start" text="One after another" />
      <Step order={1}>
        <TimeBar from={0} ms={40} y={66} tone="plain" />
      </Step>
      <Step order={2}>
        <TimeBar from={40} ms={60} y={66} tone="plain" />
      </Step>
      <Step order={3}>
        <TimeBar from={100} ms={200} y={66} tone="plain" />
        <Label x={660} y={54} look="warn" align="end" text="ready after 300 ms" />
        <line x1={660} y1={60} x2={660} y2={100} className={styles.wireWarn} />
      </Step>
      <Label x={66} y={124} look="strong" align="start" text="Together" />
      <Step order={4}>
        <TimeBar from={0} ms={40} y={134} tone="plain" />
        <TimeBar from={0} ms={60} y={168} tone="plain" />
        <TimeBar from={0} ms={200} y={202} tone="plain" text="200 ms · the slowest decides" />
      </Step>
      <Step order={5}>
        <line x1={460} y1={128} x2={460} y2={234} className={styles.wireOk} />
        <Label x={470} y={150} look="ok" align="start" text="✓ ready after 200 ms" />
      </Step>
    </g>
  );
}

function DistanceScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The road takes time, even at the speed of light" />
      <Box x={14} y={60} w={130} h={74} tone="room" title="India" lines={["server"]} />
      <Box x={576} y={60} w={130} h={74} tone="room" title="New York" lines={["user"]} />
      <Step order={1}>
        <Arrow from={[572, 84]} to={[148, 84]} tone="bad" />
        <Label x={360} y={74} look="note" text="12,500 km each way" />
      </Step>
      <Step order={2}>
        <Arrow from={[148, 110]} to={[572, 110]} tone="bad" />
        <Label x={360} y={132} look="bad" text="at least 125 ms there and back" />
      </Step>
      <Step order={3}>
        <Box
          x={14}
          y={186}
          w={250}
          h={50}
          tone="plain"
          title="A faster server?"
          lines={["✕ the road stays as long"]}
        />
      </Step>
      <Step order={4}>
        <Box
          x={576}
          y={186}
          w={130}
          h={50}
          tone="ok"
          title="Copy (CDN)"
          lines={["near the user"]}
        />
      </Step>
      <Step order={5}>
        <Arrow from={[626, 138]} to={[626, 182]} tone="ok" />
        <Arrow from={[656, 182]} to={[656, 138]} tone="ok" />
        <Label x={612} y={165} look="ok" align="end" text="✓ a very short way" />
      </Step>
    </g>
  );
}

const HUNDRED = Array.from({ length: 100 }, (_, index) => index);

/** A block of 10 x 10. A slow one is a cross, all others are dots. */
function HundredMarks({ x, y, isSlow }: { x: number; y: number; isSlow: (n: number) => boolean }) {
  return (
    <g>
      {HUNDRED.map((n) => {
        const cx = x + (n % 10) * 12;
        const cy = y + Math.floor(n / 10) * 12;
        return isSlow(n) ? (
          <path
            key={n}
            d={`M${String(cx - 3.5)} ${String(cy - 3.5)}l7 7m0 -7l-7 7`}
            className={styles.wireBad}
          />
        ) : (
          <circle key={n} cx={cx} cy={cy} r="3" className={styles.workerBodyOk} />
        );
      })}
    </g>
  );
}

function SlowOnesScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="1 call in 100 is slow. How many pages are slow?" />
      <Box x={12} y={34} w={342} h={186} title="A page with 1 call" top />
      <Box x={366} y={34} w={342} h={186} title="A page with 100 calls" top />
      <Label x={94} y={78} look="note" text="1 page" />
      <Label x={272} y={78} look="note" text="100 such pages" />
      <Label x={448} y={78} look="note" text="1 page" />
      <Label x={626} y={78} look="note" text="100 such pages" />
      <Step order={1}>
        <Box x={26} y={86} w={136} h={122} tone="card" />
        <circle cx={94} cy={147} r="5" className={styles.workerBodyOk} />
      </Step>
      <Step order={2}>
        <Arrow from={[168, 147]} to={[202, 147]} />
        <HundredMarks x={218} y={93} isSlow={(n) => n === 46} />
      </Step>
      <Step order={3}>
        <Box x={380} y={86} w={136} h={122} tone="card" />
        <HundredMarks x={394} y={93} isSlow={(n) => n === 46} />
      </Step>
      <Step order={4}>
        <Arrow from={[522, 147]} to={[556, 147]} />
        <HundredMarks x={572} y={93} isSlow={(n) => n < 63} />
      </Step>
      <Step order={2}>
        <Label x={183} y={236} look="ok" text="✓ 1 of 100 pages is slow" />
      </Step>
      <Step order={4}>
        <Label x={537} y={236} look="bad" text="✕ 63 of 100 pages are slow" />
        <Label x={360} y={252} look="note" text="a page waits for its slowest call" />
      </Step>
    </g>
  );
}

export function LatencySceneArt({ sceneId }: { sceneId: LatencyStorySceneId }) {
  switch (sceneId) {
    case "latency-ladder":
      return <LadderScene />;
    case "latency-round-trips":
      return <RoundTripsScene />;
    case "latency-parallel":
      return <ParallelScene />;
    case "latency-distance":
      return <DistanceScene />;
    case "latency-p99":
      return <SlowOnesScene />;
  }
}
