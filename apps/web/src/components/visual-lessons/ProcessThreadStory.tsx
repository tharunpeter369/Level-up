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
      {/* SSD: the app file, not running yet */}
      <rect x="20" y="84" width="116" height="104" rx="12" className={styles.roomMuted} />
      <text x="78" y="110" textAnchor="middle" className={styles.labelStrong}>
        SSD
      </text>
      <rect x="36" y="124" width="84" height="26" rx="6" className={styles.stackCard} />
      <text x="78" y="141" textAnchor="middle" className={styles.labelMono}>
        app file
      </text>
      <text x="78" y="172" textAnchor="middle" className={styles.labelSmall}>
        asleep
      </text>

      <text x="164" y="124" textAnchor="middle" className={styles.labelSmall}>
        copy
      </text>
      <line x1="138" y1="137" x2="190" y2="137" className={styles.wireDashed} />
      <path d="M190 137l-9 -6v12z" className={styles.arrowHead} />

      {/* RAM: holds the process, which holds the heap and the main thread */}
      <rect x="192" y="14" width="358" height="232" rx="16" className={styles.roomMuted} />
      <text x="212" y="38" className={styles.labelStrong}>
        RAM
      </text>
      <text x="530" y="38" textAnchor="end" className={styles.labelSmall}>
        only holds things
      </text>
      <rect x="210" y="50" width="322" height="180" rx="14" className={styles.room} />
      <LockIcon x={224} y={62} />
      <text x="260" y="78" className={styles.labelStrong}>
        Process (your running app)
      </text>
      <rect x="226" y="98" width="140" height="114" rx="12" className={styles.heapTable} />
      <text x="296" y="150" textAnchor="middle" className={styles.labelPrimary}>
        Heap
      </text>
      <text x="296" y="170" textAnchor="middle" className={styles.labelSmall}>
        the app&apos;s data
      </text>
      <rect x="382" y="98" width="134" height="114" rx="12" className={styles.roomMuted} />
      <text x="449" y="118" textAnchor="middle" className={styles.labelStrong}>
        Main thread
      </text>
      <WorkerChip cx={449} cy={148} label="T1" />
      <rect x="400" y="178" width="98" height="24" rx="6" className={styles.stackCard} />
      <text x="449" y="194" textAnchor="middle" className={styles.labelMono}>
        own stack
      </text>

      <text x="582" y="124" textAnchor="middle" className={styles.labelSmall}>
        steps
      </text>
      <line x1="552" y1="137" x2="606" y2="137" className={styles.wireDashed} />
      <path d="M606 137l-9 -6v12z" className={styles.arrowHead} />

      {/* CPU core: does the work */}
      <g className={styles.pulseWorker}>
        <rect x="608" y="84" width="96" height="104" rx="12" className={styles.roomOk} />
        <text x="656" y="114" textAnchor="middle" className={styles.labelOk}>
          CPU core
        </text>
        <text x="656" y="138" textAnchor="middle" className={styles.labelNote}>
          the chef:
        </text>
        <text x="656" y="156" textAnchor="middle" className={styles.labelNote}>
          does the work
        </text>
      </g>
    </g>
  );
}

function WorkersScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="24" textAnchor="middle" className={styles.labelSmall}>
        T1, T2 and T3 sit side by side in one process. T2 and T3 are not inside T1
      </text>

      {/* Single Process container */}
      <rect x="64" y="38" width="592" height="198" rx="18" className={styles.room} />
      <LockIcon x={84} y={50} />
      <text x="120" y="65" className={styles.labelStrong}>
        1 process = 1 kitchen
      </text>
      <text x="636" y="65" textAnchor="end" className={styles.labelPrimary}>
        3 sibling threads inside
      </text>

      {/* Shared Heap table across the top inside the Process */}
      <rect x="116" y="80" width="488" height="46" rx="12" className={styles.heapTable} />
      <text x="360" y="100" textAnchor="middle" className={styles.labelPrimary}>
        Shared heap (all 3 threads use it)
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
        Threads (same kitchen): share data directly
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
        Processes (separate kitchens): data is copied through the OS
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
        Copy data out → through OS → unpack in Process B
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
        3 separate processes
      </text>
      <text x="187" y="64" textAnchor="middle" className={styles.labelSmall}>
        One crashes → others stay safe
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
        3 threads (1 process)
      </text>
      <text x="533" y="64" textAnchor="middle" className={styles.labelSmall}>
        Shared memory breaks → all stop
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
        One crash stopped all 3
      </text>
    </g>
  );
}

/** A thread drawn as a small card, so the scheduler scenes can move it between places. */
function ThreadCard({
  x,
  y,
  label,
  note,
  tone,
}: {
  x: number;
  y: number;
  label: string;
  note: string;
  tone: "ok" | "muted" | "warn";
}) {
  const box = tone === "ok" ? styles.roomOk : tone === "warn" ? styles.roomWarn : styles.roomMuted;
  return (
    <g>
      <rect x={x} y={y} width="136" height="46" rx="10" className={box} />
      <text x={x + 26} y={y + 28} textAnchor="middle" className={styles.labelStrong}>
        {label}
      </text>
      <text x={x + 48} y={y + 28} className={styles.labelNote}>
        {note}
      </text>
    </g>
  );
}

function SchedulerScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="24" textAnchor="middle" className={styles.labelStrong}>
        The scheduler (part of the OS) decides who runs next
      </text>

      <rect x="24" y="42" width="188" height="196" rx="14" className={styles.pipeTrack} />
      <text x="118" y="68" textAnchor="middle" className={styles.labelStrong}>
        Ready
      </text>
      <text x="118" y="86" textAnchor="middle" className={styles.labelSmall}>
        in the queue for a core
      </text>

      <rect x="266" y="42" width="188" height="196" rx="14" className={styles.room} />
      <text x="360" y="68" textAnchor="middle" className={styles.labelStrong}>
        Running
      </text>
      <text x="360" y="86" textAnchor="middle" className={styles.labelSmall}>
        2 cores = 2 at a time
      </text>

      <rect x="508" y="42" width="188" height="196" rx="14" className={styles.pipeTrack} />
      <text x="602" y="68" textAnchor="middle" className={styles.labelStrong}>
        Waiting
      </text>
      <text x="602" y="86" textAnchor="middle" className={styles.labelSmall}>
        uses no core
      </text>
      <ThreadCard x={534} y={104} label="T5" note="database" tone="warn" />
      <text x="602" y="192" textAnchor="middle" className={styles.labelSmall}>
        Reply arrives?
      </text>
      <text x="602" y="210" textAnchor="middle" className={styles.labelSmall}>
        Then T5 becomes Ready
      </text>

      <line x1="214" y1="130" x2="264" y2="130" className={styles.wireDashed} />
      <path d="M264 130l-9 -6v12z" className={styles.arrowHead} />
      <line x1="264" y1="188" x2="214" y2="188" className={styles.wireDashed} />
      <path d="M214 188l9 -6v12z" className={styles.arrowHead} />

      {/* The same four threads swap places when their turn ends */}
      <g className={styles.turnA}>
        <ThreadCard x={50} y={104} label="T3" note="next" tone="muted" />
        <ThreadCard x={50} y={166} label="T4" note="next" tone="muted" />
        <ThreadCard x={292} y={104} label="T1" note="on core 1" tone="ok" />
        <ThreadCard x={292} y={166} label="T2" note="on core 2" tone="ok" />
      </g>
      <g className={styles.turnB}>
        <ThreadCard x={50} y={104} label="T1" note="next" tone="muted" />
        <ThreadCard x={50} y={166} label="T2" note="next" tone="muted" />
        <ThreadCard x={292} y={104} label="T3" note="on core 1" tone="ok" />
        <ThreadCard x={292} y={166} label="T4" note="on core 2" tone="ok" />
      </g>
    </g>
  );
}

function CoreContents({ thread, step, total }: { thread: string; step: string; total: string }) {
  return (
    <g>
      <text x="360" y="62" textAnchor="middle" className={styles.labelOk}>
        now running {thread}
      </text>
      <rect x="248" y="74" width="106" height="30" rx="8" className={styles.stackCard} />
      <text x="301" y="93" textAnchor="middle" className={styles.labelMono}>
        {step}
      </text>
      <rect x="366" y="74" width="106" height="30" rx="8" className={styles.stackCard} />
      <text x="419" y="93" textAnchor="middle" className={styles.labelMono}>
        {total}
      </text>
    </g>
  );
}

function SwitchScene() {
  return (
    <g className={styles.sceneEnter}>
      <rect x="226" y="14" width="268" height="104" rx="14" className={styles.roomOk} />
      <text x="360" y="38" textAnchor="middle" className={styles.labelStrong}>
        CPU core (registers)
      </text>
      <g className={styles.turnA}>
        <CoreContents thread="T1" step="step 42" total="total = 7" />
      </g>
      <g className={styles.turnB}>
        <CoreContents thread="T2" step="step 9" total="total = 3" />
      </g>

      <line x1="262" y1="120" x2="210" y2="155" className={styles.wireDashed} />
      <path d="M210 155h11l-7 -10z" className={styles.arrowHead} />
      <text x="206" y="138" textAnchor="end" className={styles.labelStrong}>
        1 · Save T1
      </text>
      <line x1="510" y1="155" x2="458" y2="120" className={styles.wireDashed} />
      <path d="M458 120l11 0l-7 10z" className={styles.arrowHead} />
      <text x="514" y="138" className={styles.labelStrong}>
        2 · Load T2
      </text>

      <rect x="24" y="156" width="672" height="92" rx="14" className={styles.pipeTrack} />
      <text x="360" y="206" textAnchor="middle" className={styles.labelStrong}>
        RAM
      </text>
      <rect x="44" y="174" width="270" height="58" rx="10" className={styles.room} />
      <text x="64" y="198" className={styles.labelStrong}>
        T1&apos;s bookmark
      </text>
      <text x="64" y="218" className={styles.labelMono}>
        step 42 · total = 7
      </text>
      <rect x="406" y="174" width="270" height="58" rx="10" className={styles.room} />
      <text x="426" y="198" className={styles.labelStrong}>
        T2&apos;s bookmark
      </text>
      <text x="426" y="218" className={styles.labelMono}>
        step 9 · total = 3
      </text>
    </g>
  );
}

function ChromeScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="24" textAnchor="middle" className={styles.labelStrong}>
        Real app: How Chrome uses both processes &amp; threads together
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
          Compositor
        </text>
        <text x="183" y="182" textAnchor="middle" className={styles.labelNote}>
          scrolling
        </text>

        <rect x="236" y="140" width="84" height="60" rx="10" className={styles.roomOk} />
        <text x="278" y="165" textAnchor="middle" className={styles.labelOk}>
          Worker
        </text>
        <text x="278" y="182" textAnchor="middle" className={styles.labelNote}>
          background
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
        <text x="537" y="88" textAnchor="middle" className={styles.labelNote}>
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
          Compositor
        </text>
        <text x="597" y="182" textAnchor="middle" className={styles.labelNote}>
          scrolling
        </text>
      </g>

      <text x="360" y="236" textAnchor="middle" className={styles.labelMono}>
        Different sites: separate processes · Inside one tab: threads that share memory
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
          Processes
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
          Threads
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
          Event loop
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
    case "process-vs-thread-scheduler":
      return <SchedulerScene />;
    case "process-vs-thread-switch":
      return <SwitchScene />;
    case "process-vs-thread-chrome":
      return <ChromeScene />;
    case "process-vs-thread-usecases":
      return <UseCasesScene />;
  }
}
