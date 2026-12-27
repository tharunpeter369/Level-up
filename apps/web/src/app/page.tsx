import { DashboardResponseSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "../components/Badge.tsx";
import { ButtonLink } from "../components/ButtonLink.tsx";
import { PageHeader } from "../components/PageHeader.tsx";
import { callApi } from "../lib/api-client.ts";
import { barPercent, formatShortWeekLabel, soloPercent } from "../lib/dashboard-text.ts";
import { dataOrErrorPage } from "../lib/page-data.ts";
import { DIFFICULTIES, formatDay, shortPatternName } from "../lib/problem-text.ts";
import { formatDuration, formatWeekRange } from "../lib/session-text.ts";
import { progressPercent } from "../lib/syllabus-text.ts";
import styles from "./dashboard.module.css";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = dataOrErrorPage(await callApi(DashboardResponseSchema, "/me/dashboard"));

  const corePct = progressPercent(data.summary.totalCoreDone, data.summary.totalCore);
  const allPct = progressPercent(data.summary.totalTopicsDone, data.summary.totalTopics);
  const maxWeekMinutes = Math.max(0, ...data.weeklyStudy.map((week) => week.minutes));
  const maxPatternCount = Math.max(0, ...data.patterns.map((pattern) => pattern.problemCount));
  const hasAnyStudy = data.weeklyStudy.some((week) => week.minutes > 0);
  const awaitingSql =
    data.modules.length === 0 &&
    data.patterns.length === 0 &&
    !hasAnyStudy &&
    data.recentActivity.length === 0;

  return (
    <div className={styles.stack}>
      <PageHeader
        title="Dashboard"
        action={
          <ButtonLink href="/problems/new" variant="primary">
            Log problem
          </ButtonLink>
        }
      />

      {awaitingSql ? (
        <div className={styles.notice} role="status">
          <span>
            Dashboard UI is ready. Add the 4 analytics SQL queries in learning mode (Issue #22) to
            populate live metrics.
          </span>
          <code className={styles.noticeCode}>
            apps/api/src/modules/dashboard/dashboard.repository.ts
          </code>
        </div>
      ) : null}

      <section className={styles.kpiGrid} aria-label="Summary">
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Core syllabus</span>
          <span className={styles.kpiValue}>{String(corePct)}%</span>
          <span className={styles.kpiMeta}>
            {String(data.summary.totalCoreDone)}/{String(data.summary.totalCore)} topics
          </span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>All topics</span>
          <span className={styles.kpiValue}>{String(allPct)}%</span>
          <span className={styles.kpiMeta}>
            {String(data.summary.totalTopicsDone)}/{String(data.summary.totalTopics)} done
          </span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Study this week</span>
          <span className={styles.kpiValue}>
            {formatDuration(data.summary.studyMinutesThisWeek)}
          </span>
          <span className={styles.kpiMeta}>Mon – {formatDay(data.today)}</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Pattern logs</span>
          <span className={styles.kpiValue}>{String(data.summary.totalProblems)}</span>
          <span className={styles.kpiMeta}>{String(data.patterns.length)} patterns tracked</span>
        </div>
      </section>

      <div className={styles.grid}>
        <section className={styles.widget} aria-labelledby="dash-modules">
          <div className={styles.widgetHeader}>
            <h2 id="dash-modules" className={styles.widgetTitle}>
              Progress per module
            </h2>
            <Link href="/syllabus" className={styles.widgetLink}>
              Open syllabus →
            </Link>
          </div>
          {data.modules.length === 0 ? (
            <div className={styles.emptyInline}>
              <p>No module progress yet.</p>
              <Link href="/syllabus" className={styles.emptyAction}>
                Browse the syllabus →
              </Link>
            </div>
          ) : (
            <ul className={styles.moduleList}>
              {data.modules.map((mod) => {
                const pct = progressPercent(mod.core.done, mod.core.total);
                return (
                  <li key={mod.id} className={styles.moduleItem}>
                    <div className={styles.moduleRowTop}>
                      <Link href={`/modules/${mod.id}`} className={styles.moduleLink}>
                        Module {String(mod.number)}: {mod.title}
                      </Link>
                      <span className={styles.moduleCounts}>
                        Core {String(mod.core.done)}/{String(mod.core.total)} · All{" "}
                        {String(mod.all.done)}/{String(mod.all.total)}
                      </span>
                    </div>
                    <div
                      className={styles.track}
                      role="progressbar"
                      aria-label={`Module ${String(mod.number)} Core progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={pct}
                    >
                      <div className={styles.fillPrimary} style={{ width: `${String(pct)}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={styles.widget} aria-labelledby="dash-study">
          <div className={styles.widgetHeader}>
            <h2 id="dash-study" className={styles.widgetTitle}>
              Study time (last 5 weeks)
            </h2>
            <Link href="/sessions" className={styles.widgetLink}>
              View sessions →
            </Link>
          </div>
          {!hasAnyStudy ? (
            <div className={styles.emptyInline}>
              <p>No study sessions logged in the last 5 weeks yet.</p>
              <Link href="/sessions" className={styles.emptyAction}>
                Start a study session →
              </Link>
            </div>
          ) : (
            <div className={styles.weekChart} role="img" aria-label="Weekly study hours chart">
              {data.weeklyStudy.map((week) => {
                const pct = barPercent(week.minutes, maxWeekMinutes);
                return (
                  <div
                    key={week.weekStart}
                    className={styles.weekCol}
                    title={`${formatWeekRange(week.weekStart)}: ${formatDuration(week.minutes)}`}
                  >
                    <span className={styles.weekDuration}>{formatDuration(week.minutes)}</span>
                    <div className={styles.weekBarSlot}>
                      <div
                        className={styles.weekBar}
                        data-current={week.isCurrentWeek ? "true" : undefined}
                        style={{ height: `${String(pct)}%` }}
                      />
                    </div>
                    <div className={styles.weekLabelGroup}>
                      <span className={styles.weekLabel}>
                        {formatShortWeekLabel(week.weekStart)}
                      </span>
                      {week.isCurrentWeek ? (
                        <span className={styles.weekCurrentTag}>This wk</span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.widget} aria-labelledby="dash-patterns">
          <div className={styles.widgetHeader}>
            <h2 id="dash-patterns" className={styles.widgetTitle}>
              Problems per pattern
            </h2>
            <Link href="/problems" className={styles.widgetLink}>
              View problems →
            </Link>
          </div>
          {data.patterns.length === 0 ? (
            <div className={styles.emptyInline}>
              <p>No problems logged yet.</p>
              <Link href="/problems/new" className={styles.emptyAction}>
                Log your first problem →
              </Link>
            </div>
          ) : (
            <ul className={styles.patternList}>
              {data.patterns.map((pattern) => {
                const barPct = barPercent(pattern.problemCount, maxPatternCount);
                const soloPct = soloPercent(pattern.solvedWithoutHelpCount, pattern.problemCount);
                return (
                  <li key={pattern.id} className={styles.patternItem}>
                    <div className={styles.patternTop}>
                      <Link
                        href={`/problems?patternId=${pattern.id}`}
                        className={styles.patternLink}
                      >
                        {shortPatternName(pattern.title)}
                      </Link>
                      <span className={styles.patternMeta}>
                        {pattern.problemCount === 0 ? (
                          <Badge tone="warn">0 · Untouched</Badge>
                        ) : (
                          <>
                            <span>{String(pattern.problemCount)}</span>
                            <span>· {String(soloPct)}% solo</span>
                          </>
                        )}
                      </span>
                    </div>
                    <div className={styles.patternTrack} aria-hidden="true">
                      <div className={styles.patternFill} style={{ width: `${String(barPct)}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={styles.widget} aria-labelledby="dash-activity">
          <div className={styles.widgetHeader}>
            <h2 id="dash-activity" className={styles.widgetTitle}>
              Recent activity
            </h2>
            <Link href="/sessions" className={styles.widgetLink}>
              Sessions →
            </Link>
          </div>
          {data.recentActivity.length === 0 ? (
            <div className={styles.emptyInline}>
              <p>No recent problems or sessions yet.</p>
              <Link href="/problems/new" className={styles.emptyAction}>
                Log your first problem →
              </Link>
            </div>
          ) : (
            <ul className={styles.activityList}>
              {data.recentActivity.map((item) => {
                if (item.kind === "problem") {
                  const diff = DIFFICULTIES.find((d) => d.value === item.difficulty);
                  return (
                    <li key={`problem-${item.id}`} className={styles.activityRow}>
                      <Badge tone={diff?.tone ?? "neutral"}>{diff?.label ?? item.difficulty}</Badge>
                      <Link href={`/problems/${item.id}`} className={styles.activityLink}>
                        {item.title}
                      </Link>
                      <span className={styles.activityMeta}>
                        {item.solvedWithoutHelp ? "Solo · " : ""}
                        {formatDay(item.localDate)}
                      </span>
                    </li>
                  );
                }
                return (
                  <li key={`session-${item.id}`} className={styles.activityRow}>
                    <Badge tone="neutral">Session</Badge>
                    <Link href={`/topics/${item.topicId}`} className={styles.activityLink}>
                      {item.topicTitle}
                    </Link>
                    <span className={styles.activityMeta}>
                      {formatDuration(item.minutes)} · {formatDay(item.localDate)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
