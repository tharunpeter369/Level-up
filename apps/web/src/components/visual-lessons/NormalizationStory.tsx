import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type NormalizationStorySceneId = Extract<StorySceneId, `norm-${string}`>;

// The orders table stays in the same place in the first two scenes.
const ORDERS_X = 400;
const ORDER_ROWS = [
  { name: "order 1", y: 92 },
  { name: "order 2", y: 138 },
  { name: "order 3", y: 184 },
];

function OrdersTable({ column, value }: { column: string; value: string }) {
  return (
    <g>
      <Box x={ORDERS_X} y={40} w={306} h={192} tone="room" title="orders" top />
      <Label x={ORDERS_X + 62} y={84} text="order" />
      <Label x={ORDERS_X + 204} y={84} text={column} />
      {ORDER_ROWS.map(({ name, y }) => (
        <g key={name}>
          <Box x={ORDERS_X + 14} y={y} w={96} h={36} tone="card" title={name} />
          <Box x={ORDERS_X + 116} y={y} w={176} h={36} tone="card" title={value} />
        </g>
      ))}
    </g>
  );
}

function CopiesScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The same email is written three times" />
      <Box x={14} y={106} w={170} h={64} title="Asha: new email" lines={["asha@new.in"]} mono />
      <OrdersTable column="email" value="asha@old.in" />
      {ORDER_ROWS.slice(0, 2).map(({ name, y }, index) => (
        <Step key={name} order={index + 1}>
          <Arrow from={[188, 128 + index * 14]} to={[ORDERS_X + 10, y + 18]} tone="ok" />
          <Box x={ORDERS_X + 116} y={y} w={176} h={36} tone="ok" title="✓ asha@new.in" />
        </Step>
      ))}
      <Step order={3}>
        <Label x={300} y={207} look="bad" text="✕ forgotten" />
        <Box x={ORDERS_X + 116} y={184} w={176} h={36} tone="bad" title="✕ asha@old.in" />
      </Step>
      <Step order={4}>
        <Label x={ORDERS_X + 153} y={249} look="bad" text="two answers: new and old" />
      </Step>
    </g>
  );
}

function SplitScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The email has one place now" />
      <Box x={14} y={84} w={296} h={104} tone="room" title="users" top />
      <Label x={48} y={128} text="id" />
      <Label x={106} y={128} text="name" />
      <Label x={218} y={128} text="email" />
      <Box x={26} y={138} w={44} h={36} tone="card" title="1" />
      <Box x={76} y={138} w={60} h={36} tone="card" title="Asha" />
      <Box x={142} y={138} w={156} h={36} tone="card" title="asha@old.in" />
      <OrdersTable column="user" value="user 1" />
      <Step order={1}>
        {ORDER_ROWS.map(({ name, y }, index) => (
          <Arrow
            key={name}
            from={[ORDERS_X + 10, y + 18]}
            to={[314, 142 + index * 14]}
            tone="primary"
          />
        ))}
      </Step>
      <Step order={2}>
        <Box x={142} y={138} w={156} h={36} tone="ok" title="✓ asha@new.in" />
        <Label x={162} y={210} look="ok" text="1 row changed" />
      </Step>
      <Step order={3}>
        {ORDER_ROWS.map(({ name, y }) => (
          <Box
            key={name}
            x={ORDERS_X + 116}
            y={y}
            w={176}
            h={36}
            tone="ok"
            title="user 1 · email right ✓"
          />
        ))}
      </Step>
    </g>
  );
}

// One unit of width is one millisecond.
const BAR_X = 424;
const SLOW_MS = 270;

function JoinCostScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={190} y={24} look="strong" text="What the database does" />
      <Label x={BAR_X} y={24} look="strong" align="start" text="Time" />

      <Label x={14} y={58} look="note" align="start" text="List of orders with names" />
      <Box x={14} y={68} w={150} h={54} title="20 orders" />
      <Step order={1}>
        <Arrow from={[168, 95]} to={[230, 95]} tone="ok" />
        <Box x={234} y={68} w={150} h={54} tone="ok" title="find 20 users" />
      </Step>
      <rect x={BAR_X} y={68} width={SLOW_MS} height={54} rx="8" className={styles.stackCard} />
      <Step order={2}>
        <rect x={BAR_X} y={68} width={3} height={54} className={styles.workerBodyOk} />
        <Label x={BAR_X + 14} y={99} look="ok" align="start" text="✓ under 1 ms" />
      </Step>

      <Label x={14} y={164} look="note" align="start" text="List of best sellers" />
      <Box x={14} y={174} w={150} h={54} title="1.5 million" lines={["sold items"]} />
      <Step order={3}>
        <Arrow from={[168, 201]} to={[230, 201]} tone="bad" />
        <Box x={234} y={174} w={150} h={54} tone="bad" title="add up all of them" />
      </Step>
      <rect x={BAR_X} y={174} width={SLOW_MS} height={54} rx="8" className={styles.stackCard} />
      <Step order={4}>
        <rect x={BAR_X} y={174} width={SLOW_MS} height={54} rx="8" className={styles.roomBad} />
        <Label x={BAR_X + SLOW_MS / 2} y={205} look="bad" text="✕ about 270 ms" />
        <Label x={BAR_X + SLOW_MS / 2} y={247} look="note" text="again for each visitor" />
      </Step>
    </g>
  );
}

function DenormalizeScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The sum is kept ready" />
      <Box x={14} y={40} w={390} h={206} tone="room" title="One transaction" top />

      <Label x={32} y={88} align="start" text="sold items" />
      <Box x={32} y={96} w={170} h={36} tone="track" />
      <Label x={32} y={168} align="start" text="products" />
      <Box x={32} y={176} w={170} h={36} tone="card" title="Lamp" />
      <Box x={210} y={176} w={176} h={36} tone="card" title="sold_count 40" />

      <Step order={1}>
        <Box x={32} y={96} w={170} h={36} tone="ok" title="✓ new: 2 lamps" />
      </Step>
      <Step order={2}>
        <Arrow from={[206, 118]} to={[290, 172]} tone="ok" />
        <Label x={272} y={138} look="ok" text="+ 2" />
        <Box x={210} y={176} w={176} h={36} tone="ok" title="✓ sold_count 42" />
      </Step>
      <Step order={3}>
        <Label x={209} y={235} look="ok" text="COMMIT: both are saved together" />
      </Step>
      <Step order={4}>
        <Box x={536} y={158} w={170} h={72} tone="ok" title="Best sellers" lines={["Lamp: 42"]} />
        <Arrow from={[408, 194]} to={[532, 194]} tone="ok" />
        <Label x={470} y={185} look="note" text="read 1 number" />
        <Label x={621} y={249} look="ok" text="✓ under 1 ms" />
      </Step>
    </g>
  );
}

function SnapshotScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The price in the shop and the price paid" />
      <Label x={244} y={54} look="note" text="products" />
      <Label x={582} y={54} look="note" text="order 1" />

      <Label x={14} y={98} look="strong" align="start" text="Day of" />
      <Label x={14} y={116} look="strong" align="start" text="the sale" />
      <Box x={134} y={66} w={220} h={68} title="Lamp" lines={["price 500"]} />
      <Step order={1}>
        <Arrow from={[358, 100]} to={[466, 100]} />
        <Label x={412} y={91} look="note" text="copy the price" />
      </Step>
      <Step order={2}>
        <Box x={470} y={66} w={224} h={68} title="Lamp" lines={["unit_price 500"]} />
      </Step>

      <line x1={14} y1={152} x2={706} y2={152} className={styles.laneLine} />

      <Label x={14} y={208} look="strong" align="start" text="Today" />
      <Step order={3}>
        <Box
          x={134}
          y={170}
          w={220}
          h={68}
          tone="warn"
          title="Lamp"
          lines={["price 650, changed"]}
        />
      </Step>
      <Step order={4}>
        <Label x={412} y={208} look="note" text="no copy now" />
        <Box
          x={470}
          y={170}
          w={224}
          h={68}
          tone="ok"
          title="✓ Lamp"
          lines={["unit_price 500, as paid"]}
        />
      </Step>
    </g>
  );
}

export function NormalizationSceneArt({ sceneId }: { sceneId: NormalizationStorySceneId }) {
  switch (sceneId) {
    case "norm-copies":
      return <CopiesScene />;
    case "norm-split":
      return <SplitScene />;
    case "norm-join-cost":
      return <JoinCostScene />;
    case "norm-denormalize":
      return <DenormalizeScene />;
    case "norm-snapshot":
      return <SnapshotScene />;
  }
}
