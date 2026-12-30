import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, type BoxTone, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type SqlStorySceneId = Extract<StorySceneId, `sql-${string}`>;

type Look = "note" | "ok" | "warn" | "bad";

/** The middle of column `index`, for tables whose columns have different widths. */
function columnCenter(x: number, widths: readonly number[], index: number) {
  const before = widths.slice(0, index).reduce((sum, width) => sum + width, 0);
  return x + before + (widths[index] ?? 0) / 2;
}

function Columns({
  x,
  y,
  widths,
  names,
}: {
  x: number;
  y: number;
  widths: readonly number[];
  names: readonly string[];
}) {
  return names.map((name, index) => (
    <Label key={name} x={columnCenter(x, widths, index)} y={y} text={name} />
  ));
}

/** One table row: a box with one text per column. An empty text leaves room for something else. */
function Row({
  x,
  y,
  h = 30,
  widths,
  cells,
  tone = "card",
  look = "note",
}: {
  x: number;
  y: number;
  h?: number;
  widths: readonly number[];
  cells: readonly string[];
  tone?: BoxTone;
  look?: Look;
}) {
  return (
    <g>
      <Box x={x} y={y} w={widths.reduce((sum, width) => sum + width, 0)} h={h} tone={tone} />
      {cells.map((cell, index) =>
        cell ? (
          <Label
            key={`${String(index)}-${cell}`}
            x={columnCenter(x, widths, index)}
            y={y + h / 2 + 4}
            look={look}
            text={cell}
          />
        ) : null,
      )}
    </g>
  );
}

const JOIN_USERS = { x: 40, widths: [80, 60] };
const JOIN_ORDERS = { x: 430, widths: [90, 80, 80] };
const JOIN_RESULT = { x: 215, widths: [100, 90, 100] };
const PAIRS = [
  { name: "Asha", id: "1", order: "101", total: "500" },
  { name: "Ravi", id: "2", order: "102", total: "1200" },
];

function JoinScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The order knows a number, the user has the name" />
      <Label x={110} y={48} look="strong" text="users" />
      <Label x={555} y={48} look="strong" text="orders" />
      <Label x={196} y={186} look="strong" align="end" text="Result" />
      <Columns {...JOIN_USERS} y={65} names={["name", "id"]} />
      <Columns {...JOIN_ORDERS} y={65} names={["user_id", "order", "total"]} />
      <Columns {...JOIN_RESULT} y={161} names={["name", "order", "total"]} />
      {PAIRS.map(({ name, id, order, total }, index) => {
        const y = 72 + index * 36;
        return (
          <g key={order}>
            <Row {...JOIN_USERS} y={y} cells={[name, ""]} />
            <Row {...JOIN_ORDERS} y={y} cells={["", order, total]} />
            <Label x={150} y={y + 19} look="note" text={id} />
            <Label x={475} y={y + 19} look="note" text={id} />
            <Step order={index * 2 + 1}>
              <Box x={432} y={y + 2} w={86} h={26} tone="heap" title={id} />
              <Arrow from={[428, y + 15]} to={[184, y + 15]} />
              <Box x={122} y={y + 2} w={56} h={26} tone="heap" title={id} />
              <Label x={306} y={y + 9} look="note" text={`user_id ${id} = id ${id}`} />
            </Step>
            <Step order={index * 2 + 2}>
              <Row
                {...JOIN_RESULT}
                y={168 + index * 36}
                cells={[name, order, total]}
                tone="ok"
                look="ok"
              />
            </Step>
          </g>
        );
      })}
    </g>
  );
}

const HALF = [93, 93];

function LeftJoinScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The same users, two kinds of join" />
      <Box x={11} y={40} w={214} h={178} title="Users and their orders" top />
      <Box x={253} y={40} w={214} h={178} title="JOIN" top />
      <Box x={495} y={40} w={214} h={178} title="LEFT JOIN" top />
      {[25, 267, 509].map((x) => (
        <Columns key={x} x={x} y={80} widths={HALF} names={["name", "order"]} />
      ))}
      <Row x={25} y={88} h={34} widths={HALF} cells={["Asha", "101"]} />
      <Row x={25} y={130} h={34} widths={HALF} cells={["Ravi", "102"]} />
      <Row x={25} y={172} h={34} widths={HALF} cells={["Meera", "no order"]} tone="warn" />
      <Label x={118} y={240} text="one order of Asha shown" />
      <Step order={1}>
        <Row x={267} y={88} h={34} widths={HALF} cells={["Asha", "101"]} tone="ok" look="ok" />
        <Row x={267} y={130} h={34} widths={HALF} cells={["Ravi", "102"]} tone="ok" look="ok" />
        <Label x={360} y={240} look="note" text="only pairs" />
      </Step>
      <Step order={2}>
        <Box x={267} y={172} w={186} h={34} tone="bad" title="✕ Meera is missing" />
      </Step>
      <Step order={3}>
        <Row x={509} y={88} h={34} widths={HALF} cells={["Asha", "101"]} tone="ok" look="ok" />
        <Row x={509} y={130} h={34} widths={HALF} cells={["Ravi", "102"]} tone="ok" look="ok" />
        <Label x={602} y={240} look="note" text="every user stays" />
      </Step>
      <Step order={4}>
        <Row x={509} y={172} h={34} widths={HALF} cells={["Meera", ""]} tone="ok" look="ok" />
        <Box x={612} y={176} w={74} h={26} tone="warn" title="NULL" />
      </Step>
    </g>
  );
}

const SHOP_ORDERS = [
  { name: "Ravi", total: "1200", status: "paid" },
  { name: "Asha", total: "500", status: "paid" },
  { name: "Asha", total: "300", status: "cancelled" },
  { name: "Asha", total: "200", status: "paid" },
];
const ORDER_WIDTHS = [42, 44, 66];

function GroupByScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="From four orders to one line" />
      <Label x={87} y={62} look="strong" text="orders" />
      <Step order={1}>
        <Label x={269} y={62} look="strong" text="1 · WHERE paid" />
      </Step>
      {SHOP_ORDERS.map(({ name, total, status }, index) => {
        const y = 76 + index * 40;
        const paid = status === "paid";
        return (
          <g key={total}>
            <Row x={11} y={y} h={32} widths={ORDER_WIDTHS} cells={[name, total, status]} />
            <Step order={1}>
              <Arrow from={[166, y + 16]} to={[191, y + 16]} tone={paid ? "primary" : "bad"} />
              {paid ? (
                <Row x={193} y={y} h={32} widths={ORDER_WIDTHS} cells={[name, total, status]} />
              ) : (
                <Box x={193} y={y} w={152} h={32} tone="bad" title="✕ not paid" />
              )}
            </Step>
            {paid ? (
              <Step order={2}>
                <Arrow from={[348, y + 16]} to={[373, y + 16]} />
              </Step>
            ) : null}
          </g>
        );
      })}
      <Step order={2}>
        <Label x={451} y={62} look="strong" text="2 · GROUP BY user" />
        <Box x={375} y={76} w={152} h={32} tone="heap" title="Ravi 1200" />
        <Box x={375} y={116} w={152} h={112} tone="heap" title="Asha 700" lines={["500 + 200"]} />
      </Step>
      <Step order={3}>
        <Label x={633} y={62} look="strong" text="3 · HAVING > 1000" />
        <Arrow from={[530, 92]} to={[555, 92]} tone="ok" />
        <Box x={557} y={76} w={152} h={32} tone="ok" title="✓ Ravi 1200" />
        <Arrow from={[530, 172]} to={[555, 172]} tone="bad" />
        <Box
          x={557}
          y={116}
          w={152}
          h={112}
          tone="warn"
          title="✕ Asha 700"
          lines={["not over 1000"]}
        />
      </Step>
    </g>
  );
}

const WINDOW_ORDERS = [
  { order: "101", total: "500", sum: "500", window: "1 row", barX: 440 },
  { order: "103", total: "300", sum: "800", window: "2 rows", barX: 376 },
  { order: "104", total: "200", sum: "1000", window: "3 rows", barX: 312 },
];

function WindowScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Asha's orders: 3 rows in, 3 rows out" />
      <Columns x={40} y={62} widths={[110, 110]} names={["order", "total"]} />
      <Label x={402} y={62} text="the window: rows it adds up" />
      <Label x={615} y={62} text="sum so far" />
      {WINDOW_ORDERS.map(({ order, total, sum, window, barX }, index) => {
        const y = 74 + index * 54;
        return (
          <g key={order}>
            <Row x={40} y={y} h={44} widths={[110, 110]} cells={[order, total]} />
            <Step order={index + 1}>
              <Box x={barX} y={74} w={52} h={44 + index * 54} tone="heap" title={window} />
              <Arrow from={[barX + 56, y + 22]} to={[546, y + 22]} tone="ok" />
              <Box x={550} y={y} w={130} h={44} tone="ok" title={sum} />
            </Step>
          </g>
        );
      })}
    </g>
  );
}

const CTE_ORDERS = [
  { userId: "1", total: "500", status: "paid" },
  { userId: "2", total: "1200", status: "paid" },
  { userId: "1", total: "300", status: "cancelled" },
  { userId: "1", total: "200", status: "paid" },
];
const CTE_WIDTHS = [60, 60, 80];
const CTE_RESULT = [
  ["Ravi", "1200"],
  ["Asha", "700"],
  ["Meera", "0"],
];

function CteScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Two small steps instead of one big one" />
      <Label x={114} y={108} look="strong" text="orders" />
      <Columns x={14} y={125} widths={CTE_WIDTHS} names={["user_id", "total", "status"]} />
      {CTE_ORDERS.map(({ userId, total, status }, index) => (
        <Row
          key={total}
          x={14}
          y={132 + index * 28}
          h={26}
          widths={CTE_WIDTHS}
          cells={[userId, total, status]}
        />
      ))}
      <Box x={540} y={36} w={160} h={44} title="users" lines={["the names"]} />
      <Step order={1}>
        <Row
          x={14}
          y={188}
          h={26}
          widths={CTE_WIDTHS}
          cells={["1", "300", "✕ cancelled"]}
          tone="bad"
          look="bad"
        />
        <Arrow from={[218, 159]} to={[292, 159]} />
        <Label x={254} y={150} look="note" text="1 · add up" />
        <Box x={296} y={88} w={150} h={110} tone="heap" title="WITH paid" top />
        <Label x={341} y={126} look="note" text="user_id" />
        <Label x={406} y={126} look="note" text="sum" />
      </Step>
      <Step order={2}>
        <Row x={306} y={132} h={26} widths={[70, 60]} cells={["1", "700"]} />
        <Row x={306} y={160} h={26} widths={[70, 60]} cells={["2", "1200"]} />
      </Step>
      <Step order={3}>
        <Arrow from={[450, 159]} to={[536, 159]} />
        <Label x={492} y={150} look="note" text="2 · add names" />
        <Arrow from={[620, 82]} to={[620, 98]} />
        <Label x={620} y={112} look="strong" text="result" />
        <Columns x={540} y={125} widths={[80, 80]} names={["name", "sum"]} />
      </Step>
      <Step order={4}>
        {CTE_RESULT.map((cells, index) => (
          <Row
            key={cells[0]}
            x={540}
            y={132 + index * 28}
            h={26}
            widths={[80, 80]}
            cells={cells}
            tone="ok"
            look="ok"
          />
        ))}
      </Step>
    </g>
  );
}

const COMPARISONS: readonly { value: string; tone: BoxTone; answer: string }[] = [
  { value: "1", tone: "ok", answer: "3 is not 1: ✓ yes" },
  { value: "2", tone: "ok", answer: "3 is not 2: ✓ yes" },
  { value: "NULL", tone: "warn", answer: "3 is not NULL: ? unknown" },
];

function NullTrapScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Who has never ordered?" />
      <Label x={85} y={66} look="strong" text="user_id in orders" />
      <Label x={320} y={66} look="strong" text="Meera has id 3" />
      {COMPARISONS.map(({ value, tone, answer }, index) => {
        const y = 82 + index * 50;
        return (
          <g key={value}>
            <Box
              x={20}
              y={y}
              w={130}
              h={38}
              tone={value === "NULL" ? "warn" : "card"}
              title={value}
            />
            <Step order={index + 1}>
              <Arrow from={[154, y + 19]} to={[206, y + 19]} />
              <Box x={210} y={y} w={220} h={38} tone={tone} title={answer} />
            </Step>
          </g>
        );
      })}
      <Step order={4}>
        <Arrow from={[434, 201]} to={[492, 118]} tone="bad" />
        <Box
          x={496}
          y={56}
          w={206}
          h={74}
          tone="bad"
          title="NOT IN"
          lines={["one answer is unknown", "✕ 0 rows"]}
        />
      </Step>
      <Step order={5}>
        <Box
          x={496}
          y={154}
          w={206}
          h={74}
          tone="ok"
          title="NOT EXISTS"
          lines={["no order has user_id 3", "✓ Meera"]}
        />
      </Step>
    </g>
  );
}

export function SqlSceneArt({ sceneId }: { sceneId: SqlStorySceneId }) {
  switch (sceneId) {
    case "sql-join":
      return <JoinScene />;
    case "sql-left-join":
      return <LeftJoinScene />;
    case "sql-group-by":
      return <GroupByScene />;
    case "sql-window":
      return <WindowScene />;
    case "sql-cte-steps":
      return <CteScene />;
    case "sql-null-trap":
      return <NullTrapScene />;
  }
}
