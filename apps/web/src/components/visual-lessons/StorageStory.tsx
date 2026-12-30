import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, type BoxTone, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type StorageStorySceneId = Extract<StorySceneId, `storage-${string}`>;

/** Numbers side by side, like the entries in a block or a file. */
function Entries({
  x,
  y,
  values,
  w = 40,
  tone = "card",
  strong,
}: {
  x: number;
  y: number;
  values: readonly number[];
  w?: number;
  tone?: BoxTone;
  /** This entry is drawn in green. */
  strong?: number;
}) {
  return (
    <g>
      {values.map((value, index) => (
        <Box
          key={value}
          x={x + index * (w + 4)}
          y={y}
          w={w}
          h={32}
          tone={value === strong ? "ok" : tone}
          title={String(value)}
        />
      ))}
    </g>
  );
}

function BTreeWriteScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The top block shows the way" />
      <line x1={256} y1={96} x2={116} y2={164} className={styles.laneLine} />
      <line x1={464} y1={96} x2={604} y2={164} className={styles.laneLine} />
      <Box x={200} y={48} w={320} h={48} />
      <Box x={208} y={56} w={98} h={32} tone="card" title="1 to 30" />
      <Box x={311} y={56} w={98} h={32} tone="card" title="31 to 60" />
      <Box x={414} y={56} w={98} h={32} tone="card" title="61 to 90" />
      <Box x={16} y={168} w={200} h={52} />
      <Entries x={52} y={178} values={[10, 20, 30]} />
      <Box x={260} y={168} w={200} h={52} />
      <Entries x={274} y={178} values={[35, 40, 50]} />
      <Box x={504} y={168} w={200} h={52} />
      <Entries x={540} y={178} values={[70, 80, 90]} />

      <Step order={1}>
        <Box x={20} y={52} w={120} h={40} tone="heap" title="new entry 42" />
        <Arrow from={[144, 72]} to={[196, 72]} />
      </Step>
      <Step order={2}>
        <Box x={310} y={55} w={100} h={34} tone="heap" title="31 to 60" />
      </Step>
      <Step order={3}>
        <Arrow from={[360, 100]} to={[360, 164]} />
        <Label x={372} y={136} look="note" align="start" text="42 goes here" />
      </Step>
      <Step order={4}>
        <Box x={260} y={168} w={200} h={52} tone="ok" />
        <Entries x={274} y={178} values={[35, 40, 42, 50]} strong={42} />
        <Label x={360} y={242} look="ok" text="✓ still sorted" />
      </Step>
      <Step order={5}>
        <Box x={580} y={52} w={120} h={40} tone="ok" title="read 42 later" />
        <Arrow from={[576, 72]} to={[524, 72]} tone="ok" />
        <Label x={640} y={112} look="ok" text="✓ same way" />
      </Step>
    </g>
  );
}

function LsmWriteScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Collect in RAM, then write a whole file" />
      <Box x={14} y={38} w={190} h={212} tone="room" title="RAM" top />
      <Box x={280} y={38} w={426} h={212} title="SSD" top />

      <Label x={109} y={80} look="note" text="arrive one by one" />
      <Label x={109} y={150} look="note" text="sorted list" />
      {[42, 12, 77].map((value, index) => (
        <Step key={value} order={index + 1}>
          <Box x={45 + index * 44} y={88} w={40} h={32} tone="card" title={String(value)} />
        </Step>
      ))}
      <Box x={37} y={157} w={144} h={46} tone="track" />
      <Step order={1}>
        <Box x={45} y={164} w={40} h={32} tone="card" title="42" />
      </Step>
      <Step order={2}>
        <Entries x={45} y={164} values={[12, 42]} />
      </Step>
      <Step order={3}>
        <Entries x={45} y={164} values={[12, 42, 77]} />
        <Label x={109} y={222} look="warn" text="full" />
      </Step>

      <Label x={296} y={80} look="note" align="start" text="file 1, older" />
      <Entries x={296} y={88} values={[5, 42, 60]} />
      <Step order={4}>
        <Arrow from={[185, 180]} to={[290, 180]} />
        <Label x={242} y={171} look="note" text="write" />
        <Label x={296} y={156} look="note" align="start" text="file 2, newer" />
        <Entries x={296} y={164} values={[12, 42, 77]} strong={42} />
        <Label x={296} y={216} align="start" text="a read may need both" />
      </Step>
      <Step order={5}>
        <Arrow from={[430, 108]} to={[492, 130]} tone="ok" />
        <Arrow from={[430, 176]} to={[492, 150]} tone="ok" />
        <Label x={596} y={114} look="ok" text="later: one merged file ✓" />
        <Entries x={498} y={124} w={36} values={[5, 12, 42, 60, 77]} strong={42} />
        <Label x={596} y={176} look="ok" text="the newer 42 wins" />
      </Step>
    </g>
  );
}

function WalCrashScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="First the note, then the answer" />
      <Box x={14} y={84} w={90} h={86} title="Asha" />
      <Box x={204} y={38} w={180} h={212} tone="room" title="RAM" top />
      <Box x={490} y={38} w={216} h={212} title="SSD" top />
      <Box x={222} y={84} w={144} h={86} tone="track" />
      <Box x={506} y={76} w={184} h={52} tone="card" title="log" />
      <Box
        x={506}
        y={180}
        w={184}
        h={52}
        tone="card"
        title="table file"
        lines={["old: no order 1"]}
      />

      <Step order={1}>
        <Arrow from={[108, 104]} to={[200, 104]} />
        <Label x={154} y={95} look="note" text="1 · order 1" />
        <Box x={222} y={84} w={144} h={86} title="Changed block" lines={["order 1"]} />
      </Step>
      <Step order={2}>
        <Arrow from={[388, 104]} to={[502, 104]} />
        <Label x={438} y={95} look="note" text="2 · note" />
        <Box x={505} y={75} w={186} h={54} tone="ok" title="log" lines={["✓ add order 1"]} />
      </Step>
      <Step order={3}>
        <Arrow from={[200, 150]} to={[108, 150]} tone="ok" />
        <Label x={154} y={141} look="ok" text="3 · saved" />
      </Step>
      <Step order={4}>
        <Box
          x={221}
          y={83}
          w={146}
          h={88}
          tone="bad"
          title="4 · ✕ power cut"
          lines={["RAM is empty"]}
        />
      </Step>
      <Step order={5}>
        <Arrow from={[598, 133]} to={[598, 176]} tone="ok" />
        <Label x={608} y={159} look="ok" align="start" text="5 · repeat" />
        <Box x={505} y={179} w={186} h={54} tone="ok" title="table file" lines={["✓ order 1"]} />
      </Step>
    </g>
  );
}

function MvccScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Two versions of one row" />
      <Box x={240} y={40} w={240} h={206} tone="room" title="Row: Lamp" top />
      <Box x={258} y={76} w={204} h={64} title="Old version" lines={["stock 10"]} />
      <Box x={14} y={164} w={90} h={64} title="Asha" />
      <Box x={616} y={76} w={90} h={64} title="Ravi" />
      <Step order={1}>
        <Arrow from={[108, 196]} to={[254, 196]} />
        <Label x={172} y={187} look="note" text="1 · set stock 9" />
        <Box
          x={258}
          y={156}
          w={204}
          h={74}
          tone="warn"
          title="New version"
          lines={["stock 9", "not committed yet"]}
        />
      </Step>
      <Step order={2}>
        <Arrow from={[612, 94]} to={[466, 94]} />
        <Label x={548} y={85} look="note" text="2 · stock?" />
      </Step>
      <Step order={3}>
        <Box x={258} y={76} w={204} h={64} tone="ok" title="Old version ✓" lines={["stock 10"]} />
        <Arrow from={[466, 124]} to={[612, 124]} tone="ok" />
        <Label x={548} y={115} look="ok" text="3 · 10, at once" />
      </Step>
      <Step order={4}>
        <Label x={598} y={198} look="warn" text="✕ hidden from Ravi" />
      </Step>
    </g>
  );
}

const PLACES = [
  { row: "Lamp: 9", old: false },
  { row: "Lamp: 10", old: true },
  { row: "Chair: 4", old: false },
  { row: "Chair: 5", old: true },
  { row: "Desk: 2", old: false },
  { row: "Desk: 3", old: true },
];
const placeX = (index: number) => 28 + index * 112;

function VacuumScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Old versions become free places" />
      <Box x={236} y={42} w={180} h={40} tone="room" title="VACUUM" />
      <Label x={18} y={112} look="note" align="start" text="table file" />
      <Box x={14} y={122} w={692} h={72} />
      {PLACES.map(({ row, old }, index) => (
        <Box
          key={row}
          x={placeX(index)}
          y={132}
          w={104}
          h={52}
          tone={old ? "warn" : "card"}
          title={row}
          lines={[old ? "old version" : "in use"]}
        />
      ))}
      {[1, 3, 5].map((index, step) => (
        <Step key={index} order={step + 1}>
          <Arrow
            from={[[262, 340, 412][step] ?? 0, 86]}
            to={[placeX(index) + (step === 0 ? 70 : 52), 128]}
            tone="ok"
          />
          <Box x={placeX(index)} y={132} w={104} h={52} tone="ok" title="✓ free" />
        </Step>
      ))}
      <Step order={4}>
        <Box x={placeX(1) - 8} y={218} w={120} h={32} tone="room" title="New row" />
        <Arrow from={[placeX(1) + 52, 214]} to={[placeX(1) + 52, 190]} />
        <Box
          x={placeX(1) - 1}
          y={131}
          w={106}
          h={54}
          tone="room"
          title="Bag: 7"
          lines={["in use"]}
        />
      </Step>
      <Step order={5}>
        <Label x={480} y={216} look="note" text="the file keeps its size" />
      </Step>
      <Step order={6}>
        <Box
          x={530}
          y={36}
          w={176}
          h={48}
          tone="warn"
          title="Open transaction"
          lines={["since yesterday"]}
        />
        <Arrow from={[526, 62]} to={[420, 62]} tone="bad" />
        <Label x={474} y={53} look="bad" text="✕ can stop it" />
      </Step>
    </g>
  );
}

export function StorageSceneArt({ sceneId }: { sceneId: StorageStorySceneId }) {
  switch (sceneId) {
    case "storage-btree-write":
      return <BTreeWriteScene />;
    case "storage-lsm-write":
      return <LsmWriteScene />;
    case "storage-wal-crash":
      return <WalCrashScene />;
    case "storage-mvcc-versions":
      return <MvccScene />;
    case "storage-vacuum":
      return <VacuumScene />;
  }
}
