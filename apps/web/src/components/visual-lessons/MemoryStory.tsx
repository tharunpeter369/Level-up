import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type MemoryStorySceneId = Extract<StorySceneId, `memory-${string}`>;

function StackHeapIntroScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Both are parts of RAM, inside one process" />
      <Box x={16} y={62} w={186} h={136} tone="card" title="Your code" top />
      <Label x={30} y={114} look="mono" align="start" text="const age = 25;" />
      <Label x={30} y={144} look="mono" align="start" text="const user =" />
      <Label x={42} y={162} look="mono" align="start" text='{ name: "Asha" };' />

      <Box
        x={226}
        y={40}
        w={202}
        h={204}
        tone="ok"
        title="Stack"
        lines={["this thread's notes"]}
        top
      />
      <g className={styles.cardPop1}>
        <Box x={242} y={98} w={170} h={46} tone="card" lines={["age = 25"]} mono />
      </g>
      <g className={styles.cardPop2}>
        <Box x={242} y={158} w={170} h={46} tone="card" lines={["user = go to #12"]} mono />
      </g>

      <Box
        x={496}
        y={40}
        w={208}
        h={204}
        tone="heap"
        title="Heap"
        lines={["shared counter of the process"]}
        top
      />
      <g className={styles.cardPop3}>
        <Box x={514} y={150} w={172} h={62} title="#12" lines={['{ name: "Asha" }']} mono />
        <Arrow from={[414, 181]} to={[512, 181]} />
      </g>
      <Label x={462} y={170} text="address" />
    </g>
  );
}

function FunctionReturnsScene() {
  return (
    <g className={styles.sceneEnter}>
      <Box x={40} y={48} w={260} h={196} tone="ok" title="Stack" top />
      <Box x={60} y={186} w={220} h={42} tone="card" title="main()" />
      <Box x={420} y={48} w={260} h={196} tone="heap" title="Heap" top />
      <Box x={450} y={112} w={200} h={64} title="#12" lines={['{ name: "Asha" }']} mono />
      <g className={styles.turnA}>
        <Label x={360} y={26} look="strong" text="While greet() is running" />
        <Box
          x={60}
          y={90}
          w={220}
          h={80}
          tone="room"
          title="greet()"
          lines={["age = 25", "user = go to #12"]}
          mono
        />
        <Arrow from={[282, 144]} to={[448, 144]} />
      </g>
      <g className={styles.turnB}>
        <Label x={360} y={26} look="strong" text="After greet() has finished" />
        <Label x={170} y={130} text="its note is gone at once" />
        <Label x={550} y={204} text="still here, but nothing" />
        <Label x={550} y={221} text="points to it" />
      </g>
    </g>
  );
}

function GcSweepScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={22}
        look="strong"
        text="The cleaner follows the arrows from the start points"
      />
      <Box
        x={24}
        y={62}
        w={164}
        h={150}
        tone="room"
        title="Start points"
        lines={["running functions", "global variables", "active timers"]}
      />
      <Box x={262} y={40} w={434} h={204} tone="heap" title="Heap" top />
      <Arrow from={[190, 98]} to={[284, 98]} tone="ok" />
      <Box x={286} y={76} w={150} h={46} tone="ok" title="cart" lines={["reached: keep"]} />
      <Arrow from={[438, 98]} to={[516, 98]} tone="ok" />
      <Box x={518} y={76} w={160} h={46} tone="ok" title="cart items" lines={["reached: keep"]} />
      <Arrow from={[190, 170]} to={[284, 190]} tone="ok" />
      <Box
        x={286}
        y={168}
        w={150}
        h={58}
        tone="warn"
        title="forgotten cache"
        lines={["reached: keep"]}
      />
      <g className={styles.orphanSweep}>
        <Box
          x={518}
          y={168}
          w={130}
          h={58}
          tone="bad"
          title="old user #12"
          lines={["not reached"]}
        />
      </g>
    </g>
  );
}

function VirtualMapScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={22}
        look="strong"
        text="Same address in two apps, two different places in RAM"
      />
      <Box x={20} y={48} w={176} h={78} tone="room" title="Chrome" lines={['"my address 42"']} />
      <Box x={20} y={156} w={176} h={78} tone="ok" title="Spotify" lines={['"my address 42"']} />
      <Box x={272} y={40} w={176} h={204} tone="plain" title="Maps kept by the OS" top />
      <Box
        x={288}
        y={78}
        w={144}
        h={52}
        tone="card"
        title="Chrome's map"
        lines={["42 = place 7"]}
        mono
      />
      <Box
        x={288}
        y={172}
        w={144}
        h={52}
        tone="card"
        title="Spotify's map"
        lines={["42 = place 2"]}
        mono
      />
      <Box x={524} y={40} w={176} h={204} tone="track" title="Real RAM" top />
      <Box x={540} y={78} w={144} h={52} tone="ok" title="place 2" lines={["Spotify's data"]} />
      <Box x={540} y={172} w={144} h={52} tone="room" title="place 7" lines={["Chrome's data"]} />
      <Arrow from={[198, 90]} to={[286, 103]} />
      <Arrow from={[198, 196]} to={[286, 199]} tone="ok" />
      <Arrow from={[434, 104]} to={[538, 190]} />
      <Arrow from={[434, 198]} to={[538, 112]} tone="ok" />
    </g>
  );
}

function PagingScene() {
  return (
    <g className={styles.sceneEnter}>
      <Box x={24} y={46} w={400} h={134} tone="room" title="RAM: quick to reach" top />
      <Box x={540} y={46} w={156} h={134} tone="track" title="SSD" lines={["much slower"]} top />
      <Box x={42} y={92} w={110} h={66} tone="ok" title="page A" lines={["in use"]} />
      <Box x={168} y={92} w={110} h={66} tone="ok" title="page B" lines={["in use"]} />
      <g className={styles.turnA}>
        <Label x={360} y={24} look="strong" text="RAM is full, and the app needs page C" />
        <Box x={294} y={92} w={110} h={66} title="page D" lines={["not used lately"]} />
        <Box x={562} y={100} w={112} h={58} tone="warn" title="page C" lines={["needed now"]} />
      </g>
      <g className={styles.turnB}>
        <Label x={360} y={24} look="strong" text="The OS swaps them, and the app waits" />
        <Box x={294} y={92} w={110} h={66} tone="ok" title="page C" lines={["in use"]} />
        <Box x={562} y={100} w={112} h={58} title="page D" lines={["moved out"]} />
      </g>
      <Arrow from={[428, 112]} to={[536, 112]} />
      <Arrow from={[536, 146]} to={[428, 146]} tone="ok" />
      <Label
        x={360}
        y={210}
        look="note"
        text="Reading RAM: about 0.0001 ms. Reading the SSD: about 0.1 ms."
      />
      <Label x={360} y={232} look="warn" text="About 1,000 times slower, every time this happens" />
    </g>
  );
}

function OverflowVsLeakScene() {
  return (
    <g className={styles.sceneEnter}>
      <Box x={20} y={16} w={330} h={230} tone="plain" title="Stack overflow: fast" top />
      <Label x={185} y={58} text="a function keeps calling itself" />
      <rect x="110" y="74" width="150" height="118" rx="8" className={styles.stackCard} />
      <g className={styles.stackFillWarn}>
        <rect x="118" y="80" width="134" height="106" rx="6" className={styles.workerBodyBad} />
        <text x="185" y="108" className={styles.workerText}>
          count()
        </text>
        <text x="185" y="134" className={styles.workerText}>
          count()
        </text>
        <text x="185" y="160" className={styles.workerText}>
          count()
        </text>
      </g>
      <Label x={185} y={214} look="bad" text="Stops within milliseconds" />
      <Label x={185} y={232} text="Node: about 1 MB of stack" />

      <Box x={370} y={16} w={330} h={230} tone="plain" title="Memory leak: slow" top />
      <Label x={535} y={58} text="a list that only grows" />
      <rect x="460" y="74" width="150" height="118" rx="8" className={styles.stackCard} />
      <g className={styles.heapGrowSlow}>
        <rect x="468" y="80" width="134" height="106" rx="6" className={styles.workerBodyWarn} />
        <text x="535" y="122" className={styles.workerText}>
          cache
        </text>
        <text x="535" y="148" className={styles.workerText}>
          never emptied
        </text>
      </g>
      <Label x={535} y={214} look="warn" text="Crashes after hours or days" />
      <Label x={535} y={232} text="The heap fills up" />
    </g>
  );
}

function RealAppScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="A Node.js app in a container with a 512 MB limit" />
      <rect x="40" y="86" width="640" height="64" rx="10" className={styles.pipeTrack} />
      <g className={styles.cardPop1}>
        <Box x={40} y={86} w={100} h={64} title="60 MB" lines={["the rest"]} />
      </g>
      <g className={styles.cardPop2}>
        <Box x={140} y={86} w={120} h={64} tone="heap" title="80 MB" lines={["heapUsed"]} />
      </g>
      <g className={styles.cardPop3}>
        <Box
          x={260}
          y={86}
          w={250}
          h={64}
          tone="warn"
          title="200 MB"
          lines={["uploaded file (a Buffer)"]}
        />
      </g>
      <Label x={596} y={122} text="free" />
      <Label x={40} y={72} look="small" align="start" text="0" />
      <Label x={680} y={72} look="bad" align="end" text="512 MB: stopped here" />
      <path d="M 40 164 V 174 H 510 V 164" className={styles.wire} />
      <Label x={275} y={194} look="strong" text="rss = 340 MB of real RAM" />
      <Label
        x={360}
        y={228}
        look="note"
        text="heapUsed looks small, but the container counts everything"
      />
    </g>
  );
}

export function MemorySceneArt({ sceneId }: { sceneId: MemoryStorySceneId }) {
  switch (sceneId) {
    case "memory-stack-heap-intro":
      return <StackHeapIntroScene />;
    case "memory-function-returns":
      return <FunctionReturnsScene />;
    case "memory-gc-sweep":
      return <GcSweepScene />;
    case "memory-virtual-map":
      return <VirtualMapScene />;
    case "memory-paging":
      return <PagingScene />;
    case "memory-overflow-vs-leak":
      return <OverflowVsLeakScene />;
    case "memory-real-app":
      return <RealAppScene />;
  }
}
