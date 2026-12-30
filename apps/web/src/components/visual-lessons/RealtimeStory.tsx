import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type RealtimeStorySceneId = Extract<StorySceneId, `live-${string}`>;

const TWO_SIDES = [
  { x: 180, title: "Browser" },
  { x: 540, title: "Server", tone: "ok" as const },
];

function ProblemScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The server has news, but it cannot call you" />
      <Box
        x={40}
        y={80}
        w={200}
        h={100}
        tone="room"
        title="Browser"
        lines={["shows the old list"]}
      />
      <Box
        x={480}
        y={80}
        w={200}
        h={100}
        tone="ok"
        title="Server"
        lines={["new message for you!"]}
      />
      <Arrow from={[476, 130]} to={[400, 130]} tone="bad" />
      <Label x={360} y={135} look="bad" text="✕" />
      <Label x={360} y={104} look="bad" text="not possible" />
      <Label
        x={360}
        y={222}
        look="note"
        text="Only the browser can start. So it must ask again, or keep a line open"
      />
    </g>
  );
}

function LongPollingScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Long polling: the server waits before it answers" />
      <Lanes lanes={TWO_SIDES} />
      <Message order={1} from={180} to={540} y={100} text="anything new?" />
      <Step order={2}>
        <Box
          x={552}
          y={90}
          w={148}
          h={56}
          tone="warn"
          title="waits 20 s"
          lines={["until there is news"]}
        />
      </Step>
      <Message order={3} from={540} to={180} y={158} text="yes: a new message. End" tone="ok" />
      <Message order={4} from={180} to={540} y={192} text="anything new?" />
      <Step order={5}>
        <Label x={360} y={232} look="note" text="A whole new request for every piece of news" />
      </Step>
    </g>
  );
}

function SseScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Server-Sent Events: one reply that does not end" />
      <Lanes lanes={TWO_SIDES} />
      <Message order={1} from={180} to={540} y={100} text="GET /stream" />
      <Message order={2} from={540} to={180} y={130} text="data: The" tone="ok" />
      <Message order={3} from={540} to={180} y={158} text="data: answer" tone="ok" />
      <Message order={4} from={540} to={180} y={186} text="data: is" tone="ok" />
      <Message order={5} from={540} to={180} y={214} text="data: 42" tone="ok" />
      <Step order={6}>
        <Label x={360} y={244} look="note" text="One direction only: server to browser" />
      </Step>
    </g>
  );
}

function WebSocketScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="WebSocket: both sides may talk at any time" />
      <Lanes lanes={TWO_SIDES} />
      <Message order={1} from={180} to={540} y={100} text="may we switch to WebSocket?" />
      <Message order={2} from={540} to={180} y={128} text="101: yes" tone="ok" />
      <Message order={3} from={180} to={540} y={160} text="typing…" />
      <Message order={4} from={540} to={180} y={188} text="Ravi: hello" tone="ok" />
      <Message order={5} from={180} to={540} y={216} text="hi Ravi" />
      <Step order={6}>
        <Label x={360} y={244} look="note" text="After the switch, it is no longer HTTP" />
      </Step>
    </g>
  );
}

function TwoServersScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Asha and Ravi are connected to different servers" />
      <Box x={20} y={56} w={120} h={60} tone="room" title="Asha" lines={['"hello"']} />
      <Box x={20} y={160} w={120} h={60} tone="room" title="Ravi" />
      <Box x={246} y={56} w={150} h={60} tone="ok" title="Server 1" lines={["knows only Asha"]} />
      <Box x={246} y={160} w={150} h={60} tone="ok" title="Server 2" lines={["knows only Ravi"]} />
      <Box
        x={540}
        y={92}
        w={160}
        h={92}
        tone="heap"
        title="Redis"
        lines={["passes every message", "to all servers"]}
      />
      <Step order={1}>
        <Arrow from={[144, 86]} to={[242, 86]} />
      </Step>
      <Step order={2}>
        <Arrow from={[400, 86]} to={[536, 120]} />
      </Step>
      <Step order={3}>
        <Arrow from={[536, 156]} to={[400, 190]} tone="ok" />
      </Step>
      <Step order={4}>
        <Arrow from={[242, 190]} to={[144, 190]} tone="ok" />
        <Label x={194} y={180} look="ok" text='"hello"' />
      </Step>
    </g>
  );
}

export function RealtimeSceneArt({ sceneId }: { sceneId: RealtimeStorySceneId }) {
  switch (sceneId) {
    case "live-problem":
      return <ProblemScene />;
    case "live-long-polling":
      return <LongPollingScene />;
    case "live-sse":
      return <SseScene />;
    case "live-websocket":
      return <WebSocketScene />;
    case "live-two-servers":
      return <TwoServersScene />;
  }
}
