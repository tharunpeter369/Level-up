import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type PlannerStorySceneId = Extract<StorySceneId, `plan-${string}`>;

function ChoicesScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The planner compares before it starts" />
      <Box x={14} y={102} w={150} h={62} title="SELECT" lines={["orders of Asha"]} />
      <Box
        x={230}
        y={78}
        w={190}
        h={110}
        tone="room"
        title="Planner"
        lines={["statistics:", "1,000,000 orders", "about 11 per user"]}
      />
      <Step order={1}>
        <Arrow from={[168, 133]} to={[226, 133]} />
      </Step>
      <Step order={2}>
        <Arrow from={[424, 112]} to={[492, 86]} />
        <Box x={496} y={48} w={204} h={74} title="Whole table" lines={["cost 19,853"]} />
      </Step>
      <Step order={3}>
        <Arrow from={[424, 154]} to={[492, 180]} />
        <Box x={496} y={144} w={204} h={74} title="Index" lines={["cost 47"]} />
      </Step>
      <Step order={4}>
        <Box
          x={496}
          y={48}
          w={204}
          h={74}
          tone="warn"
          title="Whole table"
          lines={["cost 19,853", "✕ not taken"]}
        />
        <Box
          x={496}
          y={144}
          w={204}
          h={74}
          tone="ok"
          title="Index"
          lines={["cost 47", "✓ cheaper, chosen"]}
        />
      </Step>
      <Label x={325} y={240} look="note" text="nothing has been read yet" />
    </g>
  );
}

const PLAN_LINES = [
  { name: "Limit 10", order: 4, depth: 0 },
  { name: "Sort", order: 3, depth: 1 },
  { name: "Hash Join", order: 2, depth: 2 },
  { name: "Seq Scan orders", order: 1, depth: 3 },
  { name: "Seq Scan users", order: 1, depth: 3 },
];

function ReadTreeScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Read the plan from the inside out" />
      {PLAN_LINES.map(({ name, order, depth }, index) => {
        const x = 20 + depth * 40;
        const y = 38 + index * 43;
        // A line gives its rows to the line one step to the left. For both scans, that is the join.
        const parentBottom = 38 + (depth - 1) * 43 + 28;
        return (
          <g key={name}>
            <Box x={x} y={y} w={170} h={28} tone="card" title={name} />
            {/* The scans light up first. The waste is shown before the join starts. */}
            <Step order={order === 1 ? 1 : order + 1}>
              <Box x={x} y={y} w={170} h={28} tone="room" title={`${String(order)} · ${name}`} />
              {depth > 0 ? (
                <>
                  <path
                    d={`M${String(x - 2)} ${String(y + 14)}H${String(x - 20)}V${String(parentBottom + 10)}`}
                    className={styles.wire}
                  />
                  <path
                    d="M0 0l-9 -6v12z"
                    transform={`translate(${String(x - 20)} ${String(parentBottom + 2)}) rotate(-90)`}
                    className={styles.arrowHead}
                  />
                </>
              ) : null}
            </Step>
          </g>
        );
      })}
      <Step order={2}>
        <Label x={326} y={186} look="bad" align="start" text="✕ 949,925 rows thrown away" />
        <Label x={326} y={228} look="note" align="start" text="100,000 users" />
        <Label x={530} y={186} look="ok" align="start" text="✓ 50,075 left" />
      </Step>
      <Step order={3}>
        <Label x={286} y={143} look="note" align="start" text="50,075 orders with names" />
      </Step>
      <Step order={4}>
        <Label x={246} y={100} look="note" align="start" text="largest first" />
      </Step>
      <Step order={5}>
        <Label x={206} y={57} look="note" align="start" text="10 rows" />
      </Step>
      <Step order={6}>
        <Box
          x={510}
          y={48}
          w={190}
          h={62}
          tone="warn"
          title="8,187 blocks"
          lines={["about 70 ms"]}
        />
      </Step>
    </g>
  );
}

const ROWS_BAR = 248;

/** One side of the comparison: the guess and the reality as bars, then what it led to. */
function EstimatePanel({
  x,
  title,
  expected,
  share,
  tone,
  way,
  detail,
  blocks,
  firstStep,
}: {
  x: number;
  title: string;
  expected: string;
  share: number;
  tone: "ok" | "bad";
  way: string;
  detail: string;
  blocks: string;
  firstStep: number;
}) {
  return (
    <g>
      <Box x={x} y={36} w={280} h={214} title={title} top />
      <Step order={firstStep}>
        <Label x={x + 16} y={80} look="note" align="start" text={`expected: ${expected}`} />
        <rect x={x + 16} y={86} width={ROWS_BAR} height={12} rx="3" className={styles.stackCard} />
        <rect
          x={x + 16}
          y={86}
          width={ROWS_BAR * share}
          height={12}
          rx="1"
          className={styles.workerBody}
        />
        <Label x={x + 16} y={118} look="note" align="start" text="came: 200,000" />
        <rect
          x={x + 16}
          y={124}
          width={ROWS_BAR}
          height={12}
          rx="3"
          className={tone === "ok" ? styles.workerBodyOk : styles.workerBodyBad}
        />
      </Step>
      <Step order={firstStep + 1}>
        <Box x={x + 16} y={148} w={ROWS_BAR} h={46} tone="plain" title={way} lines={[detail]} />
        <Box
          x={x + 16}
          y={202}
          w={ROWS_BAR}
          h={36}
          tone={tone}
          title={`${tone === "ok" ? "✓" : "✕"} ${blocks} blocks`}
        />
      </Step>
    </g>
  );
}

function BadEstimateScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The same query, before and after ANALYZE" />
      <EstimatePanel
        x={11}
        title="Old statistics"
        expected="1"
        share={0.008}
        tone="bad"
        way="Nested loop"
        detail="200,000 searches"
        blocks="601,632"
        firstStep={1}
      />
      <Step order={3}>
        <Box x={312} y={116} w={96} h={40} tone="heap" title="ANALYZE" />
        <Label x={360} y={176} look="note" text="counts again" />
        <Arrow from={[295, 136]} to={[311, 136]} />
        <Arrow from={[410, 136]} to={[426, 136]} />
      </Step>
      <EstimatePanel
        x={429}
        title="New statistics"
        expected="198,920"
        share={0.9946}
        tone="ok"
        way="Hash join"
        detail="users in a Map, one pass"
        blocks="2,466"
        firstStep={4}
      />
    </g>
  );
}

const MERGE_USERS = [1, 2, 3];
const MERGE_ORDERS = [1, 1, 2, 3];

function JoinWaysScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Three ways, each good for something else" />
      <Box x={11} y={36} w={224} h={214} title="Nested loop" top />
      <Box x={248} y={36} w={224} h={214} title="Hash join" top />
      <Box x={485} y={36} w={224} h={214} title="Merge join" top />
      <Label x={123} y={238} look="strong" text="few rows" />
      <Label x={360} y={238} look="strong" text="many rows" />
      <Label x={597} y={238} look="strong" text="both sorted" />

      <Step order={1}>
        <Box x={25} y={78} w={70} h={36} tone="plain" title="Asha" />
        <Arrow from={[98, 96]} to={[145, 96]} />
        <Label x={121} y={87} look="note" text="search" />
        <Box x={149} y={78} w={72} h={36} tone="heap" title="index" />
      </Step>
      <Step order={2}>
        <Arrow from={[185, 117]} to={[185, 145]} />
        {Array.from({ length: 9 }, (_, index) => (
          <rect
            key={index}
            x={26 + index * 22}
            y={150}
            width={19}
            height={26}
            rx="4"
            className={styles.pillBgPrimary}
          />
        ))}
        <Label x={123} y={198} look="note" text="9 orders" />
      </Step>

      <Step order={3}>
        <Box x={262} y={70} w={70} h={24} tone="card" lines={["1 Asha"]} />
        <Box x={262} y={100} w={70} h={24} tone="card" lines={["2 Ravi"]} />
        <Arrow from={[335, 97]} to={[354, 97]} />
        <Box
          x={357}
          y={66}
          w={104}
          h={64}
          tone="heap"
          title="Map in RAM"
          lines={["1: Asha", "2: Ravi"]}
        />
      </Step>
      <Step order={4}>
        {["user 1", "user 2", "user 1"].map((order, index) => (
          <Box key={index} x={262 + index * 68} y={168} w={60} h={26} tone="card" lines={[order]} />
        ))}
        <Arrow from={[292, 165]} to={[372, 134]} />
        <Arrow from={[360, 165]} to={[402, 134]} />
        <Arrow from={[428, 165]} to={[432, 134]} />
        <Label x={360} y={212} look="note" text="orders pass once" />
      </Step>

      <Step order={5}>
        <Label x={552} y={76} text="users" />
        <Label x={642} y={76} text="orders" />
        {MERGE_USERS.map((id, index) => (
          <Box
            key={id}
            x={532}
            y={84 + index * 32}
            w={40}
            h={26}
            tone="card"
            lines={[String(id)]}
          />
        ))}
        {MERGE_ORDERS.map((id, index) => (
          <Box
            key={index}
            x={622}
            y={84 + index * 32}
            w={40}
            h={26}
            tone="card"
            lines={[String(id)]}
          />
        ))}
      </Step>
      <Step order={6}>
        {MERGE_ORDERS.map((id, index) => (
          <line
            key={index}
            x1={574}
            y1={97 + (id - 1) * 32}
            x2={620}
            y2={97 + index * 32}
            className={styles.wire}
          />
        ))}
        <Arrow from={[514, 86]} to={[514, 174]} />
        <Arrow from={[680, 86]} to={[680, 206]} />
      </Step>
    </g>
  );
}

const DISK_PARTS = [1, 2, 3];

function SortSpillScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={250} y={24} look="strong" text="Sort everything with a small desk" />
      <Label x={611} y={24} look="strong" text="Only the first 10" />
      <line x1={508} y1={40} x2={508} y2={246} className={styles.laneLine} />
      <Box x={14} y={56} w={160} h={136} title="Desk: work_mem" top />
      {["500", "1200", "300", "200"].map((total, index) => (
        <g key={total} className={index < 2 ? styles.cardPop1 : styles.cardPop3}>
          <Box
            x={26 + (index % 2) * 70}
            y={94 + Math.floor(index / 2) * 30}
            w={64}
            h={24}
            tone="card"
            lines={[total]}
          />
        </g>
      ))}
      <Step order={1}>
        <Box x={26} y={162} w={136} h={24} tone="warn" title="full at 4 MB" />
      </Step>
      {DISK_PARTS.map((part, index) => (
        <g key={part}>
          <Step order={part + 1}>
            <Arrow from={[178, 124]} to={[230, 76 + index * 48]} />
            <Box
              x={234}
              y={55 + index * 48}
              w={110}
              h={42}
              tone="heap"
              title={`disk part ${String(part)}`}
              lines={["sorted"]}
            />
          </Step>
          <Step order={5}>
            <Arrow from={[348, 76 + index * 48]} to={[394, 114 + index * 10]} tone="ok" />
          </Step>
        </g>
      ))}
      <Step order={5}>
        <Box x={398} y={96} w={92} h={56} tone="ok" title="✓ all sorted" />
        <Label x={250} y={226} look="note" text="external merge, Disk: 17,704 kB" />
      </Step>
      <Step order={6}>
        <Box
          x={526}
          y={82}
          w={170}
          h={84}
          tone="ok"
          title="LIMIT 10 + index"
          lines={["already in order", "✓ no sort"]}
        />
      </Step>
    </g>
  );
}

export function PlannerSceneArt({ sceneId }: { sceneId: PlannerStorySceneId }) {
  switch (sceneId) {
    case "plan-choices":
      return <ChoicesScene />;
    case "plan-read-tree":
      return <ReadTreeScene />;
    case "plan-bad-estimate":
      return <BadEstimateScene />;
    case "plan-join-ways":
      return <JoinWaysScene />;
    case "plan-sort-spill":
      return <SortSpillScene />;
  }
}
