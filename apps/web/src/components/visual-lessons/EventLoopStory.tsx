import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type EventLoopStorySceneId = Extract<StorySceneId, `io-${string}`>;

function BlockingWaitScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Blocking: the thread stops until the reply comes" />
      <Label x={20} y={78} look="strong" align="start" text="One thread" />
      <Box x={130} y={50} w={66} h={48} tone="ok" title="ask" />
      <rect x="196" y="50" width="420" height="48" className={styles.stackCard} />
      <rect
        x="200"
        y="54"
        width="412"
        height="40"
        className={`${styles.pillBgWarn ?? ""} ${styles.waitBar ?? ""}`}
      />
      <Label x={406} y={79} look="note" text="waiting for the database: 200 ms, doing nothing" />
      <Box x={616} y={50} w={84} h={48} tone="ok" title="send" />
      <Label x={20} y={152} look="strong" align="start" text="In the queue" />
      <g className={styles.queueBob}>
        <Box x={130} y={124} w={150} h={48} tone="bad" title="User 2" lines={["not started"]} />
        <Box x={296} y={124} w={150} h={48} tone="bad" title="User 3" lines={["not started"]} />
        <Box x={462} y={124} w={150} h={48} tone="bad" title="User 4" lines={["not started"]} />
      </g>
      <Label
        x={360}
        y={210}
        look="note"
        text="More threads would help, but 10,000 users would need 10,000 threads,"
      />
      <Label x={360} y={230} look="note" text="and almost all of them would only be waiting" />
    </g>
  );
}

function EpollDoorbellScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The OS watches every connection for you" />
      <Box
        x={20}
        y={82}
        w={160}
        h={104}
        tone="room"
        title="Node's main thread"
        lines={["free to do", "other work"]}
      />
      <Box x={272} y={42} w={196} h={204} tone="plain" title="OS: epoll / kqueue" top />
      <Box x={290} y={78} w={160} h={42} title="connection 1" lines={["quiet"]} />
      <Box x={290} y={134} w={160} h={42} tone="ok" title="connection 2" lines={["data arrived"]} />
      <rect x="284" y="128" width="172" height="54" rx="12" className={styles.ringBell} />
      <Box x={290} y={190} w={160} h={42} title="connection 3" lines={["quiet"]} />
      <Box
        x={560}
        y={112}
        w={140}
        h={86}
        tone="track"
        title="Network"
        lines={["reply from", "the database"]}
      />
      <Arrow from={[556, 155]} to={[460, 155]} tone="ok" />
      <Arrow from={[266, 155]} to={[184, 142]} tone="ok" />
      <Label x={226} y={128} look="ok" text="2 is ready" />
      <Label x={226} y={196} text="says nothing" />
      <Label x={226} y={212} text="about 1 and 3" />
    </g>
  );
}

function NodeEventLoopScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={24}
        look="strong"
        text="The event loop: the same three steps, again and again"
      />
      <Box
        x={24}
        y={60}
        w={200}
        h={76}
        tone="heap"
        title="1 · Is anything ready?"
        lines={["replies, timers, new users"]}
      />
      <Arrow from={[228, 98]} to={[256, 98]} />
      <Box
        x={260}
        y={60}
        w={200}
        h={76}
        tone="room"
        title="2 · Run your function"
        lines={["one at a time, to the end"]}
      />
      <Arrow from={[464, 98]} to={[492, 98]} />
      <Box
        x={496}
        y={60}
        w={200}
        h={76}
        tone="ok"
        title="3 · Start slow jobs"
        lines={["hand them over, do not wait"]}
      />
      <path d="M 596 140 V 168 H 124 V 146" className={styles.wireDashed} />
      <path d="M124 140l-6 9h12z" className={styles.arrowHead} />
      <Label x={360} y={162} text="then look again" />
      <g className={styles.cardPop2}>
        <Box
          x={60}
          y={190}
          w={180}
          h={48}
          tone="card"
          title="User 1"
          lines={["waiting for the database"]}
        />
      </g>
      <g className={styles.cardPop3}>
        <Box x={270} y={190} w={180} h={48} tone="ok" title="User 2" lines={["being served now"]} />
        <Box
          x={480}
          y={190}
          w={180}
          h={48}
          tone="card"
          title="User 3"
          lines={["waiting for another API"]}
        />
      </g>
    </g>
  );
}

function StartTogetherScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={24} y={28} look="strong" align="start" text="One await after another" />
      <Label x={696} y={28} look="bad" align="end" text="3 seconds" />
      <g className={styles.cardPop1}>
        <Box x={24} y={42} w={220} h={38} tone="warn" title="user: 1 s" />
      </g>
      <g className={styles.cardPop2}>
        <Box x={250} y={42} w={220} h={38} tone="warn" title="orders: 1 s" />
      </g>
      <g className={styles.cardPop3}>
        <Box x={476} y={42} w={220} h={38} tone="warn" title="messages: 1 s" />
      </g>
      <line x1="24" y1="100" x2="696" y2="100" className={styles.wire} />
      <Label x={24} y={128} look="strong" align="start" text="All started together: Promise.all" />
      <Label x={696} y={128} look="ok" align="end" text="1 second" />
      <g className={styles.cardPop1}>
        <Box x={24} y={140} w={220} h={32} tone="ok" title="user: 1 s" />
        <Box x={24} y={176} w={220} h={32} tone="ok" title="orders: 1 s" />
        <Box x={24} y={212} w={220} h={32} tone="ok" title="messages: 1 s" />
      </g>
      <Label x={470} y={180} look="note" text="No extra thread was needed." />
      <Label x={470} y={200} look="note" text="The three waits simply overlap." />
    </g>
  );
}

function LibuvPoolScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={24}
        look="strong"
        text="8 password hashes at the same moment, 4 helper threads"
      />
      <Box x={20} y={82} w={150} h={104} tone="room" title="Main thread" lines={["stays free"]} />
      <Box x={236} y={42} w={228} h={204} tone="plain" title="libuv's pool: 4 threads" top />
      <Arrow from={[174, 134]} to={[232, 134]} />
      <Box
        x={520}
        y={42}
        w={180}
        h={96}
        tone="ok"
        title="hash 1 to 4"
        lines={["done after 250 ms"]}
      />
      <Box
        x={520}
        y={150}
        w={180}
        h={96}
        tone="warn"
        title="hash 5 to 8"
        lines={["had to queue:", "done after 500 ms"]}
      />
      <Arrow from={[468, 100]} to={[516, 90]} tone="ok" />
      <Arrow from={[468, 190]} to={[516, 198]} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <g className={styles.turnA}>
            <Box
              x={256}
              y={76 + i * 41}
              w={188}
              h={34}
              tone="ok"
              title={`helper ${String(i + 1)}: hash ${String(i + 1)}`}
            />
          </g>
          <g className={styles.turnB}>
            <Box
              x={256}
              y={76 + i * 41}
              w={188}
              h={34}
              tone="warn"
              title={`helper ${String(i + 1)}: hash ${String(i + 5)}`}
            />
          </g>
        </g>
      ))}
    </g>
  );
}

function CpuBlockTrapScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={24} y={28} look="strong" align="start" text="Heavy work on the main thread" />
      <Box
        x={24}
        y={42}
        w={450}
        h={42}
        tone="bad"
        title="resize a big photo: 1,000 ms, nothing else can run"
      />
      <Box x={482} y={42} w={102} h={42} tone="warn" title="user 2" lines={["waited"]} />
      <Box x={592} y={42} w={104} h={42} tone="warn" title="user 3" lines={["waited"]} />
      <line x1="24" y1="104" x2="696" y2="104" className={styles.wire} />
      <Label x={24} y={134} look="strong" align="start" text="Heavy work in a worker thread" />
      <Label x={24} y={166} look="note" align="start" text="main thread" />
      <Box x={120} y={146} w={140} h={36} tone="ok" title="user 2" />
      <Box x={268} y={146} w={140} h={36} tone="ok" title="user 3" />
      <Box x={416} y={146} w={140} h={36} tone="ok" title="user 4" />
      <Label x={24} y={218} look="note" align="start" text="worker" />
      <Box x={120} y={196} w={436} h={38} tone="room" title="resize a big photo" />
      <Label x={630} y={194} look="ok" text="nobody waits" />
    </g>
  );
}

export function EventLoopSceneArt({ sceneId }: { sceneId: EventLoopStorySceneId }) {
  switch (sceneId) {
    case "io-blocking-wait":
      return <BlockingWaitScene />;
    case "io-epoll-doorbell":
      return <EpollDoorbellScene />;
    case "io-node-event-loop":
      return <NodeEventLoopScene />;
    case "io-start-together":
      return <StartTogetherScene />;
    case "io-libuv-pool":
      return <LibuvPoolScene />;
    case "io-cpu-block-trap":
      return <CpuBlockTrapScene />;
  }
}
