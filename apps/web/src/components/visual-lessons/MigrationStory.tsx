import type { StorySceneId } from "@skillforge/shared";
import { Arrow, Box, Label, Step } from "./story-parts.tsx";
import styles from "./StoryPlayer.module.css";

export type MigrationStorySceneId = Extract<StorySceneId, `migrate-${string}`>;

// The servers and the table stay in the same place in the first two scenes.
const TABLE_X = 420;

function TwoVersionsScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The column has a new name" />
      <Box x={14} y={84} w={150} h={60} title="Old server" lines={["knows: name"]} />
      <Box
        x={14}
        y={164}
        w={150}
        h={60}
        tone="room"
        title="New server"
        lines={["knows: full_name"]}
      />
      <Box x={TABLE_X} y={44} w={286} h={196} tone="room" title="users table" top />
      <Box x={TABLE_X + 58} y={82} w={170} h={36} tone="card" title="name" />
      <Box x={TABLE_X + 58} y={132} w={170} h={36} tone="card" title="Asha" />
      <Box x={TABLE_X + 58} y={178} w={170} h={36} tone="card" title="Ravi" />
      <Step order={1}>
        <Box x={TABLE_X + 56} y={80} w={174} h={40} tone="heap" title="full_name (new name)" />
      </Step>
      <Step order={2}>
        <Arrow from={[168, 184]} to={[TABLE_X - 4, 184]} />
        <Label x={292} y={177} look="note" text="full_name?" />
      </Step>
      <Step order={3}>
        <Arrow from={[TABLE_X - 4, 212]} to={[168, 212]} tone="ok" />
        <Label x={292} y={205} look="ok" text="✓ Asha, Ravi" />
      </Step>
      <Step order={4}>
        <Arrow from={[168, 104]} to={[TABLE_X - 4, 104]} />
        <Label x={292} y={97} look="note" text="name?" />
      </Step>
      <Step order={5}>
        <Arrow from={[TABLE_X - 4, 132]} to={[168, 132]} tone="bad" />
        <Label x={292} y={125} look="bad" text="✕ error: no column name" />
        <Box x={14} y={84} w={150} h={60} tone="bad" title="Old server" lines={["✕ fails"]} />
      </Step>
    </g>
  );
}

function ExpandScene() {
  const name = TABLE_X + 14;
  const fullName = TABLE_X + 148;
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="For a while, the table has both columns" />
      <Box x={14} y={84} w={150} h={60} title="Old server" lines={["knows: name"]} />
      <Box x={14} y={164} w={150} h={60} tone="room" title="New server" lines={["knows both"]} />
      <Box x={TABLE_X} y={44} w={286} h={196} tone="room" title="users table" top />
      <Box x={name} y={76} w={124} h={30} tone="card" title="name" />
      <Box x={name} y={116} w={124} h={32} tone="card" title="Asha" />
      <Step order={1}>
        <Box x={fullName} y={76} w={124} h={30} tone="heap" title="full_name" />
        <Box x={fullName} y={116} w={124} h={32} tone="track" lines={["(empty)"]} />
      </Step>
      <Step order={2}>
        <Arrow from={[168, 132]} to={[name - 4, 132]} tone="ok" />
        <Label x={292} y={123} look="ok" text="✓ uses name" />
      </Step>
      <Step order={3}>
        <Arrow from={[168, 178]} to={[name - 4, 178]} tone="ok" />
        <Label x={292} y={171} look="ok" text="✓ writes name" />
        <Box x={name} y={162} w={124} h={32} tone="ok" title="Meera" />
      </Step>
      <Step order={4}>
        <line x1={168} y1={214} x2={fullName + 62} y2={214} className={styles.wireOkDashed} />
        <Arrow from={[fullName + 62, 214]} to={[fullName + 62, 198]} tone="ok" />
        <Label x={292} y={207} look="ok" text="✓ and full_name" />
        <Box x={fullName} y={162} w={124} h={32} tone="ok" title="Meera" />
      </Step>
    </g>
  );
}

const pieceX = (index: number) => 20 + index * 140;

function BackfillScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="Old rows get their full_name, piece by piece" />
      {[0, 1, 2, 3, 4].map((index) => (
        <Box
          key={index}
          x={pieceX(index)}
          y={58}
          w={120}
          h={60}
          tone="track"
          title="5,000 rows"
          lines={["empty"]}
        />
      ))}
      {[0, 1, 2].map((index) => (
        <Step key={index} order={index + 1}>
          <Box
            x={pieceX(index)}
            y={58}
            w={120}
            h={60}
            tone="ok"
            title="5,000 rows"
            lines={["✓ filled, saved"]}
          />
          {index < 2 ? <Label x={pieceX(index) + 130} y={140} look="note" text="wait" /> : null}
        </Step>
      ))}
      <Step order={4}>
        <Box x={376} y={128} w={96} h={34} tone="warn" title="✕ stopped" />
      </Step>
      <Step order={5}>
        <Box x={20} y={196} w={120} h={40} tone="room" title="Start again" />
        <line x1={144} y1={216} x2={500} y2={216} className={styles.wireOkDashed} />
        <Arrow from={[500, 216]} to={[500, 122]} tone="ok" />
        <Label x={300} y={207} look="ok" text="finished rows: skipped" />
      </Step>
      <Step order={6}>
        <Box
          x={pieceX(3)}
          y={58}
          w={120}
          h={60}
          tone="ok"
          title="5,000 rows"
          lines={["✓ filled, saved"]}
        />
        <Label x={640} y={140} look="note" text="and so on" />
      </Step>
    </g>
  );
}

function LockQueueScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The queue in front of the table" />

      <Label x={14} y={54} look="strong" align="start" text="No time limit" />
      <Box x={572} y={64} w={134} h={54} tone="heap" title="users table" />
      <Box x={386} y={64} w={150} h={54} title="Long report" lines={["reads for 6 s"]} />
      <Arrow from={[540, 91]} to={[568, 91]} />
      <Step order={1}>
        <Box x={200} y={64} w={150} h={54} tone="warn" title="ALTER TABLE" lines={["waits"]} />
        <Arrow from={[354, 91]} to={[382, 91]} />
      </Step>
      <Step order={2}>
        <Box x={14} y={64} w={150} h={54} tone="bad" title="Small SELECT" lines={["✕ waits too"]} />
        <Arrow from={[168, 91]} to={[196, 91]} tone="bad" />
      </Step>

      <line x1={14} y1={132} x2={706} y2={132} className={styles.laneLine} />

      <Step order={3}>
        <Label x={14} y={160} look="strong" align="start" text="lock_timeout = 2s" />
        <Box x={572} y={146} w={134} h={100} tone="heap" title="users table" />
        <Box x={386} y={146} w={150} h={44} title="Long report" lines={["reads for 6 s"]} />
        <Arrow from={[540, 168]} to={[568, 168]} />
        <Box x={200} y={146} w={150} h={44} tone="warn" title="ALTER TABLE" lines={["waits"]} />
      </Step>
      <Step order={4}>
        <Box
          x={198}
          y={144}
          w={154}
          h={48}
          tone="track"
          title="ALTER TABLE"
          lines={["✕ gives up after 2 s"]}
        />
      </Step>
      <Step order={5}>
        <Box x={14} y={202} w={150} h={44} tone="ok" title="Small SELECT" lines={["✓ runs"]} />
        <Arrow from={[168, 224]} to={[568, 224]} tone="ok" />
        <Label x={368} y={215} look="ok" text="the way is free" />
      </Step>
    </g>
  );
}

/** Two new servers above the table. Both use only full_name. */
function ReleasePanel({ x, title, order }: { x: number; title: string; order: number }) {
  return (
    <g>
      <Box x={x} y={36} w={342} h={214} title={title} top />
      <Box x={x + 14} y={70} w={152} h={34} tone="ok" title="New server ✓" />
      <Box x={x + 176} y={70} w={152} h={34} tone="ok" title="New server ✓" />
      <Box x={x + 176} y={138} w={152} h={28} tone="heap" title="full_name" />
      <Box x={x + 176} y={172} w={152} h={28} tone="card" title="Asha" />
      <Box x={x + 176} y={206} w={152} h={28} tone="card" title="Meera" />
      <Step order={order}>
        <Arrow from={[x + 120, 108]} to={[x + 206, 134]} tone="ok" />
        <Arrow from={[x + 252, 108]} to={[x + 252, 134]} tone="ok" />
      </Step>
    </g>
  );
}

function ContractScene() {
  return (
    <g className={styles.sceneEnter}>
      <Label x={360} y={24} look="strong" text="The old column goes last" />
      <ReleasePanel x={12} title="Now" order={1} />
      <Box x={26} y={138} w={152} h={28} tone="card" title="name" />
      <Box x={26} y={172} w={152} h={28} tone="card" title="Asha" />
      <Box x={26} y={206} w={152} h={28} tone="card" title="Meera" />
      <Step order={2}>
        <Box x={25} y={137} w={154} h={30} tone="track" lines={["name: nobody uses it"]} />
      </Step>
      <Step order={3}>
        <ReleasePanel x={366} title="A later release" order={4} />
        <Box x={380} y={138} w={152} h={28} tone="card" title="name" />
        <Box x={380} y={172} w={152} h={28} tone="card" title="Asha" />
        <Box x={380} y={206} w={152} h={28} tone="card" title="Meera" />
      </Step>
      <Step order={5}>
        <Box
          x={379}
          y={137}
          w={154}
          h={98}
          tone="track"
          title="name"
          lines={["removed", "✓ no errors"]}
        />
      </Step>
    </g>
  );
}

export function MigrationSceneArt({ sceneId }: { sceneId: MigrationStorySceneId }) {
  switch (sceneId) {
    case "migrate-two-versions":
      return <TwoVersionsScene />;
    case "migrate-expand":
      return <ExpandScene />;
    case "migrate-backfill":
      return <BackfillScene />;
    case "migrate-lock-queue":
      return <LockQueueScene />;
    case "migrate-contract":
      return <ContractScene />;
  }
}
