import {
  CurrentStudySessionSchema,
  StudySessionFormOptionsSchema,
  StudySessionListQuerySchema,
  StudySessionListSchema,
} from "@skillforge/shared";
import type { Metadata } from "next";
import { ButtonLink } from "../../components/ButtonLink.tsx";
import { EmptyState } from "../../components/EmptyState.tsx";
import { PageHeader } from "../../components/PageHeader.tsx";
import { callApi } from "../../lib/api-client.ts";
import { dataOrErrorPage } from "../../lib/page-data.ts";
import { formatDuration, formatWeekRange } from "../../lib/session-text.ts";
import { ManualSessionForm } from "./ManualSessionForm.tsx";
import { SessionRow } from "./SessionRow.tsx";
import styles from "./sessions.module.css";
import { TimerPanel } from "./TimerPanel.tsx";

export const metadata: Metadata = { title: "Sessions" };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const BeforeWeekSchema = StudySessionListQuerySchema.shape.beforeWeek.catch(undefined);

export default async function SessionsPage({ searchParams }: PageProps<"/sessions">) {
  const params = await searchParams;
  const beforeWeek = BeforeWeekSchema.parse(first(params.beforeWeek));

  const [optionsResult, currentResult, listResult] = await Promise.all([
    callApi(StudySessionFormOptionsSchema, "/study-sessions/form-options"),
    callApi(CurrentStudySessionSchema, "/study-sessions/current"),
    callApi(StudySessionListSchema, "/study-sessions", { query: { beforeWeek } }),
  ]);

  const { topics, today } = dataOrErrorPage(optionsResult);
  const { session: running } = dataOrErrorPage(currentResult);
  const { weeks, nextBeforeWeek } = dataOrErrorPage(listResult);

  return (
    <div className={styles.stack}>
      <PageHeader title="Sessions" />

      <TimerPanel topics={topics} running={running} />

      <ManualSessionForm topics={topics} today={today} />

      {weeks.length === 0 ? (
        <EmptyState
          title={beforeWeek ? "No older sessions" : "No sessions logged yet"}
          action={beforeWeek ? <ButtonLink href="/sessions">Back to recent</ButtonLink> : undefined}
        >
          {beforeWeek
            ? "You've reached the beginning of your study history."
            : "Start the timer above, or log a past session manually."}
        </EmptyState>
      ) : (
        <div className={styles.weeks}>
          {weeks.map((week) => (
            <section key={week.weekStart} aria-label={`Week of ${week.weekStart}`}>
              <div className={styles.weekHeader}>
                <h2 className={styles.weekTitle}>{formatWeekRange(week.weekStart)}</h2>
                <span className={styles.weekTotal}>{formatDuration(week.totalMinutes)} total</span>
              </div>
              <ul className={styles.list}>
                {week.sessions.map((session) => (
                  <SessionRow key={session.id} session={session} topics={topics} today={today} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {nextBeforeWeek ? (
        <div className={styles.more}>
          <ButtonLink href={`/sessions?beforeWeek=${nextBeforeWeek}`}>Load older</ButtonLink>
        </div>
      ) : null}
    </div>
  );
}
