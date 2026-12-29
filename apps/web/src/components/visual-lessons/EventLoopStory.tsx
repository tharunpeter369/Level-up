import type { StorySceneId } from "@skillforge/shared";
import styles from "./StoryPlayer.module.css";

export type EventLoopStorySceneId = Extract<
  StorySceneId,
  | "io-blocking-wait"
  | "io-epoll-doorbell"
  | "io-node-event-loop"
  | "io-libuv-pool"
  | "io-cpu-block-trap"
>;

function WorkerChip({
  cx,
  cy,
  label,
  tone = "primary",
  pulse = false,
}: {
  cx: number;
  cy: number;
  label: string;
  tone?: "primary" | "ok" | "bad" | "warn";
  pulse?: boolean;
}) {
  const bodyClass =
    tone === "ok"
      ? styles.workerBodyOk
      : tone === "bad"
        ? styles.workerBodyBad
        : tone === "warn"
          ? styles.workerBodyWarn
          : styles.workerBody;

  return (
    <g className={pulse ? styles.pulseWorker : undefined}>
      <circle cx={cx} cy={cy} r="20" className={bodyClass} />
      <text x={cx} y={cy} className={styles.workerText}>
        {label}
      </text>
    </g>
  );
}

function BlockingWaitScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Blocking I/O: 1 chef stares at 1 boiling DB pot while everyone else waits stalled
      </text>

      {/* Left: waiting users queue */}
      <rect x="34" y="42" width="210" height="186" rx="14" className={styles.roomBad} />
      <text x="139" y="66" textAnchor="middle" className={styles.labelBad}>
        Users stalled in line
      </text>

      <g className={styles.queueBob}>
        <rect x="58" y="86" width="162" height="32" rx="8" className={styles.stackCard} />
        <text x="139" y="106" textAnchor="middle" className={styles.labelMono}>
          User #2 · waiting...
        </text>
      </g>
      <g className={styles.queueBobDelay}>
        <rect x="58" y="128" width="162" height="32" rx="8" className={styles.stackCard} />
        <text x="139" y="148" textAnchor="middle" className={styles.labelMono}>
          User #3 · waiting...
        </text>
      </g>
      <g className={styles.queueBob}>
        <rect x="58" y="170" width="162" height="32" rx="8" className={styles.stackCard} />
        <text x="139" y="190" textAnchor="middle" className={styles.labelMono}>
          User #4 · timeout!
        </text>
      </g>

      {/* Right: 1 thread blocked staring at DB pot */}
      <rect x="280" y="42" width="406" height="186" rx="14" className={styles.roomWarn} />
      <text x="483" y="66" textAnchor="middle" className={styles.labelWarn}>
        1 Blocking Thread (frozen waiting on I/O)
      </text>

      <WorkerChip cx={356} cy={136} label="T1" tone="warn" />
      <text x="356" y="172" textAnchor="middle" className={styles.labelSmall}>
        idle CPU!
      </text>

      <path d="M 380 136 L 444 136" className={styles.wireWarn} />
      <text x="412" y="126" textAnchor="middle" className={styles.labelMono}>
        staring
      </text>

      {/* Boiling DB pot */}
      <rect x="444" y="96" width="212" height="82" rx="14" className={styles.roomMuted} />
      <text x="550" y="120" textAnchor="middle" className={styles.labelStrong}>
        User #1 DB Query
      </text>
      <text x="550" y="138" textAnchor="middle" className={styles.labelSmall}>
        taking 200 ms on disk
      </text>
      <rect x="468" y="150" width="164" height="12" rx="6" className={styles.stackCard} />
      <rect
        x="468"
        y="150"
        width="164"
        height="12"
        rx="6"
        className={styles.waitBar}
        fill="var(--warn)"
      />

      <text x="483" y="210" textAnchor="middle" className={styles.labelBad}>
        Wasted time: thread does zero work while pot boils!
      </text>
    </g>
  );
}

function EpollDoorbellScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Non-blocking OS doorbell (epoll / kqueue): start 3 pots, wake ONLY when one rings
      </text>

      {/* Left: chef starting all 3 pots */}
      <rect x="34" y="42" width="174" height="186" rx="14" className={styles.roomOk} />
      <text x="121" y="68" textAnchor="middle" className={styles.labelOk}>
        1 Chef (free!)
      </text>
      <WorkerChip cx={121} cy={126} label="T1" tone="ok" pulse />
      <text x="121" y="164" textAnchor="middle" className={styles.labelSmall}>
        never checks
      </text>
      <text x="121" y="180" textAnchor="middle" className={styles.labelSmall}>
        empty pots
      </text>
      <rect x="52" y="192" width="138" height="22" rx="11" className={styles.pillBgOk} />
      <text x="121" y="207" textAnchor="middle" className={styles.labelOk}>
        O(ready) work!
      </text>

      {/* Center: OS doorbell */}
      <rect x="244" y="68" width="144" height="134" rx="14" className={styles.room} />
      <text x="316" y="94" textAnchor="middle" className={styles.labelPrimary}>
        OS Kernel
      </text>
      <text x="316" y="110" textAnchor="middle" className={styles.labelMono}>
        epoll / kqueue
      </text>
      <circle cx="316" cy="150" r="22" className={styles.ringBell} />
      <circle cx="316" cy="150" r="14" className={styles.workerBodyOk} />
      <text x="316" y="150" className={styles.workerText}>
        ♪
      </text>
      <text x="316" y="190" textAnchor="middle" className={styles.labelSmall}>
        rings #2 only!
      </text>

      {/* Wires */}
      <path d="M 208 134 L 244 134" className={styles.wireOkDashed} />
      <path d="M 388 134 L 444 134" className={styles.wireOkDashed} />

      {/* Right: 3 DB/API pots */}
      <rect x="444" y="42" width="242" height="186" rx="14" className={styles.roomMuted} />
      <text x="565" y="66" textAnchor="middle" className={styles.labelStrong}>
        3 Waiting Pots (Sockets)
      </text>

      <rect x="464" y="82" width="202" height="36" rx="8" className={styles.stackCard} />
      <text x="565" y="104" textAnchor="middle" className={styles.labelMono}>
        Pot #1 · still boiling (silent)
      </text>

      <g className={styles.pulseWorker}>
        <rect x="464" y="128" width="202" height="36" rx="8" className={styles.pillBgOk} />
        <text x="565" y="150" textAnchor="middle" className={styles.labelOk}>
          Pot #2 · READY! Ring bell ✓
        </text>
      </g>

      <rect x="464" y="174" width="202" height="36" rx="8" className={styles.stackCard} />
      <text x="565" y="196" textAnchor="middle" className={styles.labelMono}>
        Pot #3 · still boiling (silent)
      </text>
    </g>
  );
}

function NodeEventLoopScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Node.js model: 1 Main JS Thread juggles thousands of waiting sockets with tiny RAM
      </text>

      <rect x="38" y="36" width="644" height="200" rx="18" className={styles.room} />
      <text x="62" y="62" className={styles.labelStrong}>
        1 NODE.JS PROCESS
      </text>
      <text x="658" y="62" textAnchor="end" className={styles.labelOk}>
        ~tens of MB for 10,000 idle sockets
      </text>

      {/* Left: Spinning Event Loop */}
      <circle cx="204" cy="144" r="56" className={styles.heapTable} />
      <g className={styles.spinLoop}>
        <circle
          cx="204"
          cy="144"
          r="56"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="4"
          strokeDasharray="44 132"
        />
      </g>
      <WorkerChip cx={204} cy={136} label="JS" tone="primary" pulse />
      <text x="204" y="170" textAnchor="middle" className={styles.labelPrimary}>
        Event Loop
      </text>
      <text x="204" y="218" textAnchor="middle" className={styles.labelSmall}>
        1 Main JS Thread (runs callbacks)
      </text>

      {/* Arrow to kernel queue */}
      <path d="M 272 144 L 348 144" className={styles.wireOkDashed} />
      <polygon points="348,144 339,139 339,149" fill="var(--ok)" />
      <text x="310" y="132" textAnchor="middle" className={styles.labelMono}>
        ready fds
      </text>

      {/* Right: Thousands of sockets inside OS */}
      <rect x="348" y="82" width="308" height="122" rx="14" className={styles.roomOk} />
      <text x="502" y="106" textAnchor="middle" className={styles.labelOk}>
        10,000 Waiting Sockets (epoll / kqueue)
      </text>
      <rect x="370" y="120" width="124" height="30" rx="8" className={styles.pillBgPrimary} />
      <text x="432" y="139" textAnchor="middle" className={styles.labelMono}>
        Postgres queries
      </text>
      <rect x="508" y="120" width="124" height="30" rx="8" className={styles.pillBgPrimary} />
      <text x="570" y="139" textAnchor="middle" className={styles.labelMono}>
        HTTP / Redis APIs
      </text>
      <rect x="370" y="160" width="262" height="30" rx="8" className={styles.stackCard} />
      <text x="501" y="179" textAnchor="middle" className={styles.labelSmall}>
        Zero 8 MB idle thread stacks per user!
      </text>
    </g>
  );
}

function LibuvPoolScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Hidden helper team inside Node.js: 4 sibling libuv threads handle slow disk/crypto work
      </text>

      <rect x="34" y="38" width="652" height="198" rx="18" className={styles.room} />
      <text x="58" y="64" className={styles.labelStrong}>
        SAME NODE.JS PROCESS (1 Event Loop + 4 libuv siblings)
      </text>

      {/* Main JS Thread box */}
      <rect x="58" y="84" width="194" height="130" rx="14" className={styles.roomMuted} />
      <WorkerChip cx={155} cy={128} label="JS" tone="primary" pulse />
      <text x="155" y="166" textAnchor="middle" className={styles.labelPrimary}>
        Main JS Thread
      </text>
      <text x="155" y="184" textAnchor="middle" className={styles.labelSmall}>
        stays free for HTTP
      </text>
      <text x="155" y="200" textAnchor="middle" className={styles.labelMono}>
        TCP/HTTP → OS epoll
      </text>

      {/* Offload arrows */}
      <path d="M 252 132 L 326 132" className={styles.wireDashed} />
      <polygon points="326,132 317,127 317,137" fill="var(--primary)" />
      <text x="289" y="122" textAnchor="middle" className={styles.labelMono}>
        offload
      </text>

      <path d="M 326 168 L 252 168" className={styles.wireOkDashed} />
      <polygon points="252,168 261,163 261,173" fill="var(--ok)" />
      <text x="289" y="186" textAnchor="middle" className={styles.labelOk}>
        done cb
      </text>

      {/* Right: Hidden 4-thread libuv pool */}
      <rect x="326" y="84" width="336" height="130" rx="14" className={styles.heapTable} />
      <text x="494" y="106" textAnchor="middle" className={styles.labelPrimary}>
        libuv Thread Pool (default size = 4)
      </text>

      <g className={styles.cardPop1}>
        <WorkerChip cx={380} cy={146} label="L1" tone="ok" pulse />
        <text x="380" y="182" textAnchor="middle" className={styles.labelMono}>
          fs.read
        </text>
      </g>
      <g className={styles.cardPop2}>
        <WorkerChip cx={456} cy={146} label="L2" tone="ok" pulse />
        <text x="456" y="182" textAnchor="middle" className={styles.labelMono}>
          crypto
        </text>
      </g>
      <g className={styles.cardPop3}>
        <WorkerChip cx={532} cy={146} label="L3" tone="ok" pulse />
        <text x="532" y="182" textAnchor="middle" className={styles.labelMono}>
          dns.lookup
        </text>
      </g>
      <g className={styles.cardPop3}>
        <WorkerChip cx={608} cy={146} label="L4" tone="ok" pulse />
        <text x="608" y="182" textAnchor="middle" className={styles.labelMono}>
          zlib zip
        </text>
      </g>

      <text x="494" y="204" textAnchor="middle" className={styles.labelSmall}>
        Tunable via UV_THREADPOOL_SIZE (max 1024)
      </text>
    </g>
  );
}

function CpuBlockTrapScene() {
  return (
    <g className={styles.sceneEnter}>
      {/* Left: Heavy CPU blocks main thread */}
      <rect x="28" y="24" width="318" height="212" rx="16" className={styles.roomBad} />
      <rect x="36" y="32" width="302" height="196" rx="12" className={styles.blastRing} />
      <text x="187" y="50" textAnchor="middle" className={styles.labelBad}>
        TRAP: Heavy CPU on Main Thread
      </text>

      <rect x="64" y="70" width="246" height="58" rx="12" className={styles.workerBodyBad} />
      <text x="187" y="94" textAnchor="middle" className={styles.workerText}>
        Huge JSON.parse / Image resize
      </text>
      <text x="187" y="114" textAnchor="middle" className={styles.workerText}>
        Blocks loop for 800 ms!
      </text>

      <rect x="64" y="142" width="76" height="36" rx="8" className={styles.pillBgBad} />
      <text x="102" y="164" textAnchor="middle" className={styles.labelBad}>
        U1 frozen
      </text>
      <rect x="149" y="142" width="76" height="36" rx="8" className={styles.pillBgBad} />
      <text x="187" y="164" textAnchor="middle" className={styles.labelBad}>
        U2 frozen
      </text>
      <rect x="234" y="142" width="76" height="36" rx="8" className={styles.pillBgBad} />
      <text x="272" y="164" textAnchor="middle" className={styles.labelBad}>
        U3 frozen
      </text>

      <text x="187" y="212" textAnchor="middle" className={styles.labelMono}>
        1 CPU task stalls ALL waiting users
      </text>

      {/* Right: Fix with worker_threads */}
      <rect x="374" y="24" width="318" height="212" rx="16" className={styles.roomOk} />
      <text x="533" y="50" textAnchor="middle" className={styles.labelOk}>
        FIX: Offload to worker_threads
      </text>

      <rect x="406" y="70" width="122" height="106" rx="12" className={styles.roomMuted} />
      <WorkerChip cx={467} cy={106} label="JS" tone="ok" pulse />
      <text x="467" y="142" textAnchor="middle" className={styles.labelOk}>
        Loop free!
      </text>
      <text x="467" y="158" textAnchor="middle" className={styles.labelSmall}>
        U1 U2 U3 fast
      </text>

      <path d="M 528 122 L 560 122" className={styles.wireOkDashed} />

      <rect x="560" y="70" width="102" height="106" rx="12" className={styles.heapTable} />
      <WorkerChip cx={611} cy={106} label="W1" tone="primary" pulse />
      <text x="611" y="142" textAnchor="middle" className={styles.labelPrimary}>
        CPU work
      </text>
      <text x="611" y="158" textAnchor="middle" className={styles.labelSmall}>
        other core
      </text>

      <text x="533" y="212" textAnchor="middle" className={styles.labelMono}>
        Size pool to os.cpus().length!
      </text>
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
    case "io-libuv-pool":
      return <LibuvPoolScene />;
    case "io-cpu-block-trap":
      return <CpuBlockTrapScene />;
  }
}
