import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type HttpStorySceneId = Extract<StorySceneId, `http-${string}`>;

function RequestReplyScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={175} y={28} look="strong" text="The request" />
      <Box x={20} y={42} w={310} h={180} tone="room" />
      <Label x={40} y={72} look="mono" align="start" text="GET /products/7" />
      <Label x={316} y={72} align="end" text="what I want" />
      <Label x={40} y={112} look="mono" align="start" text="Accept: application/json" />
      <Label x={40} y={132} look="mono" align="start" text="Cookie: sid=abc" />
      <Label x={316} y={132} align="end" text="headers" />
      <Label x={40} y={182} look="mono" align="start" text="(no body)" />
      <Arrow from={[338, 132]} to={[382, 132]} />
      <Step order={2}>
        <Label x={545} y={28} look="strong" text="The reply" />
        <Box x={390} y={42} w={310} h={180} tone="ok" />
        <Label x={410} y={72} look="mono" align="start" text="200 OK" />
        <Label x={686} y={72} look="note" align="end" text="how it went" />
        <Label x={410} y={112} look="mono" align="start" text="Content-Type: application/json" />
        <Label x={410} y={132} look="mono" align="start" text="Cache-Control: max-age=60" />
        <Label x={686} y={152} look="note" align="end" text="headers" />
        <Label x={410} y={182} look="mono" align="start" text={'{ "name": "Coffee" }'} />
        <Label x={686} y={204} look="note" align="end" text="body" />
      </Step>
    </g>
  );
}

function StatusScene() {
  const families = [
    { title: "2xx", lines: ["It worked", "200, 201, 204"], tone: "ok" as const },
    { title: "3xx", lines: ["Look elsewhere", "301, 304, 307"], tone: "heap" as const },
    {
      title: "4xx",
      lines: ["The request", "is the problem", "401, 403, 404, 429"],
      tone: "warn" as const,
    },
    {
      title: "5xx",
      lines: ["The server side", "is the problem", "500, 502, 503, 504"],
      tone: "bad" as const,
    },
  ];
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={32} look="strong" text="The first digit tells you where to look" />
      {families.map((family, index) => (
        <Step key={family.title} order={index + 1}>
          <Box
            x={16 + index * 174}
            y={62}
            w={166}
            h={116}
            tone={family.tone}
            title={family.title}
            lines={family.lines}
          />
        </Step>
      ))}
      <Label
        x={360}
        y={222}
        look="note"
        text="4xx: sending the same request again rarely helps (429: wait first). 5xx: a retry may help"
      />
    </g>
  );
}

function BrowserCacheScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={24} y={34} look="strong" align="start" text="Still fresh" />
      <Box x={150} y={14} w={150} h={50} tone="room" title="Browser copy" />
      <Label x={330} y={44} look="ok" align="start" text="uses it. No request at all" />
      <Label x={24} y={114} look="strong" align="start" text="Not sure" />
      <Box x={150} y={84} w={150} h={62} tone="room" title="Browser copy" lines={['ETag "v12"']} />
      <Box x={560} y={84} w={140} h={62} tone="plain" title="Server" />
      <Arrow from={[304, 102]} to={[556, 102]} />
      <Label x={430} y={95} look="note" text='changed since "v12"?' />
      <Arrow from={[556, 132]} to={[304, 132]} tone="ok" />
      <Label x={430} y={125} look="ok" text="304: no, 0 bytes of body" />
      <Label x={24} y={204} look="strong" align="start" text="No copy" />
      <Box x={150} y={172} w={150} h={62} tone="track" title="nothing saved" />
      <Box x={560} y={172} w={140} h={62} tone="plain" title="Server" />
      <Arrow from={[304, 190]} to={[556, 190]} />
      <Label x={430} y={183} look="note" text="GET" />
      <Arrow from={[556, 220]} to={[304, 220]} tone="bad" />
      <Label x={430} y={213} look="warn" text="200: all 4,514 bytes" />
    </g>
  );
}

function SharedCacheScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="/api/me was sent with Cache-Control: public" />
      <Box x={20} y={52} w={140} h={60} tone="room" title="Asha" />
      <Box x={20} y={160} w={140} h={60} tone="bad" title="Ravi" lines={["sees Asha's data"]} />
      <Box
        x={276}
        y={86}
        w={180}
        h={100}
        tone="heap"
        title="CDN (shared copy)"
        lines={["/api/me", "= Asha's profile"]}
      />
      <Box x={570} y={106} w={130} h={60} tone="ok" title="Server" />
      <Step order={1}>
        <Arrow from={[164, 82]} to={[272, 112]} />
        <Label x={222} y={84} look="note" text="1 · asks" />
        <Arrow from={[460, 136]} to={[566, 136]} />
      </Step>
      <Step order={3}>
        <Arrow from={[272, 160]} to={[164, 190]} tone="bad" />
        <Label x={236} y={196} look="bad" text="2 · Ravi asks" />
      </Step>
      <Label x={360} y={242} look="ok" text="Personal data: private or no-store" />
    </g>
  );
}

function VersionsScene() {
  return (
    <g className={styles.sceneEnter}>
      <Box
        x={14}
        y={14}
        w={222}
        h={232}
        tone="plain"
        title="HTTP/1.1"
        lines={["one at a time", "per connection"]}
        top
      />
      <Box x={34} y={88} w={182} h={32} tone="warn" title="big file" />
      <Box x={34} y={128} w={182} h={32} tone="track" title="waits" />
      <Box x={34} y={168} w={182} h={32} tone="track" title="waits" />
      <Label x={125} y={228} text="browsers open about 6" />
      <Box
        x={249}
        y={14}
        w={222}
        h={232}
        tone="plain"
        title="HTTP/2"
        lines={["many at once", "in one TCP connection"]}
        top
      />
      <Box x={269} y={88} w={182} h={32} tone="ok" title="1  2  3  1  2  3" />
      <Label x={360} y={148} look="bad" text="✕ one lost packet" />
      <Box x={269} y={164} w={182} h={36} tone="bad" title="all three wait" />
      <Label x={360} y={228} text="TCP keeps one order" />
      <Box
        x={484}
        y={14}
        w={222}
        h={232}
        tone="plain"
        title="HTTP/3"
        lines={["many at once", "over QUIC (UDP)"]}
        top
      />
      <Box x={504} y={88} w={182} h={32} tone="ok" title="1 goes on" />
      <Box x={504} y={128} w={182} h={32} tone="bad" title="2 lost a packet, waits" />
      <Box x={504} y={168} w={182} h={32} tone="ok" title="3 goes on" />
      <Label x={595} y={228} text="each has its own order" />
    </g>
  );
}

export function HttpSceneArt({ sceneId }: { sceneId: HttpStorySceneId }) {
  switch (sceneId) {
    case "http-request-reply":
      return <RequestReplyScene />;
    case "http-status-families":
      return <StatusScene />;
    case "http-browser-cache":
      return <BrowserCacheScene />;
    case "http-shared-cache-leak":
      return <SharedCacheScene />;
    case "http-versions":
      return <VersionsScene />;
  }
}
