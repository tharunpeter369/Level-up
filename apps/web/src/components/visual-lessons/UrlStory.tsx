import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type UrlStorySceneId = Extract<StorySceneId, `url-${string}`>;

function PartsScene() {
  const parts = [
    { text: "https", note: "use a locked line", w: 110 },
    { text: "shop.com", note: "which server", w: 170 },
    { text: "/products", note: "which page", w: 170 },
    { text: "?color=red", note: "extra details", w: 170 },
  ];
  const starts = [32, 154, 336, 518];
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={40} look="strong" text="The browser first cuts the address into parts" />
      {parts.map((part, index) => (
        <Step key={part.text} order={index + 1}>
          <Box x={starts[index] ?? 0} y={84} w={part.w} h={54} tone="card" title={part.text} />
          <Label x={(starts[index] ?? 0) + part.w / 2} y={166} look="note" text={part.note} />
        </Step>
      ))}
      <Label
        x={360}
        y={220}
        text="No slash or dot, just words? Then the browser sends them to a search engine"
      />
    </g>
  );
}

function FindAndConnectScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Three trips before the page is even asked for" />
      <Lanes
        lanes={[
          { x: 100, title: "Browser" },
          { x: 340, title: "DNS", tone: "heap" },
          { x: 600, title: "shop.com", tone: "ok" },
        ]}
      />
      <Message order={1} from={100} to={340} y={98} text="where is shop.com?" />
      <Message order={2} from={340} to={100} y={122} text="203.0.113.7" tone="ok" />
      <Message order={3} from={100} to={600} y={152} text="TCP: can you hear me?" />
      <Message order={4} from={600} to={100} y={176} text="yes" tone="ok" />
      <Message
        order={5}
        from={100}
        to={600}
        y={206}
        text="TLS: who are you? Let us agree on a key"
      />
      <Message
        order={6}
        from={600}
        to={100}
        y={232}
        text="my certificate, and my part of the key"
        tone="ok"
      />
    </g>
  );
}

function RequestScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Only now: GET /products" />
      <Box x={16} y={84} w={120} h={74} tone="room" title="Browser" />
      <Box x={186} y={84} w={130} h={74} tone="heap" title="CDN" lines={["has a copy?"]} />
      <Box
        x={366}
        y={84}
        w={150}
        h={74}
        tone="plain"
        title="Your app"
        lines={["checks, decides"]}
      />
      <Box
        x={566}
        y={84}
        w={138}
        h={74}
        tone="plain"
        title="Database"
        lines={["finds the products"]}
      />
      <Step order={1}>
        <Arrow from={[140, 108]} to={[182, 108]} />
      </Step>
      <Step order={2}>
        <Arrow from={[320, 108]} to={[362, 108]} />
      </Step>
      <Step order={3}>
        <Arrow from={[520, 108]} to={[562, 108]} />
      </Step>
      <Step order={4}>
        <Arrow from={[562, 140]} to={[520, 140]} tone="ok" />
        <Arrow from={[362, 140]} to={[320, 140]} tone="ok" />
        <Arrow from={[182, 140]} to={[140, 140]} tone="ok" />
        <Label x={360} y={196} look="ok" text="200 OK, and the HTML as text" />
      </Step>
      <Label
        x={360}
        y={230}
        text="If the CDN has a copy, the app and the database are not needed"
      />
    </g>
  );
}

function RenderScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The picture is made on your own computer" />
      <Step order={1}>
        <Box x={20} y={54} w={120} h={54} tone="plain" title="HTML text" />
        <Arrow from={[144, 81]} to={[186, 81]} />
        <Box x={190} y={54} w={150} h={54} tone="heap" title="DOM" lines={["what is there"]} />
      </Step>
      <Step order={2}>
        <Box x={20} y={150} w={120} h={54} tone="plain" title="CSS text" />
        <Arrow from={[144, 177]} to={[186, 177]} />
        <Box x={190} y={150} w={150} h={54} tone="heap" title="CSSOM" lines={["how it looks"]} />
      </Step>
      <Step order={3}>
        <Arrow from={[344, 84]} to={[396, 118]} />
        <Arrow from={[344, 174]} to={[396, 142]} />
        <Box x={400} y={100} w={130} h={60} tone="room" title="Layout" lines={["where, how big"]} />
      </Step>
      <Step order={4}>
        <Arrow from={[534, 130]} to={[570, 130]} tone="ok" />
        <Box x={574} y={100} w={126} h={60} tone="ok" title="Paint" lines={["pixels"]} />
      </Step>
      <Label
        x={360}
        y={238}
        look="note"
        text="No CSS yet? The browser waits. A normal script in the head also stops everything"
      />
    </g>
  );
}

function TimelineScene() {
  const rows = [
    { name: "DNS", x: 170, w: 40, time: "11 ms", tone: "heap" as const },
    { name: "TCP", x: 210, w: 76, time: "21 ms", tone: "warn" as const },
    { name: "TLS", x: 286, w: 104, time: "29 ms", tone: "warn" as const },
    { name: "Waiting", x: 390, w: 98, time: "27 ms", tone: "ok" as const },
    { name: "Download", x: 488, w: 8, time: "1 ms", tone: "ok" as const },
  ];
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={26} look="strong" text="Where the time goes: our test with example.com" />
      {rows.map((row, index) => (
        <Step key={row.name} order={index + 1}>
          <Label x={24} y={65 + index * 34} look="note" align="start" text={row.name} />
          <Box x={row.x} y={46 + index * 34} w={row.w} h={28} tone={row.tone} />
          <Label
            x={row.x + row.w + 12}
            y={65 + index * 34}
            look="note"
            align="start"
            text={row.time}
          />
        </Step>
      ))}
      <Label x={360} y={240} look="warn" text="61 of 89 ms were gone before the first request" />
    </g>
  );
}

function SecondVisitScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={24} y={34} look="strong" align="start" text="First visit" />
      {["DNS", "TCP", "TLS", "HTML", "CSS, JS, images"].map((title, index) => (
        <Box
          key={title}
          x={24 + index * 112}
          y={48}
          w={index === 4 ? 224 : 104}
          h={52}
          tone="warn"
          title={title}
        />
      ))}
      <Label x={24} y={146} look="strong" align="start" text="A minute later" />
      {["DNS", "TCP", "TLS"].map((title, index) => (
        <Box key={title} x={24 + index * 112} y={160} w={104} h={52} tone="track" title="skipped" />
      ))}
      <Box x={360} y={160} w={104} h={52} tone="ok" title="HTML" />
      <Box x={472} y={160} w={224} h={52} tone="track" title="from the browser's copy" />
      <Label
        x={360}
        y={242}
        look="note"
        text="The connection is still open, and the files were saved"
      />
    </g>
  );
}

export function UrlSceneArt({ sceneId }: { sceneId: UrlStorySceneId }) {
  switch (sceneId) {
    case "url-parts":
      return <PartsScene />;
    case "url-find-and-connect":
      return <FindAndConnectScene />;
    case "url-request":
      return <RequestScene />;
    case "url-render":
      return <RenderScene />;
    case "url-timeline":
      return <TimelineScene />;
    case "url-second-visit":
      return <SecondVisitScene />;
  }
}
