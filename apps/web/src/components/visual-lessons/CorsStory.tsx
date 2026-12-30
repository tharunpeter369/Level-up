import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Lanes, Message, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type CorsStorySceneId = Extract<StorySceneId, `cors-${string}`>;

const PAGE_BROWSER_API = [
  { x: 100, title: "Page (JavaScript)", w: 150 },
  { x: 360, title: "Browser", tone: "heap" as const },
  { x: 620, title: "API", tone: "ok" as const },
];

function OriginScene() {
  const rows = [
    { url: "https://app.shop.com/cart", why: "only the path is different", same: true },
    { url: "http://app.shop.com", why: "http, not https", same: false },
    { url: "https://api.shop.com", why: "another host", same: false },
    { url: "https://app.shop.com:8443", why: "another port", same: false },
  ];
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={26}
        look="strong"
        text="Your page is https://app.shop.com. Which are the same origin?"
      />
      {rows.map((row, index) => (
        <Step key={row.url} order={index + 1}>
          <Box x={24} y={44 + index * 50} w={300} h={42} tone="card" title={row.url} />
          <Label x={344} y={70 + index * 50} look="note" align="start" text={row.why} />
          <Box
            x={556}
            y={44 + index * 50}
            w={140}
            h={42}
            tone={row.same ? "ok" : "warn"}
            title={row.same ? "same" : "different"}
          />
        </Step>
      ))}
    </g>
  );
}

function EvilPageScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={24}
        look="strong"
        text="You are logged in to your bank. Then you open a bad page"
      />
      <Box
        x={20}
        y={60}
        w={180}
        h={130}
        tone="bad"
        title="evil.com"
        lines={["its JavaScript asks", "for bank.com/balance"]}
      />
      <Box
        x={270}
        y={60}
        w={180}
        h={130}
        tone="heap"
        title="Your browser"
        lines={["may have your", "bank cookie"]}
      />
      <Box
        x={520}
        y={60}
        w={180}
        h={130}
        tone="ok"
        title="bank.com"
        lines={["sees a logged-in user", "and answers"]}
      />
      <Arrow from={[204, 104]} to={[266, 104]} tone="bad" />
      <Arrow from={[454, 104]} to={[516, 104]} />
      <Arrow from={[516, 150]} to={[454, 150]} tone="ok" />
      <Label x={235} y={156} look="bad" text="✕ stop" />
      <Label
        x={360}
        y={226}
        look="note"
        text="The same-origin rule: evil.com may not read the answer"
      />
    </g>
  );
}

function BlockedReplyScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={22}
        look="strong"
        text="A CORS error: the answer came, but the page may not see it"
      />
      <Lanes lanes={PAGE_BROWSER_API} />
      <Message order={1} from={100} to={360} y={102} text="fetch the products" />
      <Message order={2} from={360} to={620} y={130} text="GET, Origin: app.shop.com" />
      <Step order={3}>
        <Label x={608} y={156} look="ok" align="end" text="the API runs as usual" />
      </Step>
      <Message
        order={4}
        from={620}
        to={360}
        y={186}
        text="200, but no permission header"
        tone="ok"
      />
      <Message order={5} from={360} to={100} y={216} text="CORS error" tone="bad" />
      <Step order={6}>
        <Label x={490} y={240} text="curl has no such rule, so it shows the answer" />
      </Step>
    </g>
  );
}

function PreflightScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={22} look="strong" text="Preflight: the browser asks before it sends" />
      <Lanes lanes={PAGE_BROWSER_API} />
      <Message order={1} from={100} to={360} y={102} text="DELETE product 7" />
      <Message order={2} from={360} to={620} y={130} text="OPTIONS: may app send DELETE?" />
      <Message order={3} from={620} to={360} y={158} text="yes, app.shop.com may" tone="ok" />
      <Message order={4} from={360} to={620} y={188} text="DELETE product 7" />
      <Message order={5} from={620} to={360} y={216} text="204: done" tone="ok" />
      <Message order={6} from={360} to={100} y={240} text="done" tone="ok" />
    </g>
  );
}

function CookieFlagsScene() {
  const flags = [
    {
      title: "HttpOnly",
      stops: ["bad JavaScript", "reading the cookie"],
      lines: ["JavaScript cannot see it"],
    },
    {
      title: "Secure",
      stops: ["someone on the wifi", "reading the cookie"],
      lines: ["sent only over HTTPS"],
    },
    {
      title: "SameSite=Lax",
      stops: ["other sites acting", "in your name"],
      lines: ["not sent with their POSTs"],
    },
  ];
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={28} look="strong" text="Three small words that protect a login cookie" />
      {flags.map((flag, index) => (
        <Step key={flag.title} order={index + 1}>
          <Box
            x={20 + index * 232}
            y={52}
            w={216}
            h={68}
            tone="ok"
            title={flag.title}
            lines={flag.lines}
          />
          <Label x={128 + index * 232} y={146} text="stops" />
          <Box x={20 + index * 232} y={158} w={216} h={68} tone="bad" lines={flag.stops} />
        </Step>
      ))}
    </g>
  );
}

export function CorsSceneArt({ sceneId }: { sceneId: CorsStorySceneId }) {
  switch (sceneId) {
    case "cors-same-origin":
      return <OriginScene />;
    case "cors-evil-page":
      return <EvilPageScene />;
    case "cors-blocked-reply":
      return <BlockedReplyScene />;
    case "cors-preflight":
      return <PreflightScene />;
    case "cors-cookie-flags":
      return <CookieFlagsScene />;
  }
}
