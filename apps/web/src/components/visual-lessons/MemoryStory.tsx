import type { StorySceneId } from "@skillforge/shared";
import styles from "./StoryPlayer.module.css";

export type MemoryStorySceneId = Extract<
  StorySceneId,
  | "memory-stack-heap-intro"
  | "memory-virtual-map"
  | "memory-gc-sweep"
  | "memory-overflow-vs-leak"
  | "memory-real-app"
>;

function LockBadge({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${String(x)}, ${String(y)})`} aria-hidden="true">
      <rect x="0" y="0" width="24" height="20" rx="10" className={styles.pillBgPrimary} />
      <path
        d="M8 10V7.8a4 4 0 0 1 8 0V10"
        fill="none"
        stroke="var(--on-primary-soft)"
        strokeWidth="1.7"
      />
      <rect x="6.5" y="9.5" width="11" height="7" rx="2" className={styles.workerBody} />
    </g>
  );
}

function StackHeapIntroScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Inside 1 Process room: Stack holds quick sticky notes, Heap holds flexible lockers
      </text>

      {/* Outer Process Room */}
      <rect x="38" y="34" width="644" height="206" rx="18" className={styles.room} />
      <LockBadge x={56} y={46} />
      <text x="88" y="61" className={styles.labelStrong}>
        PROCESS MEMORY (Private room)
      </text>
      <text x="664" y="61" textAnchor="end" className={styles.labelMono}>
        pointer links Stack → Heap
      </text>

      {/* Left: Stack sticky-note pad */}
      <rect x="62" y="76" width="236" height="148" rx="12" className={styles.roomOk} />
      <text x="180" y="96" textAnchor="middle" className={styles.labelOk}>
        STACK · Sticky-note pad (LIFO)
      </text>
      <text x="180" y="111" textAnchor="middle" className={styles.labelSmall}>
        push on call · pop on return
      </text>

      {/* Bottom fixed frame */}
      <rect x="86" y="182" width="188" height="28" rx="6" className={styles.stackCard} />
      <text x="180" y="200" textAnchor="middle" className={styles.labelMono}>
        main(): port = 3000
      </text>

      {/* Middle frame */}
      <g className={styles.notePush}>
        <rect x="86" y="150" width="188" height="28" rx="6" className={styles.pillBgPrimary} />
        <text x="180" y="168" textAnchor="middle" className={styles.labelPrimary}>
          loadUser(): ptr → #12
        </text>
      </g>

      {/* Top frame */}
      <g className={styles.notePushDelay}>
        <rect x="86" y="118" width="188" height="28" rx="6" className={styles.pillBgOk} />
        <text x="180" y="136" textAnchor="middle" className={styles.labelOk}>
          add(): sum = 42 (pop!)
        </text>
      </g>

      {/* Pointer arrow from Stack frame to Heap locker */}
      <path d="M 274 164 C 330 164, 344 134, 404 134" className={styles.wireDashed} />
      <polygon points="404,134 395,129 395,139" fill="var(--primary)" />
      <text x="342" y="128" textAnchor="middle" className={styles.labelMono}>
        key ptr
      </text>

      {/* Right: Heap flexible warehouse lockers */}
      <rect x="382" y="76" width="276" height="148" rx="12" className={styles.heapTable} />
      <text x="520" y="96" textAnchor="middle" className={styles.labelPrimary}>
        HEAP · Warehouse lockers
      </text>
      <text x="520" y="111" textAnchor="middle" className={styles.labelSmall}>
        any size · lives after return
      </text>

      <g className={styles.cardPop1}>
        <rect x="404" y="122" width="132" height="36" rx="8" className={styles.roomMuted} />
        <text x="470" y="138" textAnchor="middle" className={styles.labelMono}>
          #12 &#123; name: &quot;Asha&quot; &#125;
        </text>
        <text x="470" y="152" textAnchor="middle" className={styles.labelSmall}>
          user object
        </text>
      </g>

      <g className={styles.cardPop2}>
        <rect x="546" y="122" width="92" height="36" rx="8" className={styles.roomMuted} />
        <text x="592" y="138" textAnchor="middle" className={styles.labelMono}>
          #47 [items]
        </text>
        <text x="592" y="152" textAnchor="middle" className={styles.labelSmall}>
          grows anytime
        </text>
      </g>

      <g className={styles.cardPop3}>
        <rect x="404" y="168" width="234" height="40" rx="8" className={styles.stackCard} />
        <text x="521" y="185" textAnchor="middle" className={styles.labelMono}>
          #88 cached JSON buffer (12 MB)
        </text>
        <text x="521" y="200" textAnchor="middle" className={styles.labelSmall}>
          Shared by threads · cleaned by GC
        </text>
      </g>
    </g>
  );
}

function VirtualMapScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Fake neat locker numbers (0..100) keep Process A and Process B completely isolated
      </text>

      {/* Left: Virtual Process A & B */}
      <g className={styles.slideInLeft}>
        <rect x="30" y="42" width="186" height="86" rx="12" className={styles.room} />
        <text x="123" y="64" textAnchor="middle" className={styles.labelStrong}>
          Process A (Virtual)
        </text>
        <rect x="46" y="76" width="154" height="36" rx="8" className={styles.pillBgPrimary} />
        <text x="123" y="92" textAnchor="middle" className={styles.labelMono}>
          Addr 0 .. 42 .. 100
        </text>
        <text x="123" y="106" textAnchor="middle" className={styles.labelSmall}>
          thinks RAM is all its own
        </text>
      </g>

      <g className={styles.slideInLeft}>
        <rect x="30" y="146" width="186" height="86" rx="12" className={styles.roomOk} />
        <text x="123" y="168" textAnchor="middle" className={styles.labelOk}>
          Process B (Virtual)
        </text>
        <rect x="46" y="180" width="154" height="36" rx="8" className={styles.pillBgOk} />
        <text x="123" y="196" textAnchor="middle" className={styles.labelMono}>
          Addr 0 .. 42 .. 100
        </text>
        <text x="123" y="210" textAnchor="middle" className={styles.labelSmall}>
          same #42, totally private!
        </text>
      </g>

      {/* Center: OS Page Table */}
      <rect x="276" y="58" width="168" height="158" rx="14" className={styles.roomWarn} />
      <text x="360" y="82" textAnchor="middle" className={styles.labelWarn}>
        OS Page Table
      </text>
      <text x="360" y="98" textAnchor="middle" className={styles.labelSmall}>
        4 KB chunk map
      </text>
      <rect x="292" y="112" width="136" height="32" rx="6" className={styles.stackCard} />
      <text x="360" y="132" textAnchor="middle" className={styles.labelMono}>
        A #42 → RAM P7
      </text>
      <rect x="292" y="156" width="136" height="32" rx="6" className={styles.stackCard} />
      <text x="360" y="176" textAnchor="middle" className={styles.labelMono}>
        B #42 → RAM P2
      </text>

      {/* Mapping wires */}
      <path d="M 216 94 L 276 128" className={styles.wireDashed} />
      <path d="M 216 196 L 276 172" className={styles.wireOkDashed} />
      <path d="M 444 128 L 504 188" className={styles.wireDashed} />
      <path d="M 444 172 L 504 108" className={styles.wireOkDashed} />

      {/* Right: Physical RAM frames */}
      <g className={styles.slideInRight}>
        <rect x="504" y="42" width="186" height="190" rx="14" className={styles.roomMuted} />
        <text x="597" y="64" textAnchor="middle" className={styles.labelStrong}>
          Real RAM (4 KB pages)
        </text>
        <rect x="520" y="78" width="154" height="28" rx="6" className={styles.stackCard} />
        <text x="597" y="96" textAnchor="middle" className={styles.labelMono}>
          Page P1 · Free
        </text>
        <rect x="520" y="110" width="154" height="28" rx="6" className={styles.pillBgOk} />
        <text x="597" y="128" textAnchor="middle" className={styles.labelOk}>
          Page P2 · B data
        </text>
        <rect x="520" y="142" width="154" height="28" rx="6" className={styles.stackCard} />
        <text x="597" y="160" textAnchor="middle" className={styles.labelMono}>
          Page P5 · OS Kernel
        </text>
        <rect x="520" y="174" width="154" height="28" rx="6" className={styles.pillBgPrimary} />
        <text x="597" y="192" textAnchor="middle" className={styles.labelPrimary}>
          Page P7 · A data
        </text>
        <text x="597" y="218" textAnchor="middle" className={styles.labelSmall}>
          Full RAM? Spill to SSD swap
        </text>
      </g>
    </g>
  );
}

function GcSweepScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Garbage Collector starts at Root keys — reachable objects stay, orphans get swept
      </text>

      <rect x="38" y="38" width="644" height="198" rx="16" className={styles.heapTable} />
      <text x="60" y="64" className={styles.labelPrimary}>
        HEAP · Reachability scan (Mark &amp; Sweep)
      </text>

      {/* Root node */}
      <rect x="64" y="96" width="124" height="86" rx="12" className={styles.room} />
      <circle cx="126" cy="126" r="18" className={styles.workerBody} />
      <text x="126" y="126" className={styles.workerText}>
        Root
      </text>
      <text x="126" y="158" textAnchor="middle" className={styles.labelMono}>
        global / Stack
      </text>
      <text x="126" y="172" textAnchor="middle" className={styles.labelSmall}>
        live keys
      </text>

      {/* Reachable wires */}
      <path d="M 188 124 L 254 104" className={styles.wireOk} />
      <path d="M 188 152 L 254 176" className={styles.wireOk} />
      <path d="M 388 104 L 444 104" className={styles.wireOk} />

      {/* Kept live objects */}
      <g className={styles.pulseWorker}>
        <rect x="254" y="82" width="134" height="44" rx="10" className={styles.roomOk} />
        <text x="321" y="102" textAnchor="middle" className={styles.labelOk}>
          User Session ✓
        </text>
        <text x="321" y="116" textAnchor="middle" className={styles.labelSmall}>
          reachable · kept
        </text>
      </g>

      <g>
        <rect x="254" y="154" width="134" height="44" rx="10" className={styles.roomOk} />
        <text x="321" y="174" textAnchor="middle" className={styles.labelOk}>
          Cart Items ✓
        </text>
        <text x="321" y="188" textAnchor="middle" className={styles.labelSmall}>
          reachable · kept
        </text>
      </g>

      <g>
        <rect x="444" y="82" width="110" height="44" rx="10" className={styles.roomOk} />
        <text x="499" y="102" textAnchor="middle" className={styles.labelOk}>
          Profile ✓
        </text>
        <text x="499" y="116" textAnchor="middle" className={styles.labelSmall}>
          via Session
        </text>
      </g>

      {/* Orphan object swept away */}
      <line x1="406" y1="176" x2="438" y2="176" className={styles.wireBadDashed} />
      <text x="422" y="168" textAnchor="middle" className={styles.labelBad}>
        ✕
      </text>

      <g className={styles.orphanSweep}>
        <rect x="444" y="154" width="170" height="44" rx="10" className={styles.roomBad} />
        <text x="529" y="174" textAnchor="middle" className={styles.labelBad}>
          Old Temp Obj
        </text>
        <text x="529" y="188" textAnchor="middle" className={styles.labelSmall}>
          no key → swept free!
        </text>
      </g>

      <rect x="190" y="206" width="340" height="22" rx="11" className={styles.pillBgPrimary} />
      <text x="360" y="221" textAnchor="middle" className={styles.labelPrimary}>
        Still referenced by global Map? GC CANNOT free it!
      </text>
    </g>
  );
}

function OverflowVsLeakScene() {
  return (
    <g className={styles.sceneEnter}>
      {/* Left: Stack Overflow */}
      <rect x="28" y="22" width="318" height="216" rx="16" className={styles.roomBad} />
      <text x="187" y="46" textAnchor="middle" className={styles.labelBad}>
        STACK OVERFLOW (Fast crash)
      </text>
      <text x="187" y="64" textAnchor="middle" className={styles.labelSmall}>
        fn() calls fn() with no base case
      </text>

      {/* Stack vertical tube */}
      <rect x="112" y="82" width="150" height="114" rx="8" className={styles.stackCard} />
      <line x1="94" y1="82" x2="280" y2="82" className={styles.wireBadDashed} />
      <text x="282" y="86" className={styles.labelMono}>
        ~1–8 MB
      </text>
      <g className={styles.stackFillWarn}>
        <rect x="122" y="88" width="130" height="102" rx="6" className={styles.workerBodyBad} />
        <text x="187" y="114" textAnchor="middle" className={styles.workerText}>
          fn()
        </text>
        <text x="187" y="138" textAnchor="middle" className={styles.workerText}>
          fn()
        </text>
        <text x="187" y="162" textAnchor="middle" className={styles.workerText}>
          fn()
        </text>
      </g>

      <rect x="74" y="204" width="226" height="24" rx="12" className={styles.pillBgBad} />
      <text x="187" y="220" textAnchor="middle" className={styles.labelBad}>
        Max call stack exceeded!
      </text>

      {/* Right: Heap Memory Leak */}
      <rect x="374" y="22" width="318" height="216" rx="16" className={styles.roomWarn} />
      <rect x="382" y="30" width="302" height="200" rx="12" className={styles.blastRing} />
      <text x="533" y="46" textAnchor="middle" className={styles.labelWarn}>
        HEAP LEAK → OOM (Slow crash)
      </text>
      <text x="533" y="64" textAnchor="middle" className={styles.labelSmall}>
        Global Map / listener never deleted
      </text>

      {/* Heap box filling up slowly */}
      <rect x="444" y="82" width="178" height="114" rx="8" className={styles.stackCard} />
      <g className={styles.heapGrowSlow}>
        <rect x="454" y="88" width="158" height="102" rx="6" className={styles.workerBodyWarn} />
        <text x="533" y="122" textAnchor="middle" className={styles.workerText}>
          leaked[]
        </text>
        <text x="533" y="148" textAnchor="middle" className={styles.workerText}>
          kept forever
        </text>
      </g>

      <rect x="420" y="204" width="226" height="24" rx="12" className={styles.pillBgWarn} />
      <text x="533" y="220" textAnchor="middle" className={styles.labelWarn}>
        RAM full → OS OOM killer!
      </text>
    </g>
  );
}

function RealAppScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelStrong}>
        Real app: Node.js / Chrome memory readout
      </text>

      <rect x="38" y="36" width="644" height="154" rx="16" className={styles.room} />
      <LockBadge x={56} y={48} />
      <text x="88" y="63" className={styles.labelStrong}>
        RSS (Total real RAM inside OS)
      </text>
      <text x="664" y="63" textAnchor="end" className={styles.labelMono}>
        process.memoryUsage()
      </text>

      {/* Card 1: Stack */}
      <g className={styles.cardPop1}>
        <rect x="62" y="80" width="184" height="92" rx="12" className={styles.roomOk} />
        <text x="154" y="102" textAnchor="middle" className={styles.labelOk}>
          Call Stack
        </text>
        <text x="154" y="124" textAnchor="middle" className={styles.labelMono}>
          let i = 0; ptr;
        </text>
        <text x="154" y="144" textAnchor="middle" className={styles.labelSmall}>
          tiny local vars
        </text>
        <text x="154" y="160" textAnchor="middle" className={styles.labelSmall}>
          auto-freed on return
        </text>
      </g>

      {/* Card 2: heapUsed */}
      <g className={styles.cardPop2}>
        <rect x="268" y="80" width="184" height="92" rx="12" className={styles.heapTable} />
        <text x="360" y="102" textAnchor="middle" className={styles.labelPrimary}>
          heapUsed (JS Objects)
        </text>
        <text x="360" y="124" textAnchor="middle" className={styles.labelMono}>
          JSON · users · Map
        </text>
        <text x="360" y="144" textAnchor="middle" className={styles.labelSmall}>
          watched by V8 GC
        </text>
        <text x="360" y="160" textAnchor="middle" className={styles.labelSmall}>
          grows with live refs
        </text>
      </g>

      {/* Card 3: Native / Buffers */}
      <g className={styles.cardPop3}>
        <rect x="474" y="80" width="184" height="92" rx="12" className={styles.roomWarn} />
        <text x="566" y="102" textAnchor="middle" className={styles.labelWarn}>
          Buffers &amp; C++ code
        </text>
        <text x="566" y="124" textAnchor="middle" className={styles.labelMono}>
          images · TCP buffers
        </text>
        <text x="566" y="144" textAnchor="middle" className={styles.labelSmall}>
          outside JS heapUsed
        </text>
        <text x="566" y="160" textAnchor="middle" className={styles.labelSmall}>
          still inside total RSS!
        </text>
      </g>

      {/* Bottom comparison bar */}
      <rect x="86" y="204" width="548" height="32" rx="16" className={styles.pillBgPrimary} />
      <text x="360" y="224" textAnchor="middle" className={styles.labelPrimary}>
        Debug tip: watch rss (real RAM) AND heapUsed — rss &gt;&gt; heapUsed means native Buffers
      </text>
    </g>
  );
}

export function MemorySceneArt({ sceneId }: { sceneId: MemoryStorySceneId }) {
  switch (sceneId) {
    case "memory-stack-heap-intro":
      return <StackHeapIntroScene />;
    case "memory-virtual-map":
      return <VirtualMapScene />;
    case "memory-gc-sweep":
      return <GcSweepScene />;
    case "memory-overflow-vs-leak":
      return <OverflowVsLeakScene />;
    case "memory-real-app":
      return <RealAppScene />;
  }
}
