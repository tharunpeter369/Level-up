import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "../../components/Badge.tsx";
import { Button } from "../../components/Button.tsx";
import { ButtonLink } from "../../components/ButtonLink.tsx";
import { ConfirmButton } from "../../components/ConfirmButton.tsx";
import { EmptyState } from "../../components/EmptyState.tsx";
import { PageHeader } from "../../components/PageHeader.tsx";
import { TextField } from "../../components/TextField.tsx";
import { TimerIndicator } from "../../components/TimerIndicator.tsx";
import { TopicStudyCard } from "../../components/visual-lessons/TopicStudyCard.tsx";
import { getStudyCard } from "../../content/visual-lessons.ts";
import styles from "./design.module.css";

export const metadata: Metadata = { title: "Design" };
export const dynamic = "force-dynamic"; // the example timer needs the time of the request

async function exampleDelete() {
  "use server";
  return Promise.resolve("This is only an example, so nothing was deleted.");
}

/** Every shared component in one place, for checking changes. Development only. */
export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const exampleStart = new Date(new Date().getTime() - 754_000).toISOString();
  return (
    <>
      <PageHeader title="Design" action={<Button variant="primary">Log a problem</Button>} />
      <div className={styles.groups}>
        <section className={styles.group}>
          <h2 className={styles.heading}>Running timer</h2>
          <div className={styles.timer}>
            <TimerIndicator session={{ topicTitle: "Sliding window", startedAt: exampleStart }} />
          </div>
        </section>

        <section className={styles.group}>
          <h2 className={styles.heading}>Buttons</h2>
          <div className={styles.row}>
            <Button variant="primary">Save problem</Button>
            <Button>Cancel</Button>
            <Button variant="danger">Delete</Button>
            <Button disabled>Saving…</Button>
            <ButtonLink href="/problems">Link to a page</ButtonLink>
          </div>
          <ConfirmButton
            label="Delete problem"
            question="Delete this example?"
            action={exampleDelete}
          />
        </section>

        <section className={styles.group}>
          <h2 className={styles.heading}>Labels</h2>
          <div className={styles.row}>
            <Badge tone="ok">Easy</Badge>
            <Badge tone="warn">Medium</Badge>
            <Badge tone="bad">Hard</Badge>
            <Badge>Two pointers</Badge>
          </div>
        </section>

        <section className={styles.group}>
          <h2 className={styles.heading}>Fields</h2>
          <div className={styles.fields}>
            <TextField label="Title" name="title" placeholder="Two Sum" />
            <TextField label="Link" name="url" type="url" hint="Optional" />
            <TextField
              label="Date"
              name="date"
              defaultValue="2099-01-01"
              error="The date can't be in the future"
            />
          </div>
        </section>

        <section className={styles.group}>
          <h2 className={styles.heading}>Empty list</h2>
          <EmptyState title="No problems yet" action={<Button>Log your first problem</Button>}>
            Log the problems you solve to see which patterns you practice.
          </EmptyState>
        </section>

        <section className={styles.group}>
          <h2 className={styles.heading}>Visual lesson study card</h2>
          {(() => {
            const sample = getStudyCard(2, "two-pointers");
            return sample ? <TopicStudyCard card={sample} /> : null;
          })()}
        </section>
      </div>
    </>
  );
}
