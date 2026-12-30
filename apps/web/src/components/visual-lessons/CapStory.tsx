import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, type BoxTone, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type CapStorySceneId = Extract<StorySceneId, `cap-${string}`>;

const KOCHI_X = 40;
const DELHI_X = 460;

/** One of the two servers, with the value that it holds right now. */
function City({
  x,
  title,
  value,
  tone = "card",
}: {
  x: number;
  title: string;
  value: string;
  tone?: BoxTone;
}) {
  return (
    <g>
      <Box x={x} y={42} w={220} h={92} tone="room" title={title} top />
      <CityValue x={x} value={value} tone={tone} />
    </g>
  );
}

function CityValue({ x, value, tone }: { x: number; value: string; tone: BoxTone }) {
  return <Box x={x + 20} y={78} w={180} h={42} tone={tone} title={value} />;
}

/** The line between two servers, broken in the middle. */
function CutLine({ from, to, y }: { from: number; to: number; y: number }) {
  const middle = (from + to) / 2;
  return (
    <g>
      <line x1={from} y1={y} x2={to} y2={y} className={styles.wireBad} />
      <Box x={middle - 56} y={y - 17} w={112} h={34} tone="bad" title="✕ line is cut" />
    </g>
  );
}

function SplitScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="One seat is left, and both books say so" />
      <City x={KOCHI_X} title="Kochi: main book" value="seats: 1" />
      <City x={DELHI_X} title="Delhi: copy" value="seats: 1" />
      <line x1={264} y1={88} x2={456} y2={88} className={styles.wireOk} />
      <Step order={2}>
        <CutLine from={264} to={456} y={88} />
      </Step>
      <Step order={3}>
        <Box x={515} y={194} w={110} h={44} title="Ravi" />
        <Arrow from={[570, 190]} to={[570, 138]} />
        <Label x={582} y={169} look="note" align="start" text="last seat?" />
      </Step>
    </g>
  );
}

function RefuseScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Delhi cannot ask Kochi, so it does not sell" />
      <City x={KOCHI_X} title="Kochi: main book" value="seats: 1" />
      <City x={DELHI_X} title="Delhi: copy" value="seats: 1" />
      <CutLine from={264} to={456} y={88} />
      <Box x={95} y={194} w={110} h={44} title="Asha" />
      <Box x={515} y={194} w={110} h={44} title="Ravi" />
      <Step order={1}>
        <Arrow from={[545, 190]} to={[545, 138]} />
        <Label x={535} y={169} look="note" align="end" text="last seat?" />
      </Step>
      <Step order={2}>
        <Arrow from={[595, 138]} to={[595, 190]} />
        <Label x={606} y={160} look="warn" align="start" text="please try" />
        <Label x={606} y={176} look="warn" align="start" text="again later" />
      </Step>
      <Step order={3}>
        <Arrow from={[125, 190]} to={[125, 138]} />
        <Label x={115} y={169} look="note" align="end" text="last seat?" />
      </Step>
      <Step order={4}>
        <CityValue x={KOCHI_X} value="seats: 1 → 0" tone="ok" />
        <Arrow from={[175, 138]} to={[175, 190]} tone="ok" />
        <Label x={186} y={169} look="ok" align="start" text="sold" />
      </Step>
      <Step order={5}>
        <Box x={290} y={194} w={140} h={44} tone="ok" title="✓ sold once" />
      </Step>
    </g>
  );
}

function AnswerScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Likes: both sides go on counting" />
      <Label x={20} y={82} look="strong" align="start" text="During the cut" />
      <Box x={150} y={44} w={170} h={74} tone="warn" title="Kochi" lines={["100 + 3 likes"]} />
      <Box x={530} y={44} w={170} h={74} tone="warn" title="Delhi" lines={["100 + 2 likes"]} />
      <CutLine from={324} to={526} y={76} />
      <Label x={425} y={114} look="warn" text="numbers differ" />
      <Step order={3}>
        <Label x={20} y={194} look="strong" align="start" text="Line is back" />
        <Arrow from={[324, 180]} to={[526, 180]} tone="ok" />
        <Label x={425} y={171} look="ok" text="my 3 likes" />
        <Arrow from={[526, 204]} to={[324, 204]} tone="ok" />
        <Label x={425} y={223} look="ok" text="my 2 likes" />
        <Box x={150} y={156} w={170} h={74} title="Kochi" />
        <Box x={530} y={156} w={170} h={74} title="Delhi" />
      </Step>
      <Step order={4}>
        <Box x={150} y={156} w={170} h={74} tone="ok" title="Kochi" lines={["✓ 105 likes"]} />
        <Box x={530} y={156} w={170} h={74} tone="ok" title="Delhi" lines={["✓ 105 likes"]} />
      </Step>
    </g>
  );
}

function NormalDayScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The line works, but Delhi is far away" />

      <Label x={20} y={50} look="strong" align="start" text="Wait for the copy" />
      <Box x={20} y={60} w={110} h={72} title="App" />
      <Box x={290} y={60} w={120} h={72} tone="room" title="Kochi" lines={["has the write"]} />
      <Box x={580} y={60} w={120} h={72} title="Delhi" />
      <Step order={1}>
        <Arrow from={[134, 78]} to={[286, 78]} />
        <Label x={210} y={70} look="note" text="1 · write" />
      </Step>
      <Step order={2}>
        <Arrow from={[414, 78]} to={[576, 78]} />
        <Label x={495} y={70} look="note" text="2 · pass it on" />
        <Box x={580} y={60} w={120} h={72} tone="ok" title="Delhi" lines={["✓ up to date"]} />
      </Step>
      <Step order={3}>
        <Arrow from={[576, 112]} to={[414, 112]} />
        <Label x={495} y={99} look="warn" text="there and back: 80 ms" />
        <Label x={495} y={130} look="note" text="3 · I have it" />
      </Step>
      <Step order={4}>
        <Arrow from={[286, 112]} to={[134, 112]} />
        <Label x={210} y={130} look="warn" text="4 · done, over 80 ms" />
      </Step>

      <Label x={20} y={164} look="strong" align="start" text="Do not wait" />
      <Box x={20} y={174} w={110} h={72} title="App" />
      <Box x={290} y={174} w={120} h={72} tone="room" title="Kochi" lines={["has the write"]} />
      <Box x={580} y={174} w={120} h={72} tone="warn" title="Delhi" lines={["behind"]} />
      <Step order={4}>
        <Arrow from={[134, 192]} to={[286, 192]} />
        <Label x={210} y={184} look="note" text="1 · write" />
      </Step>
      <Step order={5}>
        <Arrow from={[286, 226]} to={[134, 226]} tone="ok" />
        <Label x={210} y={244} look="ok" text="2 · done, a few ms" />
      </Step>
      <Step order={6}>
        <Arrow from={[414, 210]} to={[500, 210]} />
        <Label x={495} y={202} look="note" text="3 · pass it on" />
        <Label x={495} y={230} look="warn" text="still on its way" />
      </Step>
    </g>
  );
}

function ReadYourWritesScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Asha has just changed her name" />
      <City x={KOCHI_X} title="Kochi: main book" value="name: Asha Menon" tone="ok" />
      <City x={DELHI_X} title="Delhi: copy" value="old name: Asha" tone="warn" />
      <Arrow from={[264, 88]} to={[456, 88]} />
      <Label x={360} y={79} look="warn" text="copy is 1 s behind" />
      <Step order={2}>
        <Box x={95} y={194} w={110} h={44} title="Asha" />
        <Arrow from={[125, 190]} to={[125, 138]} />
        <Label x={115} y={169} look="note" align="end" text="reads" />
        <Label x={216} y={221} look="note" align="start" text="for a few seconds" />
      </Step>
      <Step order={3}>
        <Arrow from={[175, 138]} to={[175, 190]} tone="ok" />
        <Label x={186} y={169} look="ok" align="start" text="✓ Asha Menon" />
      </Step>
      <Step order={4}>
        <Box x={505} y={194} w={130} h={44} title="Everyone else" />
        <Arrow from={[545, 190]} to={[545, 138]} />
        <Label x={535} y={169} look="note" align="end" text="reads" />
      </Step>
      <Step order={5}>
        <Arrow from={[595, 138]} to={[595, 190]} />
        <Label x={606} y={169} look="warn" align="start" text="Asha (old)" />
      </Step>
    </g>
  );
}

export function CapSceneArt({ sceneId }: { sceneId: CapStorySceneId }) {
  switch (sceneId) {
    case "cap-split":
      return <SplitScene />;
    case "cap-refuse":
      return <RefuseScene />;
    case "cap-answer":
      return <AnswerScene />;
    case "cap-normal-day":
      return <NormalDayScene />;
    case "cap-read-your-writes":
      return <ReadYourWritesScene />;
  }
}
