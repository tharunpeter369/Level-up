import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type RetryStorySceneId = Extract<StorySceneId, `retry-${string}`>;

function LostReplyScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The work is done, the answer never arrives" />
      <Lanes
        lanes={[
          { x: 100, title: "App" },
          { x: 360, title: "Server" },
          { x: 620, title: "Card" },
        ]}
      />
      <Message order={1} from={100} to={360} y={104} text="charge 500, order 7" />
      <Message order={2} from={360} to={545} y={138} text="500" />
      <Step order={3}>
        <Box x={545} y={118} w={150} h={40} tone="ok" title="✓ charged 500" />
      </Step>
      <Message order={4} from={360} to={100} y={182} text="receipt" tone="bad" lost />
      <Step order={5}>
        <Box x={20} y={196} w={160} h={50} tone="warn" title="no answer" lines={["did it work?"]} />
      </Step>
    </g>
  );
}

const KEY_LANES = { app: 80, server: 280, table: 465, card: 640 };

function KeyScene() {
  const { app, server, table, card } = KEY_LANES;
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Two tries with the same key, one charge" />
      <Lanes
        lanes={[
          { x: app, title: "App", w: 120 },
          { x: server, title: "Server", w: 120 },
          { x: table, title: "Key table", w: 160, tone: "heap" },
          { x: card, title: "Card", w: 120 },
        ]}
      />
      <Message order={1} from={app} to={server} y={96} text="k81 · charge 500" />
      <Step order={2}>
        <Arrow from={[server + 4, 100]} to={[381, 100]} />
        <Box x={385} y={86} w={160} h={28} tone="warn" title="k81 · in progress" />
      </Step>
      <Message order={3} from={server} to={585} y={138} text="500" />
      <Step order={3}>
        <Box x={585} y={122} w={110} h={32} tone="ok" title="✓ 1 charge" />
      </Step>
      <Step order={4}>
        <Arrow from={[server + 4, 168]} to={[381, 168]} />
        <Box x={385} y={154} w={160} h={28} tone="ok" title="k81 · done · receipt" />
      </Step>
      <Message order={4} from={server} to={app} y={168} text="receipt" tone="bad" lost />
      <Message order={5} from={app} to={server} y={204} text="k81 again" />
      <Message order={6} from={table} to={server} y={222} text="k81 is done" tone="ok" />
      <Message order={6} from={server} to={app} y={238} text="saved receipt" tone="ok" />
    </g>
  );
}

function InProgressScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Both arrive at once, only one can write k82" />
      <Box x={14} y={62} w={120} h={60} tone="room" title="Request A" />
      <Box x={14} y={166} w={120} h={60} tone="room" title="Request B" />
      <Box x={262} y={48} w={200} h={192} tone="heap" title="Key table" top />
      <Step order={1}>
        <Arrow from={[138, 92]} to={[258, 92]} />
        <Label x={196} y={84} look="note" text="k82" />
        <Arrow from={[138, 184]} to={[258, 184]} />
        <Label x={196} y={176} look="note" text="k82" />
      </Step>
      <Step order={2}>
        <Box
          x={276}
          y={80}
          w={172}
          h={50}
          tone="warn"
          title="k82 · in progress"
          lines={["written by A"]}
        />
      </Step>
      <Step order={3}>
        <Arrow from={[466, 92]} to={[566, 92]} tone="ok" />
        <Label x={514} y={84} look="ok" text="A: 500" />
        <Box x={570} y={62} w={136} h={60} tone="ok" title="Card" lines={["✓ charged once"]} />
      </Step>
      <Step order={4}>
        <Box
          x={276}
          y={172}
          w={172}
          h={50}
          tone="plain"
          title="✕ no second row"
          lines={["k82 is taken"]}
        />
      </Step>
      <Step order={5}>
        <Arrow from={[258, 212]} to={[138, 212]} />
        <Label x={198} y={230} look="warn" text="409: ask again" />
        <Label x={476} y={201} look="warn" align="start" text="B stops: no charge" />
      </Step>
    </g>
  );
}

// 20 dots, each stands for 50 calls: together the 1,000 phones.
const DOTS = Array.from({ length: 20 }, (_, index) => index);
const RANDOM_X = [
  92, 112, 138, 149, 171, 196, 204, 229, 251, 268, 283, 309, 322, 347, 371, 380, 407, 431, 446, 468,
];

function StormRow({ y, title }: { y: number; title: string }) {
  return (
    <g>
      <Label x={24} y={y - 62} look="strong" align="start" text={title} />
      <line x1={48} y1={y - 12} x2={48} y2={y + 6} className={styles.wireBad} />
      <Label x={48} y={y + 21} look="note" text="it fails" />
      <Arrow from={[48, y]} to={[546, y]} />
      <Label x={520} y={y + 19} text="time →" />
    </g>
  );
}

function StormScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="When do the 1,000 phones ask again?" />
      <StormRow y={102} title="Same pause" />
      <Step order={1}>
        {DOTS.map((n) => (
          <circle
            key={n}
            cx={255 + (n % 4) * 10}
            cy={93 - Math.floor(n / 4) * 10}
            r="4"
            className={styles.workerBodyBad}
          />
        ))}
        <Label x={306} y={74} look="bad" align="start" text="1,000 at once" />
      </Step>
      <Box x={550} y={68} w={156} h={56} title="Server" lines={["just started"]} />
      <Step order={2}>
        <Box x={550} y={68} w={156} h={56} tone="bad" title="Server" lines={["✕ down again"]} />
      </Step>
      <StormRow y={210} title="Random pause" />
      {[0, 1, 2, 3].map((part) => (
        <Step key={part} order={part + 3}>
          {RANDOM_X.slice(part * 5, part * 5 + 5).map((x) => (
            <circle key={x} cx={x} cy={201} r="4" className={styles.workerBodyOk} />
          ))}
        </Step>
      ))}
      <Step order={3}>
        <Label x={270} y={184} look="ok" text="a few at a time" />
      </Step>
      <Box x={550} y={176} w={156} h={56} title="Server" lines={["just started"]} />
      <Step order={6}>
        <Box x={550} y={176} w={156} h={56} tone="ok" title="Server" lines={["✓ recovers"]} />
      </Step>
      <Label x={270} y={250} text="1 dot = 50 calls" />
    </g>
  );
}

const QUEUE_LANES = { queue: 80, receiver: 290, handled: 480, stock: 640 };

function QueueScene() {
  const { queue, receiver, handled, stock } = QUEUE_LANES;
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The message comes twice, the stock drops once" />
      <Lanes
        lanes={[
          { x: queue, title: "Queue", w: 120 },
          { x: receiver, title: "Receiver", w: 120 },
          { x: handled, title: "Handled list", w: 130, tone: "heap" },
          { x: stock, title: "Stock", w: 120 },
        ]}
      />
      <Box x={590} y={80} w={100} h={28} tone="card" title="10" />
      <Message order={1} from={queue} to={receiver} y={98} text="m1" />
      <Step order={2}>
        <Arrow from={[receiver + 4, 112]} to={[411, 112]} />
        <Box x={415} y={98} w={130} h={28} tone="ok" title="✓ m1" />
        <Arrow from={[receiver + 4, 140]} to={[586, 140]} />
        <Box x={590} y={126} w={100} h={28} tone="ok" title="9" />
      </Step>
      <Message order={3} from={receiver} to={queue} y={158} text="confirmation" tone="bad" lost />
      <Message order={4} from={queue} to={receiver} y={192} text="m1 again" />
      <Step order={5}>
        <Arrow from={[receiver + 4, 206]} to={[411, 206]} />
        <Label x={352} y={199} look="note" text="m1?" />
        <Box x={415} y={192} w={130} h={28} tone="ok" title="✓ m1 is here" />
      </Step>
      <Step order={6}>
        <Box x={235} y={218} w={110} h={28} tone="warn" title="skip it" />
        <Box x={590} y={192} w={100} h={28} tone="ok" title="still 9" />
      </Step>
    </g>
  );
}

export function RetrySceneArt({ sceneId }: { sceneId: RetryStorySceneId }) {
  switch (sceneId) {
    case "retry-lost-reply":
      return <LostReplyScene />;
    case "retry-key":
      return <KeyScene />;
    case "retry-in-progress":
      return <InProgressScene />;
    case "retry-storm":
      return <StormScene />;
    case "retry-queue":
      return <QueueScene />;
  }
}
