import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type TlsStorySceneId = Extract<StorySceneId, `tls-${string}`>;

function OpenWifiScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={24} y={28} look="strong" align="start" text="http://" />
      <Box x={24} y={42} w={120} h={62} tone="room" title="You" />
      <Box
        x={266}
        y={42}
        w={188}
        h={62}
        tone="bad"
        title="Someone on the wifi"
        lines={["reads: password = 1234"]}
      />
      <Box x={576} y={42} w={120} h={62} tone="ok" title="Bank" />
      <Arrow from={[148, 73]} to={[262, 73]} tone="bad" />
      <Arrow from={[458, 73]} to={[572, 73]} tone="bad" />
      <Label x={24} y={152} look="strong" align="start" text="https://" />
      <Box x={24} y={166} w={120} h={62} tone="room" title="You" />
      <Box
        x={266}
        y={166}
        w={188}
        h={62}
        tone="plain"
        title="Someone on the wifi"
        lines={["reads: x7#kQ9!vB2"]}
      />
      <Box x={576} y={166} w={120} h={62} tone="ok" title="Bank" />
      <Arrow from={[148, 197]} to={[262, 197]} tone="ok" />
      <Arrow from={[458, 197]} to={[572, 197]} tone="ok" />
    </g>
  );
}

function IdCheckScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Who says this is really the bank?" />
      <Box
        x={20}
        y={74}
        w={180}
        h={92}
        tone="ok"
        title="The bank's certificate"
        lines={["name: bank.com", "valid until May"]}
      />
      <Box
        x={270}
        y={74}
        w={180}
        h={92}
        tone="plain"
        title="Middle certificate"
        lines={["belongs to the CA"]}
      />
      <Box
        x={520}
        y={74}
        w={180}
        h={92}
        tone="heap"
        title="Root certificate"
        lines={["already on your", "computer: trusted"]}
      />
      <Step order={1}>
        <Arrow from={[204, 120]} to={[266, 120]} tone="ok" />
        <Label x={235} y={108} look="ok" text="signed by" />
      </Step>
      <Step order={2}>
        <Arrow from={[454, 120]} to={[516, 120]} tone="ok" />
        <Label x={485} y={108} look="ok" text="signed by" />
      </Step>
      <Step order={3}>
        <Label
          x={360}
          y={206}
          look="ok"
          text="Every signature is right, and it ends at someone you trust"
        />
      </Step>
      <Label
        x={360}
        y={232}
        text="CA = certificate authority, an office that checks who owns a name"
      />
    </g>
  );
}

function SharedKeyScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={24}
        look="strong"
        text="The same secret on both sides, and it was never sent"
      />
      <Box
        x={20}
        y={48}
        w={190}
        h={64}
        tone="room"
        title="Your browser"
        lines={["private part: stays here"]}
      />
      <Box
        x={510}
        y={48}
        w={190}
        h={64}
        tone="ok"
        title="Server"
        lines={["private part: stays here"]}
      />
      <Step order={1}>
        <Arrow from={[214, 70]} to={[506, 70]} />
        <Label x={360} y={62} look="note" text="public part A" />
        <Arrow from={[506, 98]} to={[214, 98]} tone="ok" />
        <Label x={360} y={90} look="ok" text="public part B" />
      </Step>
      <Step order={2}>
        <Box
          x={240}
          y={126}
          w={240}
          h={50}
          tone="bad"
          title="A listener has A and B"
          lines={["that is not enough"]}
        />
      </Step>
      <Step order={3}>
        <Box x={20} y={190} w={190} h={48} tone="heap" title="shared key 9F3C" />
        <Box x={510} y={190} w={190} h={48} tone="heap" title="shared key 9F3C" />
        <Arrow from={[115, 116]} to={[115, 186]} />
        <Arrow from={[605, 116]} to={[605, 186]} />
        <Label x={360} y={220} look="note" text="own private part + other public part = same key" />
      </Step>
    </g>
  );
}

function TlsHandshakeScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={22}
        look="strong"
        text="TLS 1.3: one round trip, then everything is locked"
      />
      <Lanes
        lanes={[
          { x: 150, title: "Browser" },
          { x: 570, title: "Server", tone: "ok" },
        ]}
      />
      <Message
        order={1}
        from={150}
        to={570}
        y={104}
        text="Hello. My public part, and the site I want"
      />
      <Message
        order={2}
        from={570}
        to={150}
        y={136}
        text="My public part, my certificate, my signature"
        tone="ok"
      />
      <Step order={3}>
        <Label
          x={162}
          y={162}
          look="warn"
          align="start"
          text="checks the certificate, makes the key"
        />
      </Step>
      <Message order={4} from={150} to={570} y={194} text="locked: GET /account" />
      <Message order={5} from={570} to={150} y={228} text="locked: your balance" tone="ok" />
    </g>
  );
}

function CertFailsScene() {
  const reasons = [
    { title: "Too old", lines: ["it ended yesterday"], fix: "renew automatically" },
    { title: "Wrong name", lines: ["made for www only"], fix: "add every name" },
    { title: "Middle one missing", lines: ["the chain is broken"], fix: "send the full chain" },
    { title: "Wrong clock", lines: ["the device says 2019"], fix: "correct the clock" },
  ];
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={28} look="strong" text="Four reasons for the red warning page" />
      {reasons.map((reason, index) => (
        <Step key={reason.title} order={index + 1}>
          <Box
            x={16 + index * 174}
            y={60}
            w={166}
            h={80}
            tone="bad"
            title={reason.title}
            lines={reason.lines}
          />
          <Arrow from={[99 + index * 174, 144]} to={[99 + index * 174, 168]} tone="ok" />
          <Box x={16 + index * 174} y={172} w={166} h={44} tone="ok" title={reason.fix} />
        </Step>
      ))}
    </g>
  );
}

export function TlsSceneArt({ sceneId }: { sceneId: TlsStorySceneId }) {
  switch (sceneId) {
    case "tls-open-wifi":
      return <OpenWifiScene />;
    case "tls-id-check":
      return <IdCheckScene />;
    case "tls-shared-key":
      return <SharedKeyScene />;
    case "tls-handshake":
      return <TlsHandshakeScene />;
    case "tls-cert-fails":
      return <CertFailsScene />;
  }
}
