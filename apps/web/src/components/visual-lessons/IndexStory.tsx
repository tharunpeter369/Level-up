import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type IndexStorySceneId = Extract<StorySceneId, `index-${string}`>;

// 120 squares stand for 7,353 blocks. They are read in six parts, so the counter can run.
const PARTS = [
  { count: "1,226", hits: [7] },
  { count: "2,451", hits: [2, 17] },
  { count: "3,677", hits: [12] },
  { count: "4,902", hits: [5, 14] },
  { count: "6,128", hits: [9] },
  { count: "7,353", hits: [0, 18] },
];
const SQUARES = Array.from({ length: 20 }, (_, index) => index);

function FullScanScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="orders: 7,353 blocks of 8 KB" />
      <Label x={700} y={50} align="end" text="1 square = about 61 blocks" />
      <Label x={20} y={50} look="note" align="start" text="read from left to right →" />
      {PARTS.map(({ count, hits }, part) => {
        const x = 20 + part * 114;
        const squareAt = (square: number) => ({
          x: x + Math.floor(square / 4) * 22,
          y: 60 + (square % 4) * 24,
          width: 20,
          height: 21,
          rx: 4,
        });
        return (
          <g key={count}>
            {SQUARES.map((square) => (
              <rect key={square} {...squareAt(square)} className={styles.stackCard} />
            ))}
            <Step order={part + 1}>
              {SQUARES.map((square) => (
                <rect
                  key={square}
                  {...squareAt(square)}
                  className={hits.includes(square) ? styles.roomOk : styles.pillBgWarn}
                />
              ))}
              {hits.map((square) => (
                <Label
                  key={square}
                  x={squareAt(square).x + 10}
                  y={squareAt(square).y + 15}
                  look="ok"
                  text="✓"
                />
              ))}
              <rect x={x} y={164} width={108} height={6} rx="3" className={styles.workerBodyWarn} />
              <Label x={x + 108} y={187} look="warn" align="end" text={count} />
            </Step>
          </g>
        );
      })}
      <Label x={20} y={187} look="note" align="start" text="blocks read:" />
      <Step order={6}>
        <Box x={20} y={204} w={330} h={38} tone="ok" title="✓ found: 9 orders of Asha" />
        <Box x={370} y={204} w={330} h={38} tone="warn" title="all 7,353 blocks were read" />
      </Step>
    </g>
  );
}

const BRANCHES = ["1 to 25,000", "to 50,000", "to 75,000", "to 100,000"];
const TABLE_BLOCKS = Array.from({ length: 9 }, (_, index) => index);

function TreeWalkScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Three steps down, then straight to the rows" />
      {BRANCHES.map((range, index) => (
        <g key={range}>
          <line x1={255} y1={64} x2={70 + index * 122} y2={92} className={styles.laneLine} />
          <Box x={14 + index * 122} y={92} w={112} h={32} tone="card" lines={[range]} />
        </g>
      ))}
      <Box x={185} y={36} w={140} h={28} tone="card" title="root" />
      <Step order={1}>
        <Box x={185} y={36} w={140} h={28} tone="room" title="1 · root" />
      </Step>
      <Step order={2}>
        <Arrow from={[255, 66]} to={[78, 90]} />
        <Box x={14} y={92} w={112} h={32} tone="room" lines={["2 · 1 to 25,000"]} />
      </Step>
      <Step order={3}>
        <Arrow from={[70, 126]} to={[70, 146]} />
        <Box x={14} y={148} w={190} h={32} tone="room" title="3 · user 1: 9 addresses" />
      </Step>
      <Label x={520} y={225} look="note" align="start" text="9 blocks of the table" />
      {TABLE_BLOCKS.map((block) => (
        <rect
          key={block}
          x={14 + block * 54}
          y={206}
          width={46}
          height={30}
          rx="6"
          className={styles.stackCard}
        />
      ))}
      <Step order={4}>
        {TABLE_BLOCKS.map((block) => (
          <g key={block}>
            <line
              x1={40 + block * 17}
              y1={181}
              x2={37 + block * 54}
              y2={206}
              className={styles.wireOk}
            />
            <Box x={14 + block * 54} y={206} w={46} h={30} tone="ok" title="✓" />
          </g>
        ))}
      </Step>
      <Step order={5}>
        <Box
          x={526}
          y={70}
          w={180}
          h={76}
          tone="ok"
          title="3 + 9 = 12 blocks"
          lines={["3 in the index", "9 in the table"]}
        />
        <Label x={616} y={170} text="without index: 7,353" />
      </Step>
    </g>
  );
}

/** A piece of an index: entries with a date and a total. */
function Entries({ x, y, rows }: { x: number; y: number; rows: readonly (readonly string[])[] }) {
  return rows.map(([date = "", total = ""], index) => (
    <g key={total}>
      <Box x={x} y={y + index * 28} w={150} h={24} tone="card" />
      <Label x={x + 42} y={y + 16 + index * 28} look="note" text={date} />
      <Label x={x + 112} y={y + 16 + index * 28} look="note" text={total} />
    </g>
  ));
}

function CompositeOrderScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Wanted: pending, total over 1500, the newest 20" />
      <Box x={11} y={36} w={342} h={214} title="(status, created_at, total)" top />
      <Box x={367} y={36} w={342} h={214} title="(status, total, created_at)" top />
      <Label x={182} y={76} look="note" text="sorted by date, newest first" />
      <Label x={538} y={76} look="note" text="sorted by total, dates mixed" />
      <Step order={1}>
        <Entries
          x={52}
          y={88}
          rows={[
            ["26 Nov", "1536"],
            ["26 Nov", "1995"],
            ["26 Nov", "1996"],
          ]}
        />
        <Arrow from={[32, 88]} to={[32, 168]} tone="ok" />
      </Step>
      <Step order={2}>
        <Label x={214} y={134} look="ok" align="start" text="✓ stop after 20" />
      </Step>
      <Step order={3}>
        <Box x={25} y={208} w={314} h={32} tone="ok" title="✓ 12 blocks" />
      </Step>
      <Step order={4}>
        <Entries
          x={408}
          y={88}
          rows={[
            ["3 May", "1501"],
            ["9 Jan", "1502"],
            ["20 Aug", "1503"],
          ]}
        />
        <Arrow from={[388, 88]} to={[388, 168]} tone="bad" />
        <Label x={570} y={134} look="bad" align="start" text="✕ read all 12,908" />
      </Step>
      <Step order={5}>
        <Box x={381} y={174} w={314} h={28} tone="warn" title="then sort 12,908 orders by date" />
      </Step>
      <Step order={6}>
        <Box x={381} y={208} w={314} h={32} tone="bad" title="✕ 6,195 blocks" />
      </Step>
    </g>
  );
}

const INDEX_ENTRIES = [
  { user: "user 1", total: "500" },
  { user: "user 1", total: "200" },
  { user: "user 2", total: "1200" },
];

function CoveringScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The index has everything the question needs" />
      <Box x={14} y={42} w={250} h={146} title="index (user_id) INCLUDE (total)" top />
      <Box x={530} y={42} w={176} h={146} tone="track" />
      <Label x={618} y={110} look="strong" text="table orders" />
      <Box x={330} y={84} w={120} h={62} title="sum" />
      {INDEX_ENTRIES.map(({ user, total }, index) => (
        <g key={total}>
          <Box x={52} y={74 + index * 28} w={190} h={24} tone="card" />
          <Label x={100} y={90 + index * 28} look="note" text={user} />
          <Label x={194} y={90 + index * 28} look="note" text={total} />
          <Step order={index + 1}>
            <Box x={164} y={75 + index * 28} w={62} h={22} tone="ok" title={total} />
          </Step>
        </g>
      ))}
      <Label x={147} y={176} look="note" text="… and so on" />
      <Step order={1}>
        <Arrow from={[34, 76]} to={[34, 160]} tone="ok" />
      </Step>
      <Step order={4}>
        <Arrow from={[268, 115]} to={[326, 115]} tone="ok" />
        <Box x={330} y={84} w={120} h={62} tone="ok" title="✓ sum" lines={["10,055 orders"]} />
      </Step>
      <Step order={5}>
        <line x1={454} y1={115} x2={526} y2={115} className={styles.wireBad} />
        <Label x={490} y={106} look="bad" text="✕" />
        <Label x={618} y={130} look="bad" text="✕ not opened" />
      </Step>
      <Step order={6}>
        <Box x={14} y={204} w={340} h={40} tone="ok" title="✓ 31 blocks" />
        <Box
          x={366}
          y={204}
          w={340}
          h={40}
          tone="warn"
          title="5,507 blocks without total in the index"
        />
      </Step>
    </g>
  );
}

function NotUsedScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Three questions a sorted list cannot help with" />
      <Box x={11} y={40} w={222} h={148} />
      <Box x={249} y={40} w={222} h={148} />
      <Box x={487} y={40} w={222} h={148} />
      <Label x={122} y={62} look="mono" text="LOWER(email) = 'asha@…'" />
      <Label x={360} y={62} look="mono" text="email LIKE '%asha%'" />
      <Label x={598} y={62} look="mono" text="status = 'paid'" />

      <Step order={1}>
        <Box x={25} y={76} w={194} h={26} tone="card" lines={["index sorted by: email"]} />
        <Box x={25} y={108} w={194} h={26} tone="card" lines={["asked for: LOWER(email)"]} />
        <Box x={25} y={144} w={194} h={32} tone="bad" title="✕ sorted differently" />
      </Step>
      <Step order={2}>
        {["a…", "b…", "c…", "…", "z…"].map((letter, index) => (
          <Box
            key={letter}
            x={263 + index * 40}
            y={76}
            w={34}
            h={26}
            tone="card"
            lines={[letter]}
          />
        ))}
        <Label x={360} y={125} look="note" text="where to start: ?" />
        <Box x={263} y={144} w={194} h={32} tone="bad" title="✕ beginning unknown" />
      </Step>
      <Step order={3}>
        <rect x={501} y={76} width={194} height={26} rx="6" className={styles.stackCard} />
        <rect x={501} y={76} width={174.6} height={26} rx="6" className={styles.pillBgWarn} />
        <Label x={588} y={93} look="warn" text="paid" />
        <Label x={598} y={125} look="note" text="needs most rows anyway" />
        <Box x={501} y={144} w={194} h={32} tone="warn" title="90% of all rows" />
      </Step>
      <Step order={4}>
        <Arrow from={[122, 190]} to={[200, 208]} />
        <Arrow from={[360, 190]} to={[360, 208]} />
        <Arrow from={[598, 190]} to={[520, 208]} />
        <Box x={160} y={211} w={400} h={36} tone="room" title="Seq Scan: read the whole table" />
      </Step>
    </g>
  );
}

export function IndexSceneArt({ sceneId }: { sceneId: IndexStorySceneId }) {
  switch (sceneId) {
    case "index-full-scan":
      return <FullScanScene />;
    case "index-tree-walk":
      return <TreeWalkScene />;
    case "index-composite-order":
      return <CompositeOrderScene />;
    case "index-covering":
      return <CoveringScene />;
    case "index-not-used":
      return <NotUsedScene />;
  }
}
