import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type FileSystemStorySceneId = Extract<StorySceneId, `files-${string}`>;

function SystemCallScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label
        x={360}
        y={24}
        look="strong"
        text="Your app may not touch the SSD. It must ask the OS"
      />
      <Box x={20} y={62} w={180} h={150} tone="room" title="Your app" lines={["read notes.txt"]} />
      <Box
        x={284}
        y={62}
        w={180}
        h={150}
        tone="plain"
        title="OS kernel"
        lines={["1. are you allowed?", "2. where is the file?", "3. bring the bytes"]}
      />
      <Box x={548} y={62} w={152} h={150} tone="track" title="SSD" lines={["notes.txt"]} />
      <Arrow from={[204, 112]} to={[280, 112]} />
      <Label x={242} y={102} text="ask" />
      <Arrow from={[280, 168]} to={[204, 168]} tone="ok" />
      <Label x={242} y={188} look="ok" text="bytes" />
      <Arrow from={[468, 112]} to={[544, 112]} />
      <Arrow from={[544, 168]} to={[468, 168]} tone="ok" />
      <Label x={360} y={240} look="note" text="Each trip through this door is one system call" />
    </g>
  );
}

function PageCacheScene() {
  return (
    <g className={styles.sceneEnter}>
      <Box x={20} y={62} w={150} h={150} tone="room" title="Your app" />
      <Box
        x={262}
        y={62}
        w={196}
        h={150}
        tone="heap"
        title="Page cache"
        lines={["spare RAM, kept by the OS"]}
        top
      />
      <Box x={550} y={62} w={150} h={150} tone="track" title="SSD" lines={["notes.txt"]} />
      <Box x={284} y={128} w={152} h={52} tone="ok" title="copy of notes.txt" />
      <Arrow from={[258, 154]} to={[174, 154]} tone="ok" />
      <g className={styles.turnA}>
        <Label x={360} y={28} look="strong" text="First read: the bytes come from the SSD" />
        <Arrow from={[546, 154]} to={[440, 154]} />
        <Label x={360} y={240} look="warn" text="Slower, but the OS keeps a copy" />
      </g>
      <g className={styles.turnB}>
        <Label x={360} y={28} look="strong" text="Second read: the SSD is not needed" />
        <Label x={504} y={148} text="not used" />
        <Label x={360} y={240} look="ok" text="Much faster, for every app that reads this file" />
      </g>
    </g>
  );
}

function WriteLaterScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text='"Written" does not mean "on the SSD" yet' />
      <Box x={20} y={62} w={160} h={150} tone="room" title="Your app" lines={['save "paid 500"']} />
      <Box x={272} y={62} w={196} h={150} tone="heap" title="Page cache (RAM)" top />
      <Box
        x={294}
        y={110}
        w={152}
        h={62}
        tone="warn"
        title={'"paid 500"'}
        lines={["dirty: only in RAM"]}
      />
      <Box x={560} y={62} w={140} h={150} tone="track" title="SSD" lines={["does not have it"]} />
      <Arrow from={[184, 118]} to={[268, 118]} />
      <Label x={226} y={106} text="1 · write" />
      <Arrow from={[268, 166]} to={[184, 166]} tone="ok" />
      <Label x={226} y={188} look="ok" text='2 · "OK"' />
      <g className={styles.cardPop3}>
        <Arrow from={[472, 142]} to={[556, 142]} />
        <Label x={514} y={130} text="3 · later" />
      </g>
      <Label
        x={360}
        y={240}
        look="note"
        text="On Linux, step 3 often happens within about 30 seconds"
      />
    </g>
  );
}

function PowerCutScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The power goes off one second later" />
      <Box x={20} y={42} w={330} h={204} tone="plain" title="Only write()" top />
      <g className={styles.orphanSweep}>
        <Box x={44} y={84} w={126} h={62} tone="warn" title="RAM" lines={['"paid 500"']} />
      </g>
      <Box x={200} y={84} w={126} h={62} tone="track" title="SSD" lines={["empty"]} />
      <Box x={44} y={186} w={282} h={42} tone="bad" title="The payment is lost" />
      <Box x={370} y={42} w={330} h={204} tone="plain" title="write(), then fsync()" top />
      <Box x={394} y={84} w={126} h={62} title="RAM" lines={['"paid 500"']} />
      <Arrow from={[524, 115]} to={[546, 115]} tone="ok" />
      <Box x={550} y={84} w={126} h={62} tone="ok" title="SSD" lines={['"paid 500"']} />
      <Label x={535} y={170} text="the app waited for the SSD before saying OK" />
      <Box x={394} y={186} w={282} h={42} tone="ok" title="The payment is safe" />
    </g>
  );
}

function ManySmallWritesScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The same 1.2 MB of text, saved in two ways" />
      <Label
        x={24}
        y={62}
        look="strong"
        align="start"
        text="100,000 small writes = 100,000 trips"
      />
      <rect x="24" y="76" width="560" height="44" rx="8" className={styles.stackCard} />
      <rect
        x="24"
        y="76"
        width="560"
        height="44"
        rx="8"
        className={`${styles.pillBgWarn ?? ""} ${styles.waitBar ?? ""}`}
      />
      <Label x={696} y={103} look="warn" align="end" text="285 ms" />
      <Label x={24} y={158} look="strong" align="start" text="1 big write = 1 trip" />
      <rect x="24" y="172" width="560" height="44" rx="8" className={styles.stackCard} />
      <rect x="24" y="172" width="6" height="44" rx="3" className={styles.workerBodyOk} />
      <Label x={696} y={199} look="ok" align="end" text="under 1 ms" />
      <Label
        x={360}
        y={244}
        look="note"
        text="Measured with Node 24 on a Mac. Your numbers will differ, but not the winner"
      />
    </g>
  );
}

export function FileSystemSceneArt({ sceneId }: { sceneId: FileSystemStorySceneId }) {
  switch (sceneId) {
    case "files-system-call":
      return <SystemCallScene />;
    case "files-page-cache":
      return <PageCacheScene />;
    case "files-write-later":
      return <WriteLaterScene />;
    case "files-power-cut":
      return <PowerCutScene />;
    case "files-many-small-writes":
      return <ManySmallWritesScene />;
  }
}
