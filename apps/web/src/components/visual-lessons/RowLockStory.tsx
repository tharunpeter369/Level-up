import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type RowLockStorySceneId = Extract<StorySceneId, `lock-${string}`>;

const BUYERS = [
  { x: 100, title: "Asha" },
  { x: 360, title: "Lamp row", tone: "heap" as const },
  { x: 620, title: "Ravi" },
];

function LastLampScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Both look first, then both buy" />
      <Lanes lanes={BUYERS} bottom={200} />
      <Step order={1}>
        <Box x={310} y={80} w={100} h={24} title="stock 1" />
      </Step>
      <Message order={1} from={310} to={100} y={96} text="1 · SELECT: 1 left" />
      <Step order={2}>
        <Box x={310} y={110} w={100} h={24} title="stock 1" />
      </Step>
      <Message order={2} from={410} to={620} y={126} text="2 · SELECT: 1 left" />
      <Message order={3} from={100} to={310} y={156} text="3 · buys" />
      <Step order={3}>
        <Box x={310} y={140} w={100} h={24} title="stock 0" />
      </Step>
      <Message order={4} from={620} to={410} y={186} text="4 · buys too" />
      <Step order={4}>
        <Box x={310} y={170} w={100} h={24} tone="bad" title="stock -1 ✕" />
      </Step>
      <Step order={5}>
        <Box x={35} y={208} w={130} h={36} title="order: Asha" />
        <Box x={555} y={208} w={130} h={36} title="order: Ravi" />
        <Box x={260} y={208} w={200} h={36} tone="bad" title="✕ 1 lamp, 2 orders" />
      </Step>
    </g>
  );
}

function Padlock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)})`}>
      <path d="M-6 0v-5a6 6 0 0 1 12 0v5" className={styles.wireWarn} />
      <rect x={-10} y={0} width={20} height={14} rx="3" className={styles.workerBodyWarn} />
    </g>
  );
}

function ForUpdateScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="FOR UPDATE: one owner at a time" />
      <Lanes
        lanes={[
          { x: 80, title: "Normal read", tone: "plain" },
          { x: 230, title: "Asha" },
          { x: 420, title: "Lamp row", tone: "heap", w: 140 },
          { x: 630, title: "Ravi" },
        ]}
      />
      <Message order={1} from={230} to={350} y={98} text="1 · FOR UPDATE" />
      <Step order={1}>
        <Box x={350} y={80} w={140} h={90} tone="warn" />
        <Padlock x={420} y={100} />
        <Label x={420} y={134} look="warn" text="locked by Asha" />
        <Label x={420} y={154} look="note" text="stock 1" />
      </Step>
      <Message order={2} from={630} to={490} y={98} text="2 · FOR UPDATE" />
      <Step order={2}>
        <Box x={570} y={112} w={120} h={76} tone="warn" title="waits" />
      </Step>
      <Message order={3} from={350} to={80} y={156} text="SELECT: 1, no waiting" tone="ok" />
      <Message order={4} from={230} to={350} y={196} text="3 · buys, COMMIT" />
      <Step order={4}>
        <Box x={350} y={178} w={140} h={62} title="stock 0" lines={["lock is gone"]} />
      </Step>
      <Message order={5} from={490} to={630} y={208} text="4 · reads 0" />
      <Step order={6}>
        <Box x={570} y={216} w={120} h={30} tone="ok" title="sold out" />
      </Step>
    </g>
  );
}

function VersionScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="No lock: the version shows who was late" />
      <Lanes lanes={BUYERS} />
      <Box x={290} y={78} w={140} h={42} title="price 500" lines={["version 1"]} />
      <Message order={1} from={290} to={100} y={104} text="opens version 1" />
      <Message order={1} from={430} to={620} y={104} text="opens version 1" />
      <Message order={2} from={100} to={290} y={144} text="550 WHERE version = 1" />
      <Step order={3}>
        <Box x={290} y={130} w={140} h={42} tone="ok" title="price 550" lines={["version 2"]} />
      </Step>
      <Message order={3} from={290} to={100} y={168} text="1 row changed ✓" tone="ok" />
      <Message order={4} from={620} to={430} y={196} text="600 WHERE version = 1" />
      <Step order={5}>
        <Box x={290} y={182} w={140} h={42} title="still 550" lines={["version 2"]} />
        <Arrow from={[434, 220]} to={[616, 220]} />
        <g className={styles.messageText}>
          <Label x={525} y={213} look="warn" text="0 rows changed" />
        </g>
      </Step>
      <Step order={6}>
        <Box x={535} y={226} w={170} h={26} tone="warn" title="somebody was faster" />
      </Step>
    </g>
  );
}

function DeadlockScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Each holds what the other one wants" />
      <Box x={280} y={40} w={160} h={44} tone="heap" title="row 7 · Lamp" />
      <Box x={280} y={146} w={160} h={44} tone="heap" title="row 8 · Mug" />
      <Box x={24} y={78} w={150} h={40} tone="room" title="Asha" />
      <Box x={546} y={78} w={150} h={40} tone="room" title="Ravi" />
      <Step order={1}>
        <Arrow from={[178, 88]} to={[276, 62]} tone="ok" />
        <Label x={214} y={62} look="ok" text="1 · holds" />
      </Step>
      <Step order={2}>
        <Arrow from={[542, 108]} to={[444, 168]} tone="ok" />
        <Label x={522} y={156} look="ok" text="2 · holds" />
      </Step>
      <Step order={3}>
        <Arrow from={[178, 108]} to={[276, 168]} tone="bad" />
        <Label x={198} y={156} look="bad" text="3 · waits" />
      </Step>
      <Step order={4}>
        <Arrow from={[542, 88]} to={[444, 62]} tone="bad" />
        <Label x={506} y={62} look="bad" text="4 · waits" />
      </Step>
      <Step order={5}>
        <Label x={360} y={110} look="bad" text="a circle" />
        <Label x={360} y={128} look="note" text="after about 1 s, Postgres ends one" />
        <Box x={24} y={166} w={150} h={34} tone="bad" title="✕ error 40P01" />
        <Box x={546} y={166} w={150} h={34} tone="ok" title="✓ goes on" />
      </Step>
      <Step order={6}>
        <Box
          x={180}
          y={210}
          w={360}
          h={36}
          tone="ok"
          title="Cure: everyone locks by id, 7 then 8"
        />
      </Step>
    </g>
  );
}

const JOB_X = [164, 302, 440, 578] as const;
const JOB_WIDTH = 112;

/** One worker walks along the list: past the locked jobs, to the first free one. */
function WorkerRow({ worker, y, first }: { worker: number; y: number; first: number }) {
  return (
    <g>
      <Box x={16} y={y} w={118} h={38} tone="room" title={`Worker ${String(worker)}`} />
      {JOB_X.slice(0, worker).map((x, index) => {
        const takes = index === worker - 1;
        return (
          <Step key={x} order={takes && worker > 1 ? first + 1 : first}>
            <Arrow from={[x - 26, y + 19]} to={[x - 3, y + 19]} tone={takes ? "ok" : "primary"} />
            <Box
              x={x}
              y={y}
              w={JOB_WIDTH}
              h={38}
              tone={takes ? "ok" : "track"}
              {...(takes
                ? { title: `✓ takes job ${String(worker)}` }
                : { lines: ["locked, skip"] })}
            />
          </Step>
        );
      })}
    </g>
  );
}

function SkipLockedScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Nobody waits: skip the locked jobs" />
      {JOB_X.map((x, index) => (
        <Box
          key={x}
          x={x}
          y={38}
          w={JOB_WIDTH}
          h={34}
          tone="heap"
          title={`job ${String(index + 1)}`}
        />
      ))}
      <WorkerRow worker={1} y={84} first={1} />
      <WorkerRow worker={2} y={130} first={2} />
      <WorkerRow worker={3} y={176} first={4} />
      <Label x={JOB_X[3] + JOB_WIDTH / 2} y={92} look="note" text="still free" />
      <Step order={6}>
        <Label x={360} y={240} look="ok" text="Our test: 10 workers, 200 jobs, none taken twice" />
      </Step>
    </g>
  );
}

export function RowLockSceneArt({ sceneId }: { sceneId: RowLockStorySceneId }) {
  switch (sceneId) {
    case "lock-last-ticket":
      return <LastLampScene />;
    case "lock-for-update":
      return <ForUpdateScene />;
    case "lock-version":
      return <VersionScene />;
    case "lock-deadlock":
      return <DeadlockScene />;
    case "lock-skip-locked":
      return <SkipLockedScene />;
  }
}
