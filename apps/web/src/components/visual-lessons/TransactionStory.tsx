import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step, type BoxTone } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type TransactionStorySceneId = Extract<StorySceneId, `txn-${string}`>;

function AllOrNothingScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Both changes, or none of them" />
      <Box x={20} y={92} w={130} h={80} title="Before" lines={["orders: 0", "stock: 5"]} />
      <Arrow from={[154, 132]} to={[196, 132]} />
      <Box x={200} y={42} w={320} h={180} tone="room" title="One transaction" top />
      <Box x={220} y={170} w={280} h={38} tone="track" title="2 · stock 5 to 4" />
      <Step order={1}>
        <Box x={220} y={76} w={280} h={38} tone="ok" title="1 · INSERT order ✓" />
      </Step>
      <Step order={2}>
        <Box x={220} y={124} w={280} h={36} tone="bad" title="✕ the server crashes here" />
      </Step>
      <Step order={3}>
        <Box x={220} y={170} w={280} h={38} tone="track" title="2 · stock 5 to 4: not done" />
      </Step>
      <Step order={4}>
        {/* A little larger, so it covers the border of the green box. */}
        <Box x={218} y={74} w={284} h={42} tone="track" title="1 · INSERT order: undone" />
      </Step>
      <Step order={5}>
        <Arrow from={[524, 132]} to={[566, 132]} tone="ok" />
        <Box
          x={570}
          y={92}
          w={130}
          h={80}
          tone="ok"
          title="After"
          lines={["orders: 0", "stock: 5"]}
        />
        <Label x={360} y={244} look="note" text="No COMMIT, so nothing stays" />
      </Step>
    </g>
  );
}

function DirtyReadScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Unfinished work stays hidden" />
      <Lanes
        lanes={[
          { x: 100, title: "Asha" },
          { x: 360, title: "Lamp row", tone: "heap", w: 190 },
          { x: 620, title: "Ravi" },
        ]}
      />
      <Box x={265} y={162} w={190} h={64} tone="ok" title="stock 5" lines={["valid"]} />
      <Message order={1} from={100} to={265} y={112} text="1 · UPDATE stock = 4" />
      <Step order={1}>
        <Box x={265} y={82} w={190} h={64} tone="warn" title="stock 4" lines={["not finished"]} />
      </Step>
      <Step order={2}>
        <Box x={30} y={162} w={140} h={42} tone="warn" title="no COMMIT yet" />
        <Label x={532} y={118} look="warn" text="✕ hidden from Ravi" />
      </Step>
      <Message order={3} from={620} to={455} y={182} text="2 · SELECT stock" />
      <Message order={4} from={455} to={620} y={210} text="3 · answer: 5" tone="ok" />
    </g>
  );
}

function SnapshotScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="A report reads the same row twice" />
      <line x1={446} y1={80} x2={446} y2={164} className={styles.laneLine} />
      <Label x={20} y={62} look="strong" align="start" text="The lamp row" />
      <Box x={200} y={40} w={242} h={36} tone="plain" title="stock 5" />
      <Step order={2}>
        <Box x={450} y={40} w={250} h={36} tone="heap" title="somebody commits: stock 4" />
      </Step>

      <Label x={20} y={128} look="strong" align="start" text="READ COMMITTED" />
      <Step order={1}>
        <Box x={216} y={96} w={150} h={54} tone="ok" title="reads 5" lines={["snapshot 1"]} />
      </Step>
      <Step order={3}>
        <Box x={534} y={96} w={150} h={54} tone="warn" title="reads 4" lines={["new snapshot"]} />
      </Step>

      <Label x={20} y={202} look="strong" align="start" text="REPEATABLE READ" />
      <Step order={1}>
        <Box x={200} y={166} w={500} h={62} tone="track" lines={["one snapshot"]} />
        <Box x={216} y={178} w={150} h={38} tone="ok" title="reads 5" />
      </Step>
      <Step order={4}>
        <Box x={534} y={178} w={150} h={38} tone="ok" title="reads 5 again" />
      </Step>
      <Label x={291} y={246} text="first read" />
      <Label x={450} y={246} text="time →" />
      <Label x={609} y={246} text="second read" />
    </g>
  );
}

interface Turn {
  order: number;
  who: "Asha" | "Ravi";
  text: string;
  tone?: BoxTone;
  /** Which way the value goes. Without it, nothing moves. */
  move?: "read" | "write";
  stock: string;
  stockTone?: BoxTone;
}

/** Asha on the left, the stock in the middle, Ravi on the right. Time runs down. */
function StockPanel({ x, title, turns }: { x: number; title: string; turns: readonly Turn[] }) {
  return (
    <g>
      <Box x={x} y={34} w={342} h={216} title={title} top />
      <Label x={x + 66} y={78} look="note" text="Asha" />
      <Label x={x + 171} y={78} look="note" text="stock: 5" />
      <Label x={x + 276} y={78} look="note" text="Ravi" />
      {turns.map(({ order, who, text, tone = "plain", move, stock, stockTone = "heap" }, index) => {
        const y = 86 + index * 31;
        const person = who === "Asha" ? x + 14 : x + 224;
        const near = who === "Asha" ? x + 121 : x + 221;
        const far = who === "Asha" ? x + 144 : x + 198;
        return (
          <Step key={`${who}-${String(index)}`} order={order}>
            <Box x={person} y={y} w={104} h={26} tone={tone} title={text} />
            <Box x={x + 147} y={y} w={48} h={26} tone={stockTone} title={stock} />
            {move ? (
              <Arrow
                from={[move === "read" ? far : near, y + 13]}
                to={[move === "read" ? near : far, y + 13]}
              />
            ) : null}
          </Step>
        );
      })}
    </g>
  );
}

const APP_CALCULATES: readonly Turn[] = [
  { order: 1, who: "Asha", text: "reads 5", move: "read", stock: "5" },
  { order: 2, who: "Ravi", text: "reads 5", move: "read", stock: "5" },
  { order: 3, who: "Asha", text: "writes 4", move: "write", stock: "4" },
  { order: 4, who: "Ravi", text: "writes 4", move: "write", stock: "4", stockTone: "bad" },
];

const POSTGRES_CALCULATES: readonly Turn[] = [
  { order: 5, who: "Asha", text: "stock - 1", move: "write", stock: "4" },
  { order: 5, who: "Ravi", text: "waits", tone: "warn", stock: "4" },
  { order: 6, who: "Asha", text: "COMMIT", move: "write", stock: "4" },
  { order: 6, who: "Ravi", text: "stock - 1", move: "write", stock: "3", stockTone: "ok" },
];

function LostUpdateScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={22}
        look="strong"
        text="Two lamps are sold. Who calculates the new stock?"
      />
      <StockPanel x={12} title="Each app calculates" turns={APP_CALCULATES} />
      <Step order={4}>
        <Box x={26} y={214} w={314} h={28} tone="bad" title="✕ 2 sold, stock down by 1" />
      </Step>
      <StockPanel x={366} title="Postgres calculates" turns={POSTGRES_CALCULATES} />
      <Step order={6}>
        <Box x={380} y={214} w={314} h={28} tone="ok" title="✓ 2 sold, stock down by 2" />
      </Step>
    </g>
  );
}

function SkewPanel({ x, title, first }: { x: number; title: string; first: number }) {
  return (
    <g>
      <Box x={x} y={34} w={342} h={216} title={title} top />
      {["Asha", "Ravi"].map((name, index) => {
        const left = x + 12 + index * 162;
        return (
          <g key={name}>
            <Label x={left + 78} y={76} look="note" text={name} />
            <Step order={first}>
              <Box x={left} y={82} w={156} h={26} title="sees 2 on call" />
            </Step>
            <Step order={first + 1}>
              <Box x={left} y={112} w={156} h={26} title="sets own row off" />
            </Step>
          </g>
        );
      })}
      <Step order={first + 1}>
        <Box x={x + 12} y={142} w={156} h={26} tone="ok" title="COMMIT ✓" />
      </Step>
    </g>
  );
}

function WriteSkewScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The rule: at least 1 person is on call" />
      <SkewPanel x={12} title="A weaker level" first={1} />
      <Step order={3}>
        <Box x={186} y={172} w={156} h={26} tone="ok" title="COMMIT ✓" />
        <Box x={24} y={204} w={318} h={42} tone="bad" title="✕ 0 on call, rule broken" />
      </Step>
      <SkewPanel x={366} title="SERIALIZABLE" first={4} />
      <Step order={6}>
        <Box x={540} y={172} w={156} h={26} tone="warn" title="✕ error 40001" />
        <Box
          x={378}
          y={204}
          w={318}
          h={42}
          tone="ok"
          title="✓ 1 on call: Ravi"
          lines={["his app tries again"]}
        />
      </Step>
    </g>
  );
}

export function TransactionSceneArt({ sceneId }: { sceneId: TransactionStorySceneId }) {
  switch (sceneId) {
    case "txn-all-or-nothing":
      return <AllOrNothingScene />;
    case "txn-dirty-read":
      return <DirtyReadScene />;
    case "txn-snapshot":
      return <SnapshotScene />;
    case "txn-lost-update":
      return <LostUpdateScene />;
    case "txn-write-skew":
      return <WriteSkewScene />;
  }
}
