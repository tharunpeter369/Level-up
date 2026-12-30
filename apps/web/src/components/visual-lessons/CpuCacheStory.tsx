import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type CpuCacheStorySceneId = Extract<StorySceneId, `cache-${string}`>;

const LEVELS = [
  { name: "L1", lines: ["1 to 2 ns"], x: 116, w: 88, h: 64 },
  { name: "L2", lines: ["a few ns"], x: 236, w: 100, h: 88 },
  { name: "L3", lines: ["10 to 40 ns", "not on every chip"], x: 368, w: 128, h: 114 },
];
const LEVEL_MIDDLE = 128;

function LevelsScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The core looks in the nearest place first" />
      <Box x={14} y={98} w={70} h={60} tone="room" title="Core" />
      {LEVELS.map(({ name, lines, x, w, h }, index) => (
        <g key={name}>
          <Box x={x} y={LEVEL_MIDDLE - h / 2} w={w} h={h} title={name} lines={lines} />
          <Step order={index + 1}>
            <Arrow from={[x - 28, LEVEL_MIDDLE]} to={[x - 4, LEVEL_MIDDLE]} />
            <Label x={x + w / 2} y={LEVEL_MIDDLE + h / 2 + 20} look="note" text="not here" />
          </Step>
        </g>
      ))}
      <Box x={528} y={48} w={178} h={160} title="RAM" lines={["about 100 ns"]} />
      <Step order={4}>
        <Arrow from={[500, LEVEL_MIDDLE]} to={[524, LEVEL_MIDDLE]} />
        <Box x={528} y={48} w={178} h={160} tone="warn" title="RAM" lines={["about 100 ns"]} />
        <Label x={617} y={228} look="warn" text="found, after a long wait" />
      </Step>
      <Label x={14} y={248} align="start" text="near, small, fast" />
      <Label x={706} y={248} align="end" text="far, big, slow" />
    </g>
  );
}

const EIGHT = Array.from({ length: 8 }, (_, index) => index);

/** One box of eight eggs. Without numbers, it is just another box on the counter. */
function EggBox({
  x,
  y,
  look,
  numbers = false,
}: {
  x: number;
  y: number;
  look: "other" | "asked" | "arrived";
  numbers?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={212}
        height={34}
        rx="8"
        className={look === "other" ? styles.stackCard : styles.heapTable}
      />
      {EIGHT.map((n) => {
        const arrived = n === 0 ? styles.roomWarn : styles.roomOk;
        return (
          <g key={n}>
            <ellipse
              cx={x + 15 + n * 26}
              cy={y + 17}
              rx="9.5"
              ry="12"
              className={look === "arrived" ? arrived : styles.roomMuted}
            />
            {numbers ? (
              <Label x={x + 15 + n * 26} y={y + 21} look="mono" text={String(n + 1)} />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function TrayScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Ask for one egg, get the whole box" />
      <Box x={14} y={38} w={100} h={186} tone="room" title="Chef" lines={["= core"]} />
      <Box x={164} y={74} w={236} h={150} title="Tray = cache" top />
      <Box x={470} y={38} w={236} h={186} title="Counter = RAM" top />
      <EggBox x={482} y={78} look="other" />
      <EggBox x={482} y={124} look="other" numbers />
      <EggBox x={482} y={170} look="other" />
      <Step order={1}>
        <Arrow from={[118, 58]} to={[466, 58]} />
        <Label x={282} y={50} look="note" text="egg 1, please" />
      </Step>
      <Step order={2}>
        <EggBox x={482} y={124} look="asked" numbers />
      </Step>
      <Step order={3}>
        <Arrow from={[466, 141]} to={[404, 141]} />
        <g className={styles.slideInRight}>
          <EggBox x={176} y={124} look="arrived" numbers />
        </g>
        <Label x={282} y={116} look="note" text="one box = one cache line" />
      </Step>
      <Step order={4}>
        <Label x={176} y={178} look="warn" align="start" text="1: waited" />
      </Step>
      <Step order={5}>
        <Label x={388} y={178} look="ok" align="end" text="✓ 2 to 8: already here" />
        <Arrow from={[160, 141]} to={[118, 141]} tone="ok" />
      </Step>
    </g>
  );
}

/** A curved jump from one cell to another. It lands on the cell with an arrow head. */
function Jump({ from, to, y, height }: { from: number; to: number; y: number; height: number }) {
  // A negative height draws the curve above the cells.
  const landing = y + (height < 0 ? -2 : 2);
  const wire = landing + (height < 0 ? -8 : 8);
  return (
    <g>
      <path
        d={`M${String(from)} ${String(y)}C${String(from)} ${String(y + height)} ${String(to)} ${String(y + height)} ${String(to)} ${String(wire)}`}
        className={styles.wireBad}
      />
      <path
        d="M0 0l-9 -5v10z"
        transform={`translate(${String(to)} ${String(landing)}) rotate(${height < 0 ? "90" : "-90"})`}
        className={styles.workerBodyBad}
      />
    </g>
  );
}

const CELLS = Array.from({ length: 16 }, (_, index) => index);
const CELL = 32;
const cellX = (index: number) => 20 + index * CELL + (index > 7 ? 10 : 0);
const cellMiddle = (index: number) => cellX(index) + CELL / 2 - 1;
/** Where the numbers 1 to 5 of the mixed list lie in memory. */
const LIST_PLACES = [1, 11, 4, 14, 7];

function ArrayListScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={22}
        look="strong"
        text="5 million numbers each: where do they lie in memory?"
      />
      <Label x={20} y={52} look="strong" align="start" text="Array" />
      {CELLS.map((n) => (
        <Box key={n} x={cellX(n)} y={62} w={CELL - 2} h={28} tone="ok" title={String(n + 1)} />
      ))}
      <Step order={1}>
        <Arrow from={[cellMiddle(0), 102]} to={[cellMiddle(7), 102]} tone="ok" />
        <Label x={cellMiddle(3) + 16} y={119} look="ok" text="one box" />
      </Step>
      <Step order={2}>
        <Arrow from={[cellMiddle(8), 102]} to={[cellMiddle(15), 102]} tone="ok" />
        <Label x={cellMiddle(11) + 16} y={119} look="ok" text="next box" />
        <Box x={572} y={56} w={134} h={40} tone="ok" title="✓ 5 ms" />
      </Step>
      <Label x={20} y={150} look="strong" align="start" text="Mixed list" />
      {CELLS.map((n) => {
        const place = LIST_PLACES.indexOf(n);
        return (
          <Box
            key={n}
            x={cellX(n)}
            y={180}
            w={CELL - 2}
            h={28}
            tone={place < 0 ? "card" : "bad"}
            title={place < 0 ? undefined : String(place + 1)}
          />
        );
      })}
      {LIST_PLACES.slice(1).map((to, index) => (
        <Step key={to} order={index + 3}>
          <Jump
            from={cellMiddle(LIST_PLACES[index] ?? 0) + (index > 0 ? 5 : 0)}
            to={cellMiddle(to) - 5}
            y={index % 2 === 0 ? 179 : 209}
            height={index % 2 === 0 ? -42 : 42}
          />
        </Step>
      ))}
      <Step order={6}>
        <Box x={572} y={174} w={134} h={40} tone="bad" title="✕ 620 ms" />
        <Label x={639} y={234} look="bad" text="each step: a new place" />
      </Step>
    </g>
  );
}

const GRID_W = 30;
const GRID_H = 22;
const memoryX = (left: number, index: number) =>
  left + 13 + index * 19.3 + Math.floor(index / 4) * 3;

/** The same 16 numbers twice: as a grid, and in the order in which they lie in memory. */
function GridPanel({ x, visited }: { x: number; visited: readonly number[] }) {
  const along = visited[1] === 1;
  const tone = along ? "ok" : "bad";
  return (
    <g>
      <Box x={x} y={34} w={342} h={216} title={along ? "Along a row" : "Down a column"} top />
      {CELLS.map((n) => (
        <g key={n}>
          <Box
            x={x + 40 + (n % 4) * GRID_W}
            y={78 + Math.floor(n / 4) * GRID_H}
            w={GRID_W - 2}
            h={GRID_H - 2}
            tone="card"
            lines={[String(n + 1)]}
          />
          <Box x={memoryX(x, n)} y={194} w={18} h={22} tone="card" lines={[String(n + 1)]} />
        </g>
      ))}
      <Label x={x + 171} y={184} look="note" text="memory: row after row" />
      {visited.map((n, index) => (
        <Step key={n} order={index + (along ? 1 : 3)}>
          <Box
            x={x + 40 + (n % 4) * GRID_W}
            y={78 + Math.floor(n / 4) * GRID_H}
            w={GRID_W - 2}
            h={GRID_H - 2}
            tone={tone}
            lines={[String(n + 1)]}
          />
          <Box x={memoryX(x, n)} y={194} w={18} h={22} tone={tone} lines={[String(n + 1)]} />
          {!along && index > 0 ? (
            <Jump
              from={memoryX(x, visited[index - 1] ?? 0) + (index > 1 ? 13 : 9)}
              to={memoryX(x, n) + 6}
              y={217}
              height={26}
            />
          ) : null}
        </Step>
      ))}
    </g>
  );
}

function RowColumnScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The same numbers, read in two directions" />
      <GridPanel x={12} visited={[0, 1, 2, 3]} />
      <Arrow from={[54, 70]} to={[168, 70]} tone="ok" />
      <Step order={4}>
        <Arrow from={[memoryX(12, 0) + 4, 226]} to={[memoryX(12, 3) + 16, 226]} tone="ok" />
        <Label x={memoryX(12, 0)} y={243} look="ok" align="start" text="neighbours" />
        <Box x={206} y={100} w={132} h={40} tone="ok" title="✓ 16 ms" />
      </Step>
      <GridPanel x={366} visited={[0, 4, 8, 12]} />
      <Arrow from={[396, 80]} to={[396, 164]} tone="bad" />
      <Step order={6}>
        <Box x={560} y={100} w={132} h={40} tone="bad" title="✕ about 84 ms" />
      </Step>
    </g>
  );
}

function CounterBox({ x, y, name }: { x: number; y: number; name: string }) {
  return <Box x={x} y={y} w={57} h={50} tone="card" title={name} lines={["counter"]} />;
}

function FalseSharingScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={22}
        look="strong"
        text="Core 1 changes counter A, core 2 changes counter B"
      />
      <Box x={12} y={34} w={342} h={216} title="One box" top />
      <Box x={22} y={82} w={74} h={66} tone="room" title="Core 1" />
      <Box x={270} y={82} w={74} h={66} tone="room" title="Core 2" />
      <Step order={1}>
        <g className={styles.lungeLeft}>
          <rect x={104} y={82} width={122} height={66} rx="10" className={styles.roomBad} />
          <CounterBox x={108} y={90} name="A" />
          <CounterBox x={165} y={90} name="B" />
        </g>
      </Step>
      <Step order={2}>
        <Arrow from={[104, 164]} to={[262, 164]} tone="bad" />
        <Arrow from={[262, 178]} to={[104, 178]} tone="bad" />
        <Label x={183} y={196} look="bad" text="back and forth" />
      </Step>
      <Step order={3}>
        <Box x={26} y={208} w={314} h={32} tone="bad" title="✕ 400 to 550 ms" />
      </Step>
      <Box x={366} y={34} w={342} h={216} title="Own boxes" top />
      {["A", "B"].map((name, index) => {
        const x = 386 + index * 162;
        return (
          <g key={name}>
            <Box x={x} y={66} w={140} h={36} tone="room" title={`Core ${String(index + 1)}`} />
            <Step order={index + 4}>
              <rect x={x} y={130} width={140} height={62} rx="10" className={styles.roomOk} />
              <CounterBox x={x + 6} y={136} name={name} />
              <Label x={x + 101} y={165} look="note" text="space" />
              <Arrow from={[x + 35, 105]} to={[x + 35, 127]} tone="ok" />
              <Label x={x + 50} y={121} look="ok" align="start" text="stays here" />
            </Step>
          </g>
        );
      })}
      <Step order={6}>
        <Box x={380} y={208} w={314} h={32} tone="ok" title="✓ 100 to 150 ms" />
      </Step>
    </g>
  );
}

export function CpuCacheSceneArt({ sceneId }: { sceneId: CpuCacheStorySceneId }) {
  switch (sceneId) {
    case "cache-levels":
      return <LevelsScene />;
    case "cache-line-tray":
      return <TrayScene />;
    case "cache-array-vs-list":
      return <ArrayListScene />;
    case "cache-row-vs-column":
      return <RowColumnScene />;
    case "cache-false-sharing":
      return <FalseSharingScene />;
  }
}
