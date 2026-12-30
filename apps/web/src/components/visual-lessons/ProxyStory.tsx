import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type ProxyStorySceneId = Extract<StorySceneId, `proxy-${string}`>;

function TwoSidesScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={24} y={28} look="strong" align="start" text="Forward proxy: works for the users" />
      <Box x={24} y={42} w={120} h={60} tone="room" title="Employees" />
      <Box
        x={200}
        y={42}
        w={150}
        h={60}
        tone="heap"
        title="Forward proxy"
        lines={["the company's"]}
      />
      <Box x={576} y={42} w={120} h={60} tone="plain" title="Any website" />
      <Arrow from={[148, 72]} to={[196, 72]} />
      <Arrow from={[354, 72]} to={[572, 72]} />
      <Label x={463} y={62} text="internet" />
      <Label
        x={24}
        y={152}
        look="strong"
        align="start"
        text="Reverse proxy: works for the servers"
      />
      <Box x={24} y={166} w={120} h={60} tone="plain" title="Any user" />
      <Box
        x={370}
        y={166}
        w={150}
        h={60}
        tone="ok"
        title="Reverse proxy"
        lines={["yours, e.g. Nginx"]}
      />
      <Box x={576} y={166} w={120} h={60} tone="room" title="Your apps" />
      <Arrow from={[148, 196]} to={[366, 196]} />
      <Label x={257} y={186} text="internet" />
      <Arrow from={[524, 196]} to={[572, 196]} />
    </g>
  );
}

function FrontDeskScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="One front door for all your servers" />
      <Box x={20} y={100} w={110} h={64} tone="room" title="Users" lines={["https"]} />
      <Box
        x={210}
        y={46}
        w={210}
        h={180}
        tone="ok"
        title="Reverse proxy"
        lines={[
          "unlocks HTTPS",
          "reads the path",
          "chooses a healthy server",
          "limits rude visitors",
          "keeps copies",
        ]}
      />
      <Arrow from={[134, 132]} to={[206, 132]} />
      <Box x={540} y={42} w={160} h={48} tone="plain" title="App, copy 1" />
      <Box x={540} y={108} w={160} h={48} tone="plain" title="App, copy 2" />
      <Box x={540} y={174} w={160} h={48} tone="bad" title="App, copy 3: down" />
      <Arrow from={[424, 112]} to={[536, 68]} tone="ok" />
      <Arrow from={[424, 134]} to={[536, 132]} tone="ok" />
      <Label x={478} y={180} look="bad" text="✕ skipped" />
    </g>
  );
}

function DistanceScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="A user in Kochi, a server in the USA" />
      <Box x={20} y={58} w={120} h={60} tone="room" title="Kochi" />
      <Box x={576} y={58} w={124} h={60} tone="plain" title="Server, USA" />
      <Arrow from={[144, 88]} to={[572, 88]} tone="bad" />
      <Label x={358} y={78} look="bad" text="about 220 ms for every round trip" />
      <Box x={20} y={156} w={120} h={60} tone="room" title="Kochi" />
      <Box x={256} y={156} w={150} h={60} tone="ok" title="CDN in Mumbai" lines={["has a copy"]} />
      <Box x={576} y={156} w={124} h={60} tone="track" title="Server, USA" lines={["not needed"]} />
      <Arrow from={[144, 186]} to={[252, 186]} tone="ok" />
      <Label x={198} y={176} look="ok" text="about 25 ms" />
      <Label
        x={360}
        y={244}
        text="Typical times. Even light in glass needs about 140 ms for the long trip"
      />
    </g>
  );
}

function CacheMissScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Only the first visitor pays for the long trip" />
      <Box x={20} y={50} w={130} h={48} tone="warn" title="Visitor 1" />
      <Box x={20} y={112} w={130} h={48} tone="ok" title="Visitor 2" />
      <Box x={20} y={174} w={130} h={48} tone="ok" title="Visitor 1,000" />
      <Box
        x={286}
        y={70}
        w={160}
        h={132}
        tone="heap"
        title="CDN"
        lines={["logo.png", "keep for 1 day"]}
      />
      <Box x={576} y={70} w={124} h={132} tone="plain" title="Your server" lines={["asked once"]} />
      <Step order={1}>
        <Arrow from={[154, 74]} to={[282, 108]} />
        <Arrow from={[450, 118]} to={[572, 118]} />
        <Arrow from={[572, 150]} to={[450, 150]} tone="ok" />
        <Label x={511} y={108} look="warn" text="miss" />
      </Step>
      <Step order={3}>
        <Arrow from={[282, 136]} to={[154, 136]} tone="ok" />
        <Label x={218} y={128} look="ok" text="hit" />
      </Step>
      <Step order={4}>
        <Arrow from={[282, 164]} to={[154, 198]} tone="ok" />
        <Label x={226} y={200} look="ok" text="hit" />
      </Step>
    </g>
  );
}

function SlowStartScene() {
  const rounds = [15, 29, 58, 117, 234, 467, 934];
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="A new connection starts carefully and doubles" />
      {rounds.map((kilobytes, index) => {
        const height = Math.max(6, (kilobytes / 934) * 130);
        const x = 40 + index * 94;
        return (
          <Step key={kilobytes} order={Math.min(index + 1, 6)}>
            <Box x={x} y={192 - height} w={70} h={height} tone={index < 3 ? "warn" : "ok"} />
            <Label x={x + 35} y={184 - height} look="note" text={`${String(kilobytes)} KB`} />
            <Label x={x + 35} y={210} text={`trip ${String(index + 1)}`} />
          </Step>
        );
      })}
      <Label
        x={360}
        y={242}
        look="note"
        text="1 MB needs about 7 round trips on a new connection, if nothing gets lost"
      />
    </g>
  );
}

export function ProxySceneArt({ sceneId }: { sceneId: ProxyStorySceneId }) {
  switch (sceneId) {
    case "proxy-two-sides":
      return <TwoSidesScene />;
    case "proxy-front-desk":
      return <FrontDeskScene />;
    case "proxy-distance":
      return <DistanceScene />;
    case "proxy-first-visitor":
      return <CacheMissScene />;
    case "proxy-slow-start":
      return <SlowStartScene />;
  }
}
