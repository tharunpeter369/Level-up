import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type RaftStorySceneId = Extract<StorySceneId, `raft-${string}`>;

function ClocksScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The store keeps the change with the later time" />
      <Step order={1}>
        <Box
          x={14}
          y={46}
          w={250}
          h={84}
          tone="room"
          title="1st: server A saves"
          lines={["Asha Menon", "its clock: 10:00:00.500"]}
        />
        <Arrow from={[268, 88]} to={[426, 88]} />
        <Label x={347} y={79} look="note" text="time .500" />
      </Step>
      <Step order={2}>
        <Box
          x={14}
          y={150}
          w={250}
          h={96}
          tone="warn"
          title="2nd: server B saves, 50 ms later"
          lines={["Asha M. Nair", "its clock: 10:00:00.350", "200 ms behind"]}
        />
        <Arrow from={[268, 198]} to={[426, 198]} />
        <Label x={347} y={189} look="note" text="time .350" />
      </Step>
      <Box x={430} y={46} w={276} h={200} tone="heap" title="Store" top />
      <Step order={3}>
        <Box
          x={446}
          y={82}
          w={244}
          h={62}
          tone="card"
          title="Asha Menon"
          lines={["kept: .500 is later"]}
        />
      </Step>
      <Step order={4}>
        <Box
          x={446}
          y={160}
          w={244}
          h={68}
          tone="bad"
          title="✕ Asha M. Nair"
          lines={["the newer change is lost"]}
        />
      </Step>
    </g>
  );
}

const LEADER = { x: 290, y: 40, w: 140, h: 58 };
const FOLLOWER_Y = 174;
const FOLLOWER_X = { A: 20, B: 200, D: 400, E: 580 } as const;

/** Five places, one for each server. The filled ones have voted, or have stored the entry. */
function Tally({
  x,
  y,
  names,
  firstStep,
  doneStep,
}: {
  x: number;
  y: number;
  names: readonly string[];
  firstStep: readonly number[];
  /** The step in which the filled places become a majority. */
  doneStep?: number;
}) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((place) => {
        const name = names[place];
        return (
          <g key={place}>
            <Box x={x + place * 34} y={y} w={30} h={30} tone="track" />
            {name ? (
              <Step order={firstStep[place] ?? 1}>
                <Box x={x + place * 34} y={y} w={30} h={30} tone="room" title={name} />
              </Step>
            ) : null}
          </g>
        );
      })}
      {doneStep ? (
        <Step order={doneStep}>
          {names.map((name, place) => (
            <Box key={name} x={x + place * 34} y={y} w={30} h={30} tone="ok" title={name} />
          ))}
        </Step>
      ) : null}
    </g>
  );
}

function ElectionScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Three of five votes make a leader" />
      <Box
        x={FOLLOWER_X.A}
        y={FOLLOWER_Y}
        w={120}
        h={64}
        tone="bad"
        title="A"
        lines={["old leader: silent"]}
      />
      <Box x={FOLLOWER_X.B} y={FOLLOWER_Y} w={120} h={64} title="B" />
      <Box x={FOLLOWER_X.D} y={FOLLOWER_Y} w={120} h={64} title="D" />
      <Box x={FOLLOWER_X.E} y={FOLLOWER_Y} w={120} h={64} title="E" lines={["may answer later"]} />
      <Box {...LEADER} tone="room" title="C" lines={["wakes up first"]} />
      <Step order={1}>
        <Label x={276} y={62} look="note" align="end" text="starts term 2:" />
        <Label x={276} y={79} look="note" align="end" text="vote for me?" />
      </Step>
      <Step order={2}>
        <Arrow from={[320, 102]} to={[240, 170]} />
        <Arrow from={[380, 102]} to={[440, 170]} />
        <Arrow from={[418, 102]} to={[620, 170]} />
      </Step>
      <Step order={3}>
        <Arrow from={[272, 170]} to={[346, 102]} tone="ok" />
        <Label x={322} y={158} look="ok" text="yes" />
      </Step>
      <Step order={4}>
        <Arrow from={[470, 170]} to={[402, 102]} tone="ok" />
        <Label x={480} y={158} look="ok" text="yes" />
      </Step>
      <Label x={595} y={56} look="note" text="votes for C" />
      <Tally x={512} y={64} names={["C", "B", "D"]} firstStep={[1, 3, 4]} doneStep={5} />
      <Step order={5}>
        <Label x={595} y={114} look="ok" text="✓ 3 of 5" />
        <Box {...LEADER} tone="ok" title="C" lines={["leader, term 2"]} />
      </Step>
    </g>
  );
}

function MajorityScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text='"Saved" comes after three of five have it' />
      <Box x={20} y={40} w={110} h={58} title="Client" />
      <Box {...LEADER} tone="room" title="C: leader" lines={["x = 3 on disk"]} />
      <Box x={FOLLOWER_X.A} y={FOLLOWER_Y} w={120} h={64} title="A" lines={["still away"]} />
      <Box x={FOLLOWER_X.B} y={FOLLOWER_Y} w={120} h={64} title="B" />
      <Box x={FOLLOWER_X.D} y={FOLLOWER_Y} w={120} h={64} title="D" />
      <Box x={FOLLOWER_X.E} y={FOLLOWER_Y} w={120} h={64} title="E" lines={["gets it later"]} />
      <Step order={1}>
        <Arrow from={[134, 58]} to={[286, 58]} />
        <Label x={210} y={50} look="note" text="1 · x = 3" />
      </Step>
      <Step order={2}>
        <Arrow from={[330, 102]} to={[264, 170]} />
        <Arrow from={[390, 102]} to={[456, 170]} />
        <Arrow from={[418, 102]} to={[620, 170]} />
        <Label x={360} y={142} look="note" text="2 · x = 3" />
      </Step>
      <Step order={3}>
        <Box
          x={FOLLOWER_X.B}
          y={FOLLOWER_Y}
          w={120}
          h={64}
          tone="room"
          title="B"
          lines={["x = 3 on disk"]}
        />
      </Step>
      <Step order={4}>
        <Box
          x={FOLLOWER_X.D}
          y={FOLLOWER_Y}
          w={120}
          h={64}
          tone="room"
          title="D"
          lines={["x = 3 on disk"]}
        />
      </Step>
      <Label x={595} y={56} look="note" text="have it on disk" />
      <Tally x={512} y={64} names={["C", "B", "D"]} firstStep={[2, 3, 4]} doneStep={5} />
      <Step order={5}>
        <Label x={595} y={114} look="ok" text="✓ 3 of 5: committed" />
      </Step>
      <Step order={6}>
        <Arrow from={[286, 82]} to={[134, 82]} tone="ok" />
        <Label x={210} y={101} look="ok" text='3 · "saved"' />
      </Step>
    </g>
  );
}

function SplitScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Two leaders, but only one can commit" />
      <Box x={312} y={40} w={56} h={206} tone="bad" title="✕ cut" />

      <Box
        x={390}
        y={62}
        w={130}
        h={74}
        tone="room"
        title="C"
        lines={["new leader, term 2", "x = 5"]}
      />
      <Box x={616} y={46} w={90} h={50} title="D" />
      <Box x={616} y={108} w={90} h={50} title="E" />
      <Step order={1}>
        <Arrow from={[524, 90]} to={[612, 71]} />
        <Arrow from={[524, 110]} to={[612, 133]} />
        <Label x={562} y={70} look="note" text="x = 5" />
      </Step>
      <Step order={2}>
        <Box x={616} y={46} w={90} h={50} tone="room" title="D" lines={["x = 5"]} />
        <Box x={616} y={108} w={90} h={50} tone="room" title="E" lines={["x = 5"]} />
      </Step>
      <Tally x={465} y={178} names={["C", "D", "E"]} firstStep={[1, 2, 2]} doneStep={3} />
      <Step order={3}>
        <Label x={548} y={232} look="ok" text="✓ 3 of 5: committed" />
      </Step>

      <Box x={14} y={62} w={130} h={74} title="A" lines={["old leader, term 1", "x = 4"]} />
      <Box x={208} y={74} w={84} h={50} title="B" />
      <Step order={4}>
        <Arrow from={[148, 99]} to={[204, 99]} />
        <Label x={175} y={90} look="note" text="x = 4" />
      </Step>
      <Step order={5}>
        <Box x={208} y={74} w={84} h={50} title="B" lines={["x = 4"]} />
      </Step>
      <Tally x={70} y={178} names={["A", "B"]} firstStep={[4, 5]} />
      <Step order={6}>
        <Label x={153} y={232} look="bad" text="✕ 2 of 5: not committed" />
      </Step>
    </g>
  );
}

const STORE_LANES = [
  { x: 120, title: "New leader", tone: "ok" as const },
  { x: 360, title: "Store", tone: "heap" as const },
  { x: 600, title: "Old leader", tone: "warn" as const },
];

function FencingScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The store remembers the highest number" />
      <Lanes lanes={STORE_LANES} />
      <Message order={1} from={120} to={360} y={102} text="write, number 34" tone="ok" />
      <Step order={1}>
        <Label x={372} y={106} look="ok" align="start" text="✓ saved" />
      </Step>
      <Step order={2}>
        <Box x={265} y={114} w={190} h={30} tone="card" title="highest number: 34" />
        <Box x={530} y={86} w={140} h={42} tone="warn" lines={["was asleep,", "wakes up"]} />
      </Step>
      <Message order={3} from={600} to={360} y={166} text="write, number 33" tone="bad" />
      <Message order={4} from={360} to={600} y={196} text="✕ refused, 33 is too old" tone="bad" />
      <Message order={5} from={120} to={360} y={230} text="write again, number 34" tone="ok" />
      <Step order={5}>
        <Label x={372} y={234} look="ok" align="start" text="✓ saved" />
      </Step>
    </g>
  );
}

export function RaftSceneArt({ sceneId }: { sceneId: RaftStorySceneId }) {
  switch (sceneId) {
    case "raft-clocks":
      return <ClocksScene />;
    case "raft-election":
      return <ElectionScene />;
    case "raft-majority":
      return <MajorityScene />;
    case "raft-split":
      return <SplitScene />;
    case "raft-fencing":
      return <FencingScene />;
  }
}
