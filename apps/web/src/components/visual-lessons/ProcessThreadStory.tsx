import type { StorySceneId } from "@skillforge/shared";
import styles from "./StoryPlayer.module.css";

function LockIcon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${String(x)}, ${String(y)})`} aria-hidden="true">
      <rect x="0" y="0" width="26" height="22" rx="11" className={styles.pillBgPrimary} />
      <path
        d="M9 11V8.5a4 4 0 0 1 8 0V11"
        fill="none"
        stroke="var(--on-primary-soft)"
        strokeWidth="1.8"
      />
      <rect x="7" y="10.5" width="12" height="8" rx="2" className={styles.workerBody} />
    </g>
  );
}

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
      <circle cx={cx} cy={cy} r="21" className={bodyClass} />
      <text x={cx} y={cy} className={styles.workerText}>
        {label}
      </text>
    </g>
  );
}

function IntroScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="24" textAnchor="middle" className={styles.labelSmall}>
        Every running app is 1 Process — it starts with memory AND 1 main thread INSIDE it
      </text>

      {/* Outer Process Room — contains BOTH memory AND the thread */}
      <rect x="92" y="38" width="536" height="198" rx="18" className={styles.room} />
      <LockIcon x={112} y={50} />
      <text x="148" y="65" className={styles.labelStrong}>
        PROCESS (Whole app container — private walls)
      </text>

      {/* Inner label showing everything below belongs to the process */}
      <rect x="116" y="84" width="276" height="114" rx="12" className={styles.heapTable} />
      <text x="254" y="114" textAnchor="middle" className={styles.labelPrimary}>
        Process Memory (Heap)
      </text>
      <text x="254" y="136" textAnchor="middle" className={styles.labelSmall}>
        Objects, app data &amp; open files
      </text>
      <rect x="172" y="152" width="164" height="26" rx="6" className={styles.stackCard} />
      <text x="254" y="169" textAnchor="middle" className={styles.labelMono}>
        Private from other apps
      </text>

      {/* Connector inside the same Process room */}
      <line x1="392" y1="141" x2="432" y2="141" className={styles.wire} />

      {/* Main thread lives INSIDE the Process room */}
      <rect x="432" y="84" width="172" height="114" rx="12" className={styles.roomMuted} />
      <text x="518" y="102" textAnchor="middle" className={styles.labelPrimary}>
        Main thread (1st worker)
      </text>
      <WorkerChip cx={518} cy={132} label="T1" tone="primary" pulse />
      <rect x="458" y="160" width="120" height="26" rx="6" className={styles.stackCard} />
      <text x="518" y="177" textAnchor="middle" className={styles.labelMono}>
        T1&apos;s own stack
      </text>

      <text x="360" y="220" textAnchor="middle" className={styles.labelMono}>
        Both Memory AND T1 sit INSIDE the same Process box
      </text>
    </g>
  );
}

function WorkersScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="24" textAnchor="middle" className={styles.labelSmall}>
        T1, T2, and T3 are SIBLINGS inside 1 Process (T2 &amp; T3 are NOT inside T1)
      </text>

      {/* Single Process container */}
      <rect x="64" y="38" width="592" height="198" rx="18" className={styles.room} />
      <LockIcon x={84} y={50} />
      <text x="120" y="65" className={styles.labelStrong}>
        1 PROCESS = 1 Kitchen
      </text>
      <text x="636" y="65" textAnchor="end" className={styles.labelPrimary}>
        3 sibling threads inside
      </text>

      {/* Shared Heap table across the top inside the Process */}
      <rect x="116" y="80" width="488" height="46" rx="12" className={styles.heapTable} />
      <text x="360" y="100" textAnchor="middle" className={styles.labelPrimary}>
        Shared Heap Table (same memory for all 3 threads)
      </text>
      <text x="360" y="116" textAnchor="middle" className={styles.labelSmall}>
        app data · objects · open files
      </text>

      {/* Three vertical wires from shared Heap down to the 3 sibling threads */}
      <line x1="184" y1="126" x2="184" y2="144" className={styles.wire} />
      <line x1="360" y1="126" x2="360" y2="144" className={styles.wire} />
      <line x1="536" y1="126" x2="536" y2="144" className={styles.wire} />

      {/* Sibling Worker T1 (Main) */}
      <g>
        <rect x="116" y="144" width="136" height="78" rx="12" className={styles.roomMuted} />
        <WorkerChip cx={154} cy={176} label="T1" tone="primary" pulse />
        <text x="210" y="170" textAnchor="middle" className={styles.labelPrimary}>
          Main
        </text>
        <text x="210" y="185" textAnchor="middle" className={styles.labelSmall}>
          started 1st
        </text>
        <text x="184" y="210" textAnchor="middle" className={styles.labelMono}>
          own stack 1
        </text>
      </g>

      {/* Sibling Worker T2 */}
      <g className={styles.slideInLeft}>
        <rect x="292" y="144" width="136" height="78" rx="12" className={styles.roomOk} />
        <WorkerChip cx={330} cy={176} label="T2" tone="ok" pulse />
        <text x="386" y="170" textAnchor="middle" className={styles.labelOk}>
          Worker
        </text>
        <text x="386" y="185" textAnchor="middle" className={styles.labelSmall}>
          sibling
        </text>
        <text x="360" y="210" textAnchor="middle" className={styles.labelMono}>
          own stack 2
        </text>
      </g>

      {/* Sibling Worker T3 */}
      <g className={styles.slideInRight}>
        <rect x="468" y="144" width="136" height="78" rx="12" className={styles.roomOk} />
        <WorkerChip cx={506} cy={176} label="T3" tone="ok" pulse />
        <text x="562" y="170" textAnchor="middle" className={styles.labelOk}>
          Worker
        </text>
        <text x="562" y="185" textAnchor="middle" className={styles.labelSmall}>
          sibling
        </text>
        <text x="536" y="210" textAnchor="middle" className={styles.labelMono}>
          own stack 3
        </text>
      </g>
    </g>
  );
}

function SharingScene() {
  return (
    <g className={styles.sceneEnter}>
      {/* Top lane: Threads (FAST) */}
      <rect x="44" y="24" width="632" height="96" rx="14" className={styles.roomOk} />
      <text x="68" y="49" className={styles.labelOk}>
        THREADS (Same room) — Instant data sharing
      </text>
      <text x="652" y="49" textAnchor="end" className={styles.labelMono}>
        ~nanoseconds
      </text>
      <line x1="230" y1="84" x2="490" y2="84" className={styles.wire} />
      <rect x="295" y="71" width="130" height="26" rx="8" className={styles.heapTable} />
      <text x="360" y="88" textAnchor="middle" className={styles.labelPrimary}>
        shared memory
      </text>
      <WorkerChip cx={195} cy={84} label="T1" tone="ok" />
      <WorkerChip cx={525} cy={84} label="T2" tone="ok" />
      <circle cx="235" cy="84" r="9" className={styles.dotFast} />

      {/* Bottom lane: Processes (SLOWER) */}
      <rect x="44" y="140" width="632" height="98" rx="14" className={styles.roomWarn} />
      <text x="68" y="165" className={styles.labelWarn}>
        PROCESSES (Separate rooms) — Must pack &amp; send through OS pipe
      </text>
      <text x="652" y="165" textAnchor="end" className={styles.labelMono}>
        slower (IPC)
      </text>

      {/* Room A */}
      <rect x="92" y="178" width="132" height="46" rx="10" className={styles.room} />
      <text x="158" y="206" textAnchor="middle" className={styles.labelStrong}>
        Process A
      </text>

      {/* Room B */}
      <rect x="496" y="178" width="132" height="46" rx="10" className={styles.room} />
      <text x="562" y="206" textAnchor="middle" className={styles.labelStrong}>
        Process B
      </text>

      {/* OS Pipe tunnel */}
      <rect x="224" y="187" width="272" height="28" rx="8" className={styles.pipeTrack} />
      <text x="360" y="232" textAnchor="middle" className={styles.labelSmall}>
        Copy data out → through OS → unpack in Room B
      </text>
      <rect x="230" y="193" width="18" height="16" rx="4" className={styles.dotSlow} />
    </g>
  );
}

function CrashScene() {
  return (
    <g className={styles.sceneEnter}>
      {/* Left half: 3 Separate Processes */}
      <rect x="26" y="20" width="322" height="220" rx="14" className={styles.roomMuted} />
      <text x="187" y="46" textAnchor="middle" className={styles.labelOk}>
        3 SEPARATE PROCESSES
      </text>
      <text x="187" y="64" textAnchor="middle" className={styles.labelSmall}>
        One crashes → others stay SAFE
      </text>

      <g>
        <rect x="48" y="82" width="84" height="106" rx="12" className={styles.roomOk} />
        <WorkerChip cx={90} cy={126} label="P1" tone="ok" pulse />
        <text x="90" y="170" textAnchor="middle" className={styles.labelOk}>
          Alive
        </text>
      </g>

      <g className={styles.crashRoomPulse}>
        <rect x="145" y="82" width="84" height="106" rx="12" className={styles.roomBad} />
        <WorkerChip cx={187} cy={126} label="✕" tone="bad" />
        <text x="187" y="170" textAnchor="middle" className={styles.labelBad}>
          Crashed
        </text>
      </g>

      <g>
        <rect x="242" y="82" width="84" height="106" rx="12" className={styles.roomOk} />
        <WorkerChip cx={284} cy={126} label="P3" tone="ok" pulse />
        <text x="284" y="170" textAnchor="middle" className={styles.labelOk}>
          Alive
        </text>
      </g>

      <rect x="74" y="202" width="226" height="24" rx="12" className={styles.pillBgOk} />
      <text x="187" y="218" textAnchor="middle" className={styles.labelOk}>
        Only P2 restarts!
      </text>

      {/* Right half: 3 Threads in 1 Process */}
      <rect x="372" y="20" width="322" height="220" rx="14" className={styles.roomBad} />
      <rect x="380" y="28" width="306" height="204" rx="12" className={styles.blastRing} />
      <text x="533" y="46" textAnchor="middle" className={styles.labelBad}>
        3 THREADS (1 PROCESS)
      </text>
      <text x="533" y="64" textAnchor="middle" className={styles.labelSmall}>
        One crashes → WHOLE app dies
      </text>

      <rect x="404" y="84" width="258" height="102" rx="12" className={styles.roomBad} />
      <WorkerChip cx={452} cy={126} label="T1" tone="bad" />
      <WorkerChip cx={533} cy={126} label="✕" tone="bad" />
      <WorkerChip cx={614} cy={126} label="T3" tone="bad" />
      <text x="452" y="168" textAnchor="middle" className={styles.labelBad}>
        Stopped
      </text>
      <text x="533" y="168" textAnchor="middle" className={styles.labelBad}>
        Crashed
      </text>
      <text x="614" y="168" textAnchor="middle" className={styles.labelBad}>
        Stopped
      </text>

      <rect x="420" y="202" width="226" height="24" rx="12" className={styles.pillBgBad} />
      <text x="533" y="218" textAnchor="middle" className={styles.labelBad}>
        Shared room killed all 3
      </text>
    </g>
  );
}

function RaceScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="28" textAnchor="middle" className={styles.labelSmall}>
        Fast shared memory has one catch: two threads updating the SAME item at once
      </text>

      <rect x="92" y="46" width="536" height="186" rx="18" className={styles.roomWarn} />
      <text x="360" y="72" textAnchor="middle" className={styles.labelWarn}>
        Race Condition Risk (Shared Table)
      </text>

      {/* Shared balance card */}
      <rect x="275" y="114" width="170" height="72" rx="12" className={styles.heapTable} />
      <text x="360" y="142" textAnchor="middle" className={styles.labelSmall}>
        Shared Bank Balance
      </text>
      <text x="360" y="168" textAnchor="middle" className={styles.labelStrong}>
        $100
      </text>

      {/* Left worker lunging right */}
      <g className={styles.lungeLeft}>
        <WorkerChip cx={166} cy={150} label="T1" tone="warn" />
        <text x="166" y="192" textAnchor="middle" className={styles.labelMono}>
          −$10
        </text>
      </g>

      {/* Right worker lunging left */}
      <g className={styles.lungeRight}>
        <WorkerChip cx={554} cy={150} label="T2" tone="warn" />
        <text x="554" y="192" textAnchor="middle" className={styles.labelMono}>
          −$10
        </text>
      </g>

      {/* Lock dropping cleanly to fix it */}
      <g className={styles.lockDrop}>
        <rect x="260" y="84" width="200" height="26" rx="13" className={styles.pillBgOk} />
        <text x="360" y="101" textAnchor="middle" className={styles.labelOk}>
          Fix: Lock → one at a time
        </text>
      </g>

      <text x="360" y="216" textAnchor="middle" className={styles.labelSmall}>
        Without a lock, both read $100 and save $90 (one update disappears!)
      </text>
    </g>
  );
}

function ChromeScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="24" textAnchor="middle" className={styles.labelStrong}>
        Real app: How Chrome uses BOTH processes &amp; threads together
      </text>

      {/* Process 1: YouTube Tab */}
      <g className={styles.slideInLeft}>
        <rect x="28" y="42" width="310" height="174" rx="16" className={styles.room} />
        <LockIcon x={46} y={54} />
        <text x="80" y="69" className={styles.labelStrong}>
          Process 1 · Tab: YouTube
        </text>
        <text x="183" y="88" textAnchor="middle" className={styles.labelSmall}>
          Private memory for Tab 1 only
        </text>

        <rect x="46" y="98" width="274" height="30" rx="8" className={styles.heapTable} />
        <text x="183" y="117" textAnchor="middle" className={styles.labelPrimary}>
          Tab 1 Shared Heap (video + DOM)
        </text>

        <rect x="46" y="140" width="84" height="60" rx="10" className={styles.roomMuted} />
        <text x="88" y="165" textAnchor="middle" className={styles.labelPrimary}>
          Main
        </text>
        <text x="88" y="182" textAnchor="middle" className={styles.labelSmall}>
          JS &amp; clicks
        </text>

        <rect x="141" y="140" width="84" height="60" rx="10" className={styles.roomOk} />
        <text x="183" y="165" textAnchor="middle" className={styles.labelOk}>
          Audio
        </text>
        <text x="183" y="182" textAnchor="middle" className={styles.labelSmall}>
          sound
        </text>

        <rect x="236" y="140" width="84" height="60" rx="10" className={styles.roomOk} />
        <text x="278" y="165" textAnchor="middle" className={styles.labelOk}>
          Paint
        </text>
        <text x="278" y="182" textAnchor="middle" className={styles.labelSmall}>
          animations
        </text>
      </g>

      {/* Wall divider showing isolation */}
      <line x1="360" y1="52" x2="360" y2="208" className={styles.wireWarn} />
      <rect x="336" y="116" width="48" height="24" rx="12" className={styles.pillBgWarn} />
      <text x="360" y="132" textAnchor="middle" className={styles.labelWarn}>
        Wall
      </text>

      {/* Process 2: Bank Tab */}
      <g className={styles.slideInRight}>
        <rect x="382" y="42" width="310" height="174" rx="16" className={styles.roomOk} />
        <LockIcon x={400} y={54} />
        <text x="434" y="69" className={styles.labelStrong}>
          Process 2 · Tab: Bank
        </text>
        <text x="537" y="88" textAnchor="middle" className={styles.labelSmall}>
          Separate private memory (safe!)
        </text>

        <rect x="400" y="98" width="274" height="30" rx="8" className={styles.heapTable} />
        <text x="537" y="117" textAnchor="middle" className={styles.labelPrimary}>
          Tab 2 Shared Heap (passwords)
        </text>

        <rect x="424" y="140" width="106" height="60" rx="10" className={styles.roomMuted} />
        <text x="477" y="165" textAnchor="middle" className={styles.labelPrimary}>
          Main thread
        </text>
        <text x="477" y="182" textAnchor="middle" className={styles.labelSmall}>
          JS &amp; forms
        </text>

        <rect x="544" y="140" width="106" height="60" rx="10" className={styles.roomOk} />
        <text x="597" y="165" textAnchor="middle" className={styles.labelOk}>
          Paint thread
        </text>
        <text x="597" y="182" textAnchor="middle" className={styles.labelSmall}>
          smooth scroll
        </text>
      </g>

      <text x="360" y="236" textAnchor="middle" className={styles.labelMono}>
        Different tabs = separate Processes (safety) · Inside 1 tab = sibling Threads (smoothness)
      </text>
    </g>
  );
}

function UseCasesScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="30" textAnchor="middle" className={styles.labelStrong}>
        Quick Rule: Pick the right tool for your real app
      </text>

      {/* Card 1: Chrome Tabs */}
      <g className={styles.cardPop1}>
        <rect x="34" y="54" width="202" height="176" rx="14" className={styles.roomOk} />
        <rect x="52" y="72" width="166" height="26" rx="13" className={styles.pillBgOk} />
        <text x="135" y="89" textAnchor="middle" className={styles.labelOk}>
          PROCESSES
        </text>
        <text x="135" y="128" textAnchor="middle" className={styles.labelStrong}>
          Chrome Tabs
        </text>
        <text x="135" y="150" textAnchor="middle" className={styles.labelSmall}>
          Nginx workers · Postgres
        </text>
        <text x="135" y="182" textAnchor="middle" className={styles.labelMono}>
          Why: Safety
        </text>
        <text x="135" y="202" textAnchor="middle" className={styles.labelSmall}>
          1 crash cannot kill others
        </text>
      </g>

      {/* Card 2: Games & Video */}
      <g className={styles.cardPop2}>
        <rect x="259" y="54" width="202" height="176" rx="14" className={styles.room} />
        <rect x="277" y="72" width="166" height="26" rx="13" className={styles.pillBgPrimary} />
        <text x="360" y="89" textAnchor="middle" className={styles.labelPrimary}>
          THREADS
        </text>
        <text x="360" y="128" textAnchor="middle" className={styles.labelStrong}>
          Games &amp; Video
        </text>
        <text x="360" y="150" textAnchor="middle" className={styles.labelSmall}>
          UI smooth animation · Math
        </text>
        <text x="360" y="182" textAnchor="middle" className={styles.labelMono}>
          Why: Speed + Sharing
        </text>
        <text x="360" y="202" textAnchor="middle" className={styles.labelSmall}>
          Share huge map with 0 copy
        </text>
      </g>

      {/* Card 3: Node API */}
      <g className={styles.cardPop3}>
        <rect x="484" y="54" width="202" height="176" rx="14" className={styles.roomWarn} />
        <rect x="502" y="72" width="166" height="26" rx="13" className={styles.pillBgWarn} />
        <text x="585" y="89" textAnchor="middle" className={styles.labelWarn}>
          EVENT LOOP
        </text>
        <text x="585" y="128" textAnchor="middle" className={styles.labelStrong}>
          Node.js / APIs
        </text>
        <text x="585" y="150" textAnchor="middle" className={styles.labelSmall}>
          10,000 users waiting on DB
        </text>
        <text x="585" y="182" textAnchor="middle" className={styles.labelMono}>
          Why: Tiny RAM
        </text>
        <text x="585" y="202" textAnchor="middle" className={styles.labelSmall}>
          No idle thread stacks
        </text>
      </g>
    </g>
  );
}

export function StorySceneArt({ sceneId }: { sceneId: StorySceneId }) {
  switch (sceneId) {
    case "process-vs-thread-intro":
      return <IntroScene />;
    case "process-vs-thread-workers":
      return <WorkersScene />;
    case "process-vs-thread-sharing":
      return <SharingScene />;
    case "process-vs-thread-crash":
      return <CrashScene />;
    case "process-vs-thread-race":
      return <RaceScene />;
    case "process-vs-thread-chrome":
      return <ChromeScene />;
    case "process-vs-thread-usecases":
      return <UseCasesScene />;
  }
}
