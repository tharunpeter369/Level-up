import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, type BoxTone, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type ReplicationStorySceneId = Extract<StorySceneId, `replica-${string}`>;

/** A server that holds orders 1 and 2. Order 3 is drawn separately, when it arrives. */
function BookServer({ x, y, title, tone }: { x: number; y: number; title: string; tone: BoxTone }) {
  return (
    <Box x={x} y={y} w={130} h={88} tone={tone} title={title} lines={["order 1", "order 2"]} top />
  );
}

function NewOrder({ x, y }: { x: number; y: number }) {
  return <Label x={x + 65} y={y + 75} look="ok" text="✓ order 3" />;
}

function CopiesScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="One place to write, three places to read" />
      <Box x={14} y={84} w={90} h={52} title="App" />
      <BookServer x={204} y={66} title="Primary" tone="room" />
      <BookServer x={424} y={42} title="Copy 1" tone="plain" />
      <BookServer x={424} y={156} title="Copy 2" tone="plain" />
      <Step order={1}>
        <Arrow from={[108, 110]} to={[200, 110]} />
        <Label x={154} y={101} look="note" text="write order 3" />
        <NewOrder x={204} y={66} />
      </Step>
      <Step order={2}>
        <Arrow from={[338, 104]} to={[420, 88]} tone="ok" />
        <Arrow from={[338, 126]} to={[420, 192]} tone="ok" />
        <Label x={372} y={82} look="ok" text="order 3" />
        <Label x={360} y={180} look="ok" text="order 3" />
      </Step>
      <Step order={3}>
        <NewOrder x={424} y={42} />
        <NewOrder x={424} y={156} />
      </Step>
      <Step order={4}>
        <Box x={229} y={200} w={80} h={40} tone="card" lines={["readers"]} />
        <Arrow from={[269, 197]} to={[269, 158]} />
        <Box x={626} y={66} w={80} h={40} tone="card" lines={["readers"]} />
        <Arrow from={[622, 86]} to={[558, 86]} />
        <Box x={626} y={180} w={80} h={40} tone="card" lines={["readers"]} />
        <Arrow from={[622, 200]} to={[558, 200]} />
      </Step>
    </g>
  );
}

function LagScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text='The user hears "done" before the copy has it' />
      <Box x={14} y={76} w={90} h={110} title="User" />
      <Box x={218} y={76} w={140} h={110} tone="ok" title="Primary" lines={["orders 1 to 20"]} />
      <Box
        x={576}
        y={76}
        w={130}
        h={110}
        tone="warn"
        title="Copy: behind"
        lines={["orders 1 to 16"]}
      />
      <Step order={1}>
        <Arrow from={[108, 108]} to={[214, 108]} />
        <Label x={161} y={99} look="note" text="1 · order 20" />
      </Step>
      <Step order={2}>
        <Arrow from={[214, 156]} to={[108, 156]} tone="ok" />
        <Label x={161} y={176} look="ok" text='2 · "done"' />
      </Step>
      <Step order={3}>
        <Arrow from={[362, 160]} to={[572, 160]} />
        <g className={styles.queueBob}>
          {[20, 19, 18, 17].map((order, index) => (
            <Box
              key={order}
              x={372 + index * 48}
              y={108}
              w={42}
              h={36}
              tone="heap"
              title={String(order)}
            />
          ))}
        </g>
        <Label x={467} y={96} look="warn" text="still on their way" />
        <Label x={467} y={180} look="note" text="messages to the copy" />
      </Step>
    </g>
  );
}

const WRITES = Array.from({ length: 20 }, (_, index) => index + 1);

function FailoverScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The copy takes over with what it has" />
      <Box x={60} y={42} w={170} h={58} tone="bad" title="Primary" lines={["✕ broken"]} />
      <Box x={450} y={42} w={210} h={58} title="Copy" lines={["has 16 orders"]} />
      <Step order={1}>
        <Arrow from={[234, 71]} to={[446, 71]} tone="ok" />
        <Label x={340} y={62} look="ok" text="takes over" />
        <Box
          x={450}
          y={42}
          w={210}
          h={58}
          tone="ok"
          title="New primary"
          lines={["has 16 orders"]}
        />
      </Step>
      <Step order={2}>
        <Label x={60} y={130} look="strong" align="start" text="Confirmed: 20" />
        {WRITES.map((n) => (
          <Box
            key={n}
            x={60 + (n - 1) * 30}
            y={140}
            w={27}
            h={32}
            tone="card"
            lines={[String(n)]}
          />
        ))}
      </Step>
      <Step order={3}>
        {WRITES.slice(0, 16).map((n) => (
          <Box key={n} x={60 + (n - 1) * 30} y={140} w={27} h={32} tone="ok" lines={[String(n)]} />
        ))}
        <Label x={298} y={192} look="ok" text="✓ the new primary has these 16" />
      </Step>
      <Step order={4}>
        {WRITES.slice(16).map((n) => (
          <Box key={n} x={60 + (n - 1) * 30} y={140} w={27} h={32} tone="bad" lines={["✕"]} />
        ))}
        <Label x={598} y={192} look="bad" text="✕ lost: 4" />
      </Step>
      <Step order={5}>
        <Box
          x={180}
          y={210}
          w={360}
          h={36}
          tone="ok"
          title="If it waits for a copy: 20 of 20 kept"
        />
      </Step>
    </g>
  );
}

function ShardsScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Each server has its own users" />
      <Box x={14} y={66} w={120} h={46} tone="card" title="Asha's order" />
      <Box x={14} y={164} w={120} h={46} tone="card" title="Ravi's order" />
      <Box x={226} y={78} w={150} h={120} tone="heap" title="Router" lines={["looks at user_id"]} />
      <Box x={530} y={42} w={170} h={58} tone="ok" title="Shard 1" lines={["rows of Asha"]} />
      <Box x={530} y={112} w={170} h={58} tone="ok" title="Shard 2" lines={["rows of Ravi"]} />
      <Box x={530} y={182} w={170} h={58} tone="ok" title="Shard 3" lines={["rows of Meera"]} />
      <Step order={1}>
        <Arrow from={[138, 89]} to={[222, 110]} />
      </Step>
      <Step order={2}>
        <Arrow from={[380, 108]} to={[526, 71]} tone="ok" />
        <Label x={442} y={75} look="ok" text="Asha's order" />
      </Step>
      <Step order={3}>
        <Arrow from={[138, 187]} to={[222, 166]} />
      </Step>
      <Step order={4}>
        <Arrow from={[380, 141]} to={[526, 141]} tone="ok" />
        <Label x={453} y={159} look="ok" text="Ravi's order" />
      </Step>
    </g>
  );
}

const SHARD_WORK = [
  { name: "Shard 1", percent: 12 },
  { name: "Shard 2", percent: 12 },
  { name: "Shard 3", percent: 62 },
  { name: "Shard 4", percent: 13 },
];
const FULL_BAR = 440;

function HotShardScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="How the orders are divided in our simulation" />
      {SHARD_WORK.map(({ name, percent }, index) => {
        const y = 44 + index * 52;
        const hot = percent > 50;
        const width = (FULL_BAR * percent) / 100;
        return (
          <g key={name}>
            <Label x={20} y={y + 25} look="strong" align="start" text={name} />
            <rect x={96} y={y} width={FULL_BAR} height={40} rx="8" className={styles.stackCard} />
            <Step order={hot ? 2 : 1}>
              <rect
                x={96}
                y={y}
                width={width}
                height={40}
                rx="8"
                className={hot ? styles.pillBgBad : styles.pillBgOk}
              />
              {hot ? (
                <>
                  <Label
                    x={96 + FULL_BAR / 4}
                    y={y + 24}
                    look="bad"
                    text="one big customer: half"
                  />
                  <line
                    x1={96 + FULL_BAR / 2}
                    y1={y}
                    x2={96 + FULL_BAR / 2}
                    y2={y + 40}
                    className={styles.wireBad}
                  />
                  <Label x={96 + (FULL_BAR / 2 + width) / 2} y={y + 24} look="bad" text="others" />
                </>
              ) : null}
              <Label
                x={552}
                y={y + 25}
                look={hot ? "bad" : "ok"}
                align="start"
                text={hot ? `${String(percent)} % · very busy` : `${String(percent)} % · calm`}
              />
            </Step>
          </g>
        );
      })}
    </g>
  );
}

const HASHES = Array.from({ length: 12 }, (_, index) => index);
const SERVERS = ["A", "B", "C", "D"];
const serverOf = (hash: number, count: number) => SERVERS[hash % count] ?? "";

const RING = { x: 552, y: 134, inner: 50, outer: 86 };

function ringPoint(degrees: number, radius: number) {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return [
    (RING.x + radius * Math.cos(angle)).toFixed(1),
    (RING.y + radius * Math.sin(angle)).toFixed(1),
  ].join(" ");
}

/** One piece of the ring, from one angle to another (0 is the top, clockwise). */
function RingPiece({
  from,
  to,
  text,
  isNew = false,
}: {
  from: number;
  to: number;
  text?: string;
  isNew?: boolean;
}) {
  const { inner, outer } = RING;
  const path = [
    `M${ringPoint(from, outer)}`,
    `A${String(outer)} ${String(outer)} 0 0 1 ${ringPoint(to, outer)}`,
    `L${ringPoint(to, inner)}`,
    `A${String(inner)} ${String(inner)} 0 0 0 ${ringPoint(from, inner)}Z`,
  ].join("");
  const [x, y] = ringPoint((from + to) / 2, (inner + outer) / 2)
    .split(" ")
    .map(Number);
  return (
    <g>
      <path d={path} className={isNew ? styles.roomOk : styles.stackCard} />
      {text ? (
        <Label x={x ?? 0} y={(y ?? 0) + 5} look={isNew ? "ok" : "strong"} text={text} />
      ) : null}
    </g>
  );
}

// Six pieces of 60 degrees. D takes the first 27.6 degrees of three of them: 23 percent of the ring.
const PIECES = ["A", "B", "C", "A", "B", "C"].map((server, index) => ({
  server,
  start: index * 60,
  taken: index % 2 === 0 ? 27.6 : 0,
}));

function RingScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={190} y={24} look="strong" text="Hash modulo number of servers" />
      <Label x={14} y={60} align="start" text="hash" />
      <Label x={220} y={131} text="each letter is a server" />
      <Label x={14} y={101} look="note" align="start" text="3 servers" />
      <Label x={14} y={161} look="note" align="start" text="4 servers" />
      {HASHES.map((hash) => {
        const x = 76 + hash * 24;
        const before = serverOf(hash, 3);
        const after = serverOf(hash, 4);
        const moved = before !== after;
        return (
          <g key={hash}>
            <Label x={x + 11} y={60} look="mono" text={String(hash)} />
            <Box x={x} y={80} w={22} h={34} tone="card" title={before} />
            <Step order={2}>
              <Box x={x} y={140} w={22} h={34} tone={moved ? "bad" : "ok"} title={after} />
            </Step>
          </g>
        );
      })}
      <Step order={3}>
        <Label x={111} y={194} look="ok" text="✓ stay" />
        <Label x={256} y={194} look="bad" text="✕ on another server now" />
        <Label x={190} y={238} look="bad" text="✕ 75 % of the keys move" />
      </Step>

      <Label x={552} y={24} look="strong" text="Hash ring" />
      {PIECES.map(({ server, start, taken }) => (
        <g key={start}>
          <RingPiece from={start} to={start + 60} />
          <RingPiece from={start + taken} to={start + 60} text={server} />
        </g>
      ))}
      <Step order={4}>
        {PIECES.filter(({ taken }) => taken > 0).map(({ start, taken }) => (
          <RingPiece key={start} from={start} to={start + taken} text="D" isNew />
        ))}
        <Label x={552} y={131} look="ok" text="new" />
        <Label x={552} y={147} look="ok" text="server D" />
      </Step>
      <Step order={5}>
        <Label x={552} y={238} look="ok" text="✓ 23 % move, only to D" />
      </Step>
    </g>
  );
}

export function ReplicationSceneArt({ sceneId }: { sceneId: ReplicationStorySceneId }) {
  switch (sceneId) {
    case "replica-copies":
      return <CopiesScene />;
    case "replica-lag":
      return <LagScene />;
    case "replica-failover":
      return <FailoverScene />;
    case "replica-shards":
      return <ShardsScene />;
    case "replica-hot-shard":
      return <HotShardScene />;
    case "replica-ring":
      return <RingScene />;
  }
}
