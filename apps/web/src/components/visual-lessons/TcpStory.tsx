import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type TcpStorySceneId = Extract<StorySceneId, `tcp-${string}`>;

const TWO_SIDES = [
  { x: 180, title: "Your computer", w: 150 },
  { x: 540, title: "The server", w: 150, tone: "ok" as const },
];

function PacketsScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={24}
        look="strong"
        text="The network carries small packets, and promises nothing"
      />
      <Box x={20} y={62} w={130} h={130} tone="room" title="You send" lines={["1  2  3  4"]} />
      <Box
        x={262}
        y={52}
        w={196}
        h={150}
        tone="track"
        title="The internet"
        lines={["many routers", "different roads"]}
      />
      <Box
        x={570}
        y={62}
        w={130}
        h={130}
        tone="warn"
        title="What arrives"
        lines={["2  1  4", "3 is missing"]}
      />
      <Arrow from={[154, 100]} to={[258, 84]} />
      <Arrow from={[154, 128]} to={[258, 128]} />
      <Arrow from={[154, 156]} to={[258, 172]} />
      <Arrow from={[462, 84]} to={[566, 100]} />
      <Arrow from={[462, 172]} to={[566, 156]} />
      <Label x={514} y={132} look="bad" text="✕ lost" />
      <Label
        x={360}
        y={234}
        look="note"
        text="Packets can get lost, arrive late, or arrive in another order"
      />
    </g>
  );
}

function HandshakeScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="The handshake: can we both hear each other?" />
      <Lanes lanes={TWO_SIDES} />
      <Message order={1} from={180} to={540} y={106} text="SYN: can you hear me?" />
      <Message
        order={2}
        from={540}
        to={180}
        y={142}
        text="SYN-ACK: yes. Can you hear me?"
        tone="ok"
      />
      <Message order={3} from={180} to={540} y={178} text="ACK: yes" />
      <Message order={4} from={180} to={540} y={214} text="now the first real data" />
      <Step order={5}>
        <Label x={96} y={128} look="warn" text="1 round trip" />
        <Label x={96} y={146} look="warn" text="before any data" />
      </Step>
    </g>
  );
}

function ResendScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={22}
        look="strong"
        text="TCP numbers everything and sends lost pieces again"
      />
      <Lanes lanes={TWO_SIDES} />
      <Message order={1} from={180} to={540} y={100} text="piece 1" />
      <Message order={2} from={180} to={540} y={130} text="piece 2" tone="bad" lost />
      <Message order={3} from={180} to={540} y={160} text="piece 3" />
      <Message order={4} from={540} to={180} y={190} text="I still need piece 2" tone="ok" />
      <Message order={5} from={180} to={540} y={220} text="piece 2 again" />
      <Step order={3}>
        <Label x={552} y={156} look="warn" align="start" text="3 must wait for 2" />
      </Step>
      <Step order={6}>
        <Label x={552} y={226} look="ok" align="start" text="gives 1, 2, 3 to the app" />
      </Step>
    </g>
  );
}

function TcpUdpScene() {
  return (
    <g className={styles.sceneEnter}>
      <Box x={20} y={16} w={330} h={230} tone="plain" title="TCP: nothing may be missing" top />
      <Box x={44} y={58} w={282} h={40} tone="ok" title="Handshake first" />
      <Box x={44} y={106} w={282} h={40} tone="ok" title="In order, lost pieces come again" />
      <Label x={185} y={176} look="note" text="web pages, APIs, databases, files" />
      <Label x={185} y={214} look="warn" text="Price: it may have to wait" />
      <Box x={370} y={16} w={330} h={230} tone="plain" title="UDP: now is what matters" top />
      <Box x={394} y={58} w={282} h={40} tone="heap" title="No handshake, just send" />
      <Box x={394} y={106} w={282} h={40} tone="heap" title="Lost pieces stay lost" />
      <Label x={535} y={176} look="note" text="video calls, games, DNS questions" />
      <Label x={535} y={214} look="warn" text="Price: your app handles the losses" />
    </g>
  );
}

function ReuseScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={24} y={28} look="strong" align="start" text="A new connection for every request" />
      <Label x={696} y={28} look="bad" align="end" text="379 ms" />
      {[0, 1, 2, 3, 4].map((n) => (
        <g key={n}>
          <Box x={24 + n * 135} y={42} w={78} h={44} tone="warn" title="connect" />
          <Box x={102 + n * 135} y={42} w={50} h={44} tone="ok" title="ask" />
        </g>
      ))}
      <Label x={24} y={134} look="strong" align="start" text="One connection, used five times" />
      <Label x={696} y={134} look="ok" align="end" text="144 ms" />
      {[0, 1, 2, 3, 4].map((n) => (
        <Box key={n} x={24 + n * 54} y={148} w={50} h={44} tone="ok" title="ask" />
      ))}
      <Label
        x={360}
        y={232}
        look="note"
        text="Our test: 5 requests to example.com. The connection was already open in the second case"
      />
    </g>
  );
}

export function TcpSceneArt({ sceneId }: { sceneId: TcpStorySceneId }) {
  switch (sceneId) {
    case "tcp-packets":
      return <PacketsScene />;
    case "tcp-handshake":
      return <HandshakeScene />;
    case "tcp-resend":
      return <ResendScene />;
    case "tcp-vs-udp":
      return <TcpUdpScene />;
    case "tcp-reuse-connection":
      return <ReuseScene />;
  }
}
