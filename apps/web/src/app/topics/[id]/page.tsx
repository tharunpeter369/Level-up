import {
  CurrentStudySessionSchema,
  StudySessionFormOptionsSchema,
  SyllabusResponseSchema,
  TopicDetailSchema,
} from "@skillforge/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "../../../components/Badge.tsx";
import { EmptyState } from "../../../components/EmptyState.tsx";
import { PageHeader } from "../../../components/PageHeader.tsx";
import {
  type PrerequisiteLink,
  TopicStudyCard,
} from "../../../components/visual-lessons/TopicStudyCard.tsx";
import { getStudyCard } from "../../../content/visual-lessons.ts";
import { callApi } from "../../../lib/api-client.ts";
import { dataOrErrorPage } from "../../../lib/page-data.ts";
import { DIFFICULTIES, formatDay } from "../../../lib/problem-text.ts";
import { formatDuration } from "../../../lib/session-text.ts";
import { SessionRow } from "../../sessions/SessionRow.tsx";
import sessionStyles from "../../sessions/sessions.module.css";
import styles from "../../syllabus/syllabus.module.css";
import { TopicStatusSelect } from "../../syllabus/TopicStatusSelect.tsx";
import { TopicNoteEditor } from "./TopicNoteEditor.tsx";
import { TopicTimerButton } from "./TopicTimerButton.tsx";

export const metadata: Metadata = { title: "Topic" };

export default async function TopicPage({ params }: PageProps<"/topics/[id]">) {
  const { id } = await params;
  const [topicResult, currentResult, optionsResult] = await Promise.all([
    callApi(TopicDetailSchema, `/topics/${encodeURIComponent(id)}`),
    callApi(CurrentStudySessionSchema, "/study-sessions/current"),
    callApi(StudySessionFormOptionsSchema, "/study-sessions/form-options"),
  ]);

  const topic = dataOrErrorPage(topicResult);
  const running = currentResult.ok ? currentResult.data.session : null;
  const { topics, today } = dataOrErrorPage(optionsResult);
  const studyCard = getStudyCard(topic.module.number, topic.slug);
  const prerequisiteLinks: PrerequisiteLink[] = [];
  if (studyCard?.prerequisites && studyCard.prerequisites.length > 0) {
    const syllabusResult = await callApi(SyllabusResponseSchema, "/syllabus");
    if (syllabusResult.ok) {
      const idByKey = new Map<string, string>();
      for (const mod of syllabusResult.data.modules) {
        for (const section of mod.sections) {
          for (const t of section.topics) {
            idByKey.set(`${String(mod.number)}:${t.slug}`, t.id);
          }
        }
      }
      for (const prereq of studyCard.prerequisites) {
        const prereqId = idByKey.get(`${String(prereq.moduleNumber)}:${prereq.slug}`);
        if (prereqId) {
          prerequisiteLinks.push({ href: `/topics/${prereqId}`, label: prereq.label });
        }
      }
    }
  }

  return (
    <div className={styles.stack}>
      <Link href="/syllabus" className={styles.back}>
        ← Syllabus
      </Link>

      <PageHeader title={topic.title} />

      <div className={styles.topicHeaderMeta}>
        <span className={styles.muted}>
          <Link href={`/modules/${topic.module.id}`} className={styles.doneWhenLink}>
            Module {String(topic.module.number)}
          </Link>{" "}
          · {topic.section.number} {topic.section.title}
        </span>
        <Badge tone={topic.tier === "core" ? "ok" : "neutral"}>
          {topic.tier === "core" ? "Core" : "Adv"}
        </Badge>
        <TopicStatusSelect
          key={`${topic.id}-${topic.status}`}
          topicId={topic.id}
          topicTitle={topic.title}
          initialStatus={topic.status}
        />
      </div>

      <TopicTimerButton topicId={topic.id} topicTitle={topic.title} running={running} />

      {studyCard ? <TopicStudyCard card={studyCard} prerequisiteLinks={prerequisiteLinks} /> : null}

      <TopicNoteEditor key={topic.id} topicId={topic.id} initialNote={topic.note} />

      <section className={styles.sectionBlock} aria-labelledby="sessions-heading">
        <h2 id="sessions-heading" className={styles.cardHeading}>
          Study sessions ({formatDuration(topic.totalStudyMinutes)} total)
        </h2>
        {topic.sessions.length === 0 ? (
          <EmptyState title="No sessions yet">
            Click &ldquo;Start timer&rdquo; above when you begin studying this topic.
          </EmptyState>
        ) : (
          <ul className={sessionStyles.list}>
            {topic.sessions.map((session) => (
              <SessionRow key={session.id} session={session} topics={topics} today={today} />
            ))}
          </ul>
        )}
      </section>

      <section className={styles.sectionBlock} aria-labelledby="problems-heading">
        <h2 id="problems-heading" className={styles.cardHeading}>
          Linked problems
        </h2>
        {topic.problems.length === 0 ? (
          <EmptyState title="No problems linked">
            Problems tagged with this topic as a pattern will appear here.
          </EmptyState>
        ) : (
          <ul className={styles.problemList}>
            {topic.problems.map((problem) => {
              const diff = DIFFICULTIES.find((d) => d.value === problem.difficulty);
              return (
                <li key={problem.id} className={styles.problemRow}>
                  <div className={styles.topicHeaderMeta}>
                    <Link href={`/problems/${problem.id}`} className={styles.topicLink}>
                      {problem.title}
                    </Link>
                    <Badge tone={diff?.tone}>{diff?.label}</Badge>
                  </div>
                  <div className={styles.problemMeta}>
                    {problem.lastSolvedWithoutHelp ? "Solved without help" : "Needed help"} ·{" "}
                    {formatDay(problem.lastAttemptedOn)}
                    {problem.attemptCount > 1
                      ? ` · ${String(problem.attemptCount)} attempts`
                      : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
