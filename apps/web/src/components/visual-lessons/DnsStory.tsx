import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type DnsStorySceneId = Extract<StorySceneId, `dns-${string}`>;

function NameToAddressScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="You know the name. The network needs a number" />
      <Box
        x={20}
        y={86}
        w={170}
        h={90}
        tone="room"
        title="Your browser"
        lines={["example.com ?"]}
      />
      <Box x={290} y={42} w={170} h={74} tone="heap" title="DNS" lines={["the address book"]} />
      <Box x={530} y={138} w={170} h={90} tone="ok" title="The server" lines={["104.20.23.154"]} />
      <Step order={1}>
        <Arrow from={[194, 108]} to={[286, 74]} />
        <Label x={222} y={78} look="note" text="1 · name" />
      </Step>
      <Step order={2}>
        <Arrow from={[286, 98]} to={[194, 132]} tone="ok" />
        <Label x={266} y={134} look="ok" text="2 · number" />
      </Step>
      <Step order={3}>
        <Arrow from={[194, 160]} to={[526, 186]} tone="ok" />
        <Label x={360} y={196} look="ok" text="3 · now it can connect" />
      </Step>
    </g>
  );
}

function NearbyCopiesScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Look near first. Go far only if you must" />
      <Step order={1}>
        <Box
          x={20}
          y={70}
          w={150}
          h={96}
          tone="room"
          title="1 · Browser"
          lines={["has a copy?", "0 ms"]}
        />
      </Step>
      <Step order={2}>
        <Arrow from={[174, 118]} to={[202, 118]} />
        <Box
          x={206}
          y={70}
          w={150}
          h={96}
          tone="room"
          title="2 · Your OS"
          lines={["has a copy?", "about 1 ms"]}
        />
      </Step>
      <Step order={3}>
        <Arrow from={[360, 118]} to={[388, 118]} />
        <Box
          x={392}
          y={70}
          w={150}
          h={96}
          tone="heap"
          title="3 · Resolver"
          lines={["has a copy?", "5 to 30 ms"]}
        />
      </Step>
      <Step order={4}>
        <Arrow from={[546, 118]} to={[574, 118]} />
        <Box
          x={578}
          y={70}
          w={122}
          h={96}
          tone="warn"
          title="4 · The walk"
          lines={["asks 3 more", "slowest"]}
        />
      </Step>
      <Label
        x={360}
        y={204}
        look="note"
        text="The first one that has a copy answers, and the search stops"
      />
      <Label x={360} y={226} text="Times are typical, not exact" />
    </g>
  );
}

const WALK = [
  { x: 90, title: "Resolver", tone: "heap" as const },
  { x: 270, title: "Root" },
  { x: 450, title: ".com" },
  { x: 630, title: "example.com's", tone: "ok" as const },
];

function WalkScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Each one only knows who to ask next" />
      <Lanes lanes={WALK} />
      <Message order={1} from={90} to={270} y={98} text="example.com?" />
      <Message order={2} from={270} to={90} y={124} text="ask .com" tone="ok" />
      <Message order={3} from={90} to={450} y={152} text="example.com?" />
      <Message order={4} from={450} to={90} y={178} text="ask example.com's own server" tone="ok" />
      <Message order={5} from={90} to={630} y={206} text="example.com?" />
      <Message order={6} from={630} to={90} y={234} text="104.20.23.154, keep it 300 s" tone="ok" />
    </g>
  );
}

function TtlScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="TTL: how long a copy may be used" />
      <Label x={24} y={74} look="strong" align="start" text="TTL 300 seconds" />
      <Box x={24} y={86} w={420} h={44} tone="ok" title="use the copy, do not ask" />
      <Box x={450} y={86} w={90} h={44} tone="warn" title="ask again" />
      <Box x={546} y={86} w={150} h={44} tone="ok" title="new copy" />
      <Label x={24} y={148} align="start" text="0 s" />
      <Label x={446} y={148} text="300 s" />
      <Label
        x={24}
        y={190}
        look="note"
        align="start"
        text="Long TTL: fast and few questions, but a change arrives late"
      />
      <Label
        x={24}
        y={216}
        look="note"
        align="start"
        text="Short TTL: a change arrives soon, but there are more questions"
      />
    </g>
  );
}

function MoveServerScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="You moved the site to a new server" />
      <Box x={24} y={60} w={180} h={62} tone="warn" title="User with an old copy" />
      <Box x={24} y={150} w={180} h={62} tone="ok" title="User who asks now" />
      <Box
        x={500}
        y={60}
        w={196}
        h={62}
        tone="plain"
        title="Old server"
        lines={["keep it running"]}
      />
      <Box
        x={500}
        y={150}
        w={196}
        h={62}
        tone="ok"
        title="New server"
        lines={["the DNS record points here"]}
      />
      <Arrow from={[208, 91]} to={[496, 91]} />
      <Label x={352} y={81} look="note" text="until the copy is too old" />
      <Arrow from={[208, 181]} to={[496, 181]} tone="ok" />
      <Label x={352} y={171} look="ok" text="at once" />
      <Label
        x={360}
        y={242}
        look="note"
        text="A day before: lower the TTL. After: wait before you stop the old server"
      />
    </g>
  );
}

export function DnsSceneArt({ sceneId }: { sceneId: DnsStorySceneId }) {
  switch (sceneId) {
    case "dns-name-to-address":
      return <NameToAddressScene />;
    case "dns-nearby-copies":
      return <NearbyCopiesScene />;
    case "dns-walk":
      return <WalkScene />;
    case "dns-ttl":
      return <TtlScene />;
    case "dns-move-server":
      return <MoveServerScene />;
  }
}
