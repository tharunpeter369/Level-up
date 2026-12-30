import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type ConcurrencyStorySceneId = Extract<StorySceneId, `concurrency-${string}`>;

function RaceClashScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={130} y={26} look="strong" text="Thread 1" />
      <Label x={360} y={26} look="strong" text="likes (shared)" />
      <Label x={590} y={26} look="strong" text="Thread 2" />
      <Box x={300} y={40} w={120} h={164} tone="heap" />
      <Label x={360} y={66} look="mono" text="5" />
      <g className={styles.cardPop1}>
        <Box x={30} y={44} w={200} h={34} tone="card" title="1 · reads 5" />
        <Arrow from={[298, 61]} to={[234, 61]} />
      </g>
      <g className={styles.cardPop2}>
        <Box x={490} y={84} w={200} h={34} tone="card" title="2 · also reads 5" />
        <Arrow from={[422, 101]} to={[486, 101]} />
        <Label x={360} y={106} look="mono" text="5" />
      </g>
      <g className={styles.cardPop3}>
        <Box x={30} y={124} w={200} h={34} tone="card" title="3 · writes 5 + 1 = 6" />
        <Arrow from={[232, 141]} to={[296, 141]} />
        <Label x={360} y={146} look="mono" text="6" />
        <Box x={490} y={164} w={200} h={34} tone="card" title="4 · writes 5 + 1 = 6" />
        <Arrow from={[488, 181]} to={[424, 181]} tone="bad" />
        <Label x={360} y={186} look="mono" text="6" />
      </g>
      <Box
        x={190}
        y={214}
        w={340}
        h={34}
        tone="bad"
        title="Two likes were added, but only one was counted"
      />
    </g>
  );
}

function MutexFixScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={24}
        look="strong"
        text="One key. Only the thread holding it may change likes"
      />
      <Box x={230} y={44} w={260} h={150} tone="room" title="Locked area" top />
      <g className={styles.turnA}>
        <Box x={250} y={82} w={104} h={88} tone="ok" title="Thread 1" lines={["has the key"]} />
        <Box x={366} y={82} w={104} h={88} tone="heap" title="likes" lines={["5, then 6"]} mono />
        <Box x={540} y={82} w={150} h={88} tone="warn" title="Thread 2" lines={["waits outside"]} />
      </g>
      <g className={styles.turnB}>
        <Box x={250} y={82} w={104} h={88} tone="ok" title="Thread 2" lines={["has the key"]} />
        <Box x={366} y={82} w={104} h={88} tone="heap" title="likes" lines={["6, then 7"]} mono />
        <Box x={30} y={82} w={150} h={88} title="Thread 1" lines={["finished"]} />
      </g>
      <Box x={230} y={208} w={260} h={36} tone="ok" title="Result: 7. Nothing is lost" />
    </g>
  );
}

function SemaphoreScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={24}
        look="strong"
        text="A semaphore with 3 permits guards 3 database connections"
      />
      <Box x={250} y={44} w={210} h={198} tone="room" title="In use: 3 of 3" top />
      <Box x={24} y={44} w={176} h={198} tone="track" title="In the queue" top />
      <Box x={270} y={134} w={170} h={42} tone="ok" title="request 2" />
      <Box x={270} y={186} w={170} h={42} tone="ok" title="request 3" />
      <Arrow from={[204, 143]} to={[246, 143]} />
      <Arrow from={[464, 143]} to={[518, 143]} tone="ok" />
      <g className={styles.turnA}>
        <Box x={42} y={82} w={140} h={42} tone="warn" title="request 4" />
        <Box x={42} y={134} w={140} h={42} tone="warn" title="request 5" />
        <Box x={270} y={82} w={170} h={42} tone="ok" title="request 1" />
      </g>
      <g className={styles.turnB}>
        <Box x={42} y={82} w={140} h={42} tone="warn" title="request 5" />
        <Box x={270} y={82} w={170} h={42} tone="ok" title="request 4" />
        <Box
          x={524}
          y={118}
          w={172}
          h={50}
          title="request 1"
          lines={["done, gave its permit back"]}
        />
      </g>
    </g>
  );
}

function DeadlockFreezeScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Each holds one key and waits for the other" />
      <g className={styles.deadlockShake}>
        <Box x={30} y={98} w={164} h={72} tone="bad" title="Transfer 1" lines={["from A to B"]} />
        <Box x={526} y={98} w={164} h={72} tone="bad" title="Transfer 2" lines={["from B to A"]} />
      </g>
      <Box x={288} y={44} w={144} h={62} tone="heap" title="Account A" lines={["held by 1"]} />
      <Box x={288} y={162} w={144} h={62} tone="heap" title="Account B" lines={["held by 2"]} />
      <Arrow from={[196, 114]} to={[284, 78]} tone="ok" />
      <Label x={226} y={82} look="ok" text="holds" />
      <Arrow from={[196, 156]} to={[284, 190]} tone="bad" />
      <Label x={222} y={196} look="bad" text="waits" />
      <Arrow from={[524, 156]} to={[436, 190]} tone="ok" />
      <Label x={496} y={196} look="ok" text="holds" />
      <Arrow from={[524, 114]} to={[436, 78]} tone="bad" />
      <Label x={496} y={82} look="bad" text="waits" />
      <Label x={360} y={248} look="note" text="Nobody can finish, so nobody gives a key back" />
    </g>
  );
}

function LockOrderFixScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="New rule: everyone takes A first, then B" />
      <Box x={288} y={52} w={144} h={62} tone="heap" title="1st: Account A" />
      <Box x={288} y={152} w={144} h={62} tone="heap" title="2nd: Account B" />
      <Arrow from={[360, 116]} to={[360, 150]} />
      <g className={styles.turnA}>
        <Box
          x={30}
          y={98}
          w={164}
          h={72}
          tone="ok"
          title="Transfer 1"
          lines={["holds A and B, works"]}
        />
        <Box
          x={526}
          y={98}
          w={164}
          h={72}
          tone="warn"
          title="Transfer 2"
          lines={["waits for A", "holds nothing"]}
        />
        <Arrow from={[196, 120]} to={[284, 86]} tone="ok" />
        <Arrow from={[196, 150]} to={[284, 182]} tone="ok" />
      </g>
      <g className={styles.turnB}>
        <Box x={30} y={98} w={164} h={72} title="Transfer 1" lines={["finished"]} />
        <Box
          x={526}
          y={98}
          w={164}
          h={72}
          tone="ok"
          title="Transfer 2"
          lines={["holds A and B, works"]}
        />
        <Arrow from={[524, 120]} to={[436, 86]} tone="ok" />
        <Arrow from={[524, 150]} to={[436, 182]} tone="ok" />
      </g>
      <Label x={360} y={244} look="note" text="One of them may wait, but both always finish" />
    </g>
  );
}

function TwoServersScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Two servers, one last ticket" />
      <Box
        x={20}
        y={50}
        w={176}
        h={78}
        tone="room"
        title="Server 1"
        lines={["its own memory", "its own lock"]}
      />
      <Box
        x={20}
        y={160}
        w={176}
        h={78}
        tone="room"
        title="Server 2"
        lines={["its own memory", "its own lock"]}
      />
      <Box x={290} y={50} w={226} h={188} tone="heap" title="Database" top />
      <Box
        x={306}
        y={86}
        w={194}
        h={92}
        tone="card"
        lines={["UPDATE tickets", "SET left = left - 1", "WHERE left > 0"]}
        mono
      />
      <Label x={403} y={206} look="note" text="checks and changes in one step," />
      <Label x={403} y={223} look="note" text="for one server at a time" />
      <Arrow from={[198, 89]} to={[286, 110]} />
      <Arrow from={[198, 199]} to={[286, 178]} />
      <g className={styles.cardPop2}>
        <Box
          x={572}
          y={50}
          w={130}
          h={78}
          tone="ok"
          title="Server 1"
          lines={["1 row changed:", "sold"]}
        />
        <Arrow from={[518, 100]} to={[568, 90]} tone="ok" />
      </g>
      <g className={styles.cardPop3}>
        <Box
          x={572}
          y={160}
          w={130}
          h={78}
          tone="warn"
          title="Server 2"
          lines={["0 rows changed:", "sold out"]}
        />
        <Arrow from={[518, 188]} to={[568, 198]} />
      </g>
    </g>
  );
}

export function ConcurrencySceneArt({ sceneId }: { sceneId: ConcurrencyStorySceneId }) {
  switch (sceneId) {
    case "concurrency-race-clash":
      return <RaceClashScene />;
    case "concurrency-mutex-fix":
      return <MutexFixScene />;
    case "concurrency-semaphore":
      return <SemaphoreScene />;
    case "concurrency-deadlock-freeze":
      return <DeadlockFreezeScene />;
    case "concurrency-lock-order-fix":
      return <LockOrderFixScene />;
    case "concurrency-two-servers":
      return <TwoServersScene />;
  }
}
