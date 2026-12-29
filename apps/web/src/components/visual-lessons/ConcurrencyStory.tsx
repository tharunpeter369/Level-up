import type { StorySceneId } from "@skillforge/shared";
import styles from "./StoryPlayer.module.css";

export type ConcurrencyStorySceneId = Extract<
  StorySceneId,
  | "concurrency-race-clash"
  | "concurrency-mutex-fix"
  | "concurrency-semaphore"
  | "concurrency-deadlock-freeze"
  | "concurrency-lock-order-fix"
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

function PadlockShape({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${String(x)}, ${String(y)})`} aria-hidden="true">
      <rect x="0" y="0" width="32" height="28" rx="14" className={styles.pillBgOk} />
      <path d="M11 13V9.5a5 5 0 0 1 10 0V13" fill="none" stroke="var(--ok)" strokeWidth="2.2" />
      <rect x="9" y="13" width="14" height="10" rx="2.5" className={styles.workerBodyOk} />
    </g>
  );
}

function RaceClashScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Without a lock, both threads read $100 at once and overwrite each other
      </text>

      <rect x="48" y="38" width="624" height="196" rx="18" className={styles.roomBad} />
      <text x="360" y="64" textAnchor="middle" className={styles.labelBad}>
        RACE CONDITION · Lost update!
      </text>

      {/* Center shared balance card */}
      <rect x="272" y="96" width="176" height="82" rx="12" className={styles.heapTable} />
      <text x="360" y="120" textAnchor="middle" className={styles.labelSmall}>
        Shared Balance
      </text>
      <text x="360" y="148" textAnchor="middle" className={styles.labelStrong}>
        $100 → $90
      </text>
      <text x="360" y="168" textAnchor="middle" className={styles.labelBad}>
        (should be $80!)
      </text>

      {/* T1 lunging from left */}
      <g className={styles.lungeLeft}>
        <WorkerChip cx={136} cy={136} label="T1" tone="warn" />
        <text x="136" y="168" textAnchor="middle" className={styles.labelMono}>
          read $100
        </text>
        <text x="136" y="184" textAnchor="middle" className={styles.labelBad}>
          save $90
        </text>
      </g>

      {/* T2 lunging from right */}
      <g className={styles.lungeRight}>
        <WorkerChip cx={584} cy={136} label="T2" tone="warn" />
        <text x="584" y="168" textAnchor="middle" className={styles.labelMono}>
          read $100
        </text>
        <text x="584" y="184" textAnchor="middle" className={styles.labelBad}>
          save $90
        </text>
      </g>

      <rect x="174" y="196" width="372" height="24" rx="12" className={styles.pillBgBad} />
      <text x="360" y="212" textAnchor="middle" className={styles.labelBad}>
        Two −$10 withdrawals, only $10 missing — $10 vanishes!
      </text>
    </g>
  );
}

function MutexFixScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        A mutex padlock lets ONLY 1 thread touch the balance at a time
      </text>

      <rect x="48" y="38" width="624" height="196" rx="18" className={styles.roomOk} />
      <text x="360" y="64" textAnchor="middle" className={styles.labelOk}>
        MUTEX (1 key at a time)
      </text>

      {/* Step 1 box: T1 holds padlock */}
      <g className={styles.cardPop1}>
        <rect x="74" y="84" width="248" height="106" rx="12" className={styles.room} />
        <text x="198" y="106" textAnchor="middle" className={styles.labelPrimary}>
          1. T1 locks &amp; edits
        </text>
        <WorkerChip cx={124} cy={146} label="T1" tone="ok" pulse />
        <rect x="164" y="124" width="136" height="44" rx="8" className={styles.heapTable} />
        <text x="232" y="144" textAnchor="middle" className={styles.labelStrong}>
          $100 → $90
        </text>
        <text x="232" y="160" textAnchor="middle" className={styles.labelOk}>
          unlocks key
        </text>
      </g>

      {/* Animated padlock dropping onto Step 1 */}
      <g className={styles.padlockClamp}>
        <PadlockShape x={182} y={70} />
      </g>

      {/* Handoff arrow */}
      <path d="M 322 138 L 398 138" className={styles.wireOkDashed} />
      <polygon points="398,138 389,133 389,143" fill="var(--ok)" />
      <text x="360" y="128" textAnchor="middle" className={styles.labelMono}>
        key free
      </text>

      {/* Step 2 box: T2 takes turn safely */}
      <g className={styles.cardPop2}>
        <rect x="398" y="84" width="248" height="106" rx="12" className={styles.roomOk} />
        <text x="522" y="106" textAnchor="middle" className={styles.labelOk}>
          2. T2 waits, then edits
        </text>
        <WorkerChip cx={448} cy={146} label="T2" tone="ok" pulse />
        <rect x="488" y="124" width="136" height="44" rx="8" className={styles.heapTable} />
        <text x="556" y="144" textAnchor="middle" className={styles.labelStrong}>
          $90 → $80
        </text>
        <text x="556" y="160" textAnchor="middle" className={styles.labelOk}>
          exact balance!
        </text>
      </g>

      <rect x="200" y="200" width="320" height="22" rx="11" className={styles.pillBgOk} />
      <text x="360" y="215" textAnchor="middle" className={styles.labelOk}>
        Both withdrawals saved: Final balance = $80 ✓
      </text>
    </g>
  );
}

function SemaphoreScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Semaphore = bouncer with MAX 3 slots (like a DB connection pool)
      </text>

      {/* Left: waiting queue */}
      <rect x="36" y="42" width="204" height="186" rx="14" className={styles.roomWarn} />
      <text x="138" y="66" textAnchor="middle" className={styles.labelWarn}>
        Waiting line (full!)
      </text>

      <g className={styles.queueBob}>
        <WorkerChip cx={94} cy={128} label="T4" tone="warn" />
        <text x="94" y="162" textAnchor="middle" className={styles.labelSmall}>
          wait
        </text>
      </g>

      <g className={styles.queueBobDelay}>
        <WorkerChip cx={180} cy={128} label="T5" tone="warn" />
        <text x="180" y="162" textAnchor="middle" className={styles.labelSmall}>
          wait
        </text>
      </g>

      <rect x="58" y="182" width="160" height="28" rx="14" className={styles.pillBgWarn} />
      <text x="138" y="200" textAnchor="middle" className={styles.labelWarn}>
        0 permits left
      </text>

      {/* Bouncer gate */}
      <line x1="274" y1="44" x2="274" y2="226" className={styles.wireWarn} />
      <rect x="242" y="114" width="64" height="36" rx="10" className={styles.pillBgPrimary} />
      <text x="274" y="130" textAnchor="middle" className={styles.labelPrimary}>
        MAX 3
      </text>
      <text x="274" y="143" textAnchor="middle" className={styles.labelMono}>
        slots
      </text>

      {/* Right: 3 active DB slots */}
      <rect x="314" y="42" width="370" height="186" rx="14" className={styles.roomOk} />
      <text x="499" y="66" textAnchor="middle" className={styles.labelOk}>
        Inside DB Pool (3 / 3 active)
      </text>

      <g className={styles.cardPop1}>
        <rect x="336" y="88" width="98" height="104" rx="12" className={styles.roomMuted} />
        <WorkerChip cx={385} cy={126} label="T1" tone="ok" pulse />
        <text x="385" y="166" textAnchor="middle" className={styles.labelMono}>
          Slot 1
        </text>
        <text x="385" y="180" textAnchor="middle" className={styles.labelOk}>
          running
        </text>
      </g>

      <g className={styles.cardPop2}>
        <rect x="450" y="88" width="98" height="104" rx="12" className={styles.roomMuted} />
        <WorkerChip cx={499} cy={126} label="T2" tone="ok" pulse />
        <text x="499" y="166" textAnchor="middle" className={styles.labelMono}>
          Slot 2
        </text>
        <text x="499" y="180" textAnchor="middle" className={styles.labelOk}>
          running
        </text>
      </g>

      <g className={styles.cardPop3}>
        <rect x="564" y="88" width="98" height="104" rx="12" className={styles.roomMuted} />
        <WorkerChip cx={613} cy={126} label="T3" tone="ok" pulse />
        <text x="613" y="166" textAnchor="middle" className={styles.labelMono}>
          Slot 3
        </text>
        <text x="613" y="180" textAnchor="middle" className={styles.labelOk}>
          running
        </text>
      </g>

      <text x="499" y="214" textAnchor="middle" className={styles.labelSmall}>
        When 1 finishes &amp; releases, T4 enters Slot immediately
      </text>
    </g>
  );
}

function DeadlockFreezeScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelSmall}>
        Circular wait: each thread holds one lock and waits forever for the other
      </text>

      <rect x="40" y="38" width="640" height="196" rx="18" className={styles.roomBad} />

      <g className={styles.deadlockShake}>
        {/* T1 card */}
        <rect x="66" y="72" width="184" height="114" rx="14" className={styles.roomMuted} />
        <WorkerChip cx={158} cy={108} label="T1" tone="bad" />
        <rect x="92" y="140" width="132" height="30" rx="8" className={styles.pillBgWarn} />
        <text x="158" y="159" textAnchor="middle" className={styles.labelWarn}>
          holds Lock A
        </text>

        {/* T2 card */}
        <rect x="470" y="72" width="184" height="114" rx="14" className={styles.roomMuted} />
        <WorkerChip cx={562} cy={108} label="T2" tone="bad" />
        <rect x="496" y="140" width="132" height="30" rx="8" className={styles.pillBgWarn} />
        <text x="562" y="159" textAnchor="middle" className={styles.labelWarn}>
          holds Lock B
        </text>
      </g>

      {/* Circular wait arrows */}
      <path d="M 250 100 C 316 66, 404 66, 470 100" className={styles.wireBadDashed} />
      <polygon points="470,100 460,94 463,104" fill="var(--bad)" />
      <text x="360" y="64" textAnchor="middle" className={styles.labelBad}>
        T1 wants Lock B
      </text>

      <path d="M 470 162 C 404 196, 316 196, 250 162" className={styles.wireBadDashed} />
      <polygon points="250,162 260,168 257,158" fill="var(--bad)" />
      <text x="360" y="192" textAnchor="middle" className={styles.labelBad}>
        T2 wants Lock A
      </text>

      {/* Center frozen badge */}
      <rect x="282" y="116" width="156" height="32" rx="16" className={styles.pillBgBad} />
      <text x="360" y="136" textAnchor="middle" className={styles.labelBad}>
        DEADLOCK · frozen!
      </text>

      <text x="360" y="218" textAnchor="middle" className={styles.labelMono}>
        Neither can move until a timeout or deadlock detector aborts one
      </text>
    </g>
  );
}

function LockOrderFixScene() {
  return (
    <g className={styles.sceneEnter}>
      <text x="360" y="22" textAnchor="middle" className={styles.labelStrong}>
        Fix: EVERY thread grabs locks in the SAME order (A then B)
      </text>

      {/* Rule banner */}
      <rect x="190" y="34" width="340" height="26" rx="13" className={styles.pillBgOk} />
      <text x="360" y="51" textAnchor="middle" className={styles.labelOk}>
        Golden rule: always lock lower ID first (A → B)
      </text>

      {/* Top lane: T1 */}
      <g className={styles.cardPop1}>
        <rect x="46" y="76" width="628" height="62" rx="12" className={styles.roomOk} />
        <WorkerChip cx={94} cy={107} label="T1" tone="ok" pulse />
        <rect x="142" y="92" width="132" height="30" rx="8" className={styles.pillBgPrimary} />
        <text x="208" y="111" textAnchor="middle" className={styles.labelPrimary}>
          1. Lock A (acct1)
        </text>
        <path d="M 274 107 L 316 107" className={styles.wireOkDashed} />
        <rect x="316" y="92" width="132" height="30" rx="8" className={styles.pillBgPrimary} />
        <text x="382" y="111" textAnchor="middle" className={styles.labelPrimary}>
          2. Lock B (acct2)
        </text>
        <path d="M 448 107 L 490 107" className={styles.wireOkDashed} />
        <rect x="490" y="92" width="160" height="30" rx="8" className={styles.pillBgOk} />
        <text x="570" y="111" textAnchor="middle" className={styles.labelOk}>
          Transfer done ✓
        </text>
      </g>

      {/* Bottom lane: T2 */}
      <g className={styles.cardPop2}>
        <rect x="46" y="154" width="628" height="62" rx="12" className={styles.room} />
        <WorkerChip cx={94} cy={185} label="T2" tone="primary" pulse />
        <rect x="142" y="170" width="132" height="30" rx="8" className={styles.stackCard} />
        <text x="208" y="189" textAnchor="middle" className={styles.labelMono}>
          wait for A...
        </text>
        <path d="M 274 185 L 316 185" className={styles.wireDashed} />
        <rect x="316" y="170" width="132" height="30" rx="8" className={styles.pillBgPrimary} />
        <text x="382" y="189" textAnchor="middle" className={styles.labelPrimary}>
          1. Lock A → B
        </text>
        <path d="M 448 185 L 490 185" className={styles.wireOkDashed} />
        <rect x="490" y="170" width="160" height="30" rx="8" className={styles.pillBgOk} />
        <text x="570" y="189" textAnchor="middle" className={styles.labelOk}>
          Ticket booked ✓
        </text>
      </g>

      <text x="360" y="238" textAnchor="middle" className={styles.labelMono}>
        Real apps: bank transfers, seat booking, row locks in Postgres (ORDER BY id)
      </text>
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
  }
}
