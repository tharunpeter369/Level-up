import { SyllabusQuerySchema, SyllabusResponseSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Badge } from "../../components/Badge.tsx";
import { Button } from "../../components/Button.tsx";
import { EmptyState } from "../../components/EmptyState.tsx";
import { PageHeader } from "../../components/PageHeader.tsx";
import { callApi } from "../../lib/api-client.ts";
import { dataOrErrorPage } from "../../lib/page-data.ts";
import { progressPercent, TIER_OPTIONS, TOPIC_STATUSES } from "../../lib/syllabus-text.ts";
import styles from "./syllabus.module.css";
import { SyllabusListState } from "./SyllabusListState.tsx";
import { TopicStatusSelect } from "./TopicStatusSelect.tsx";

export const metadata: Metadata = { title: "Syllabus" };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const FiltersSchema = {
  tier: SyllabusQuerySchema.shape.tier.catch(undefined),
  status: SyllabusQuerySchema.shape.status.catch(undefined),
};

export default async function SyllabusPage({ searchParams }: PageProps<"/syllabus">) {
  const params = await searchParams;
  const tier = FiltersSchema.tier.parse(first(params.tier));
  const status = FiltersSchema.status.parse(first(params.status));
  const isFiltered = tier !== undefined || status !== undefined;

  const { modules } = dataOrErrorPage(
    await callApi(SyllabusResponseSchema, "/syllabus", { query: { tier, status } }),
  );

  return (
    <div className={styles.stack}>
      <PageHeader title="Syllabus" />

      <Form action="/syllabus" className={styles.filters} key={`${tier ?? ""}-${status ?? ""}`}>
        <label className={styles.filter}>
          Tier
          <select name="tier" defaultValue={tier ?? ""}>
            <option value="">All tiers</option>
            {TIER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filter}>
          Status
          <select name="status" defaultValue={status ?? ""}>
            <option value="">Any status</option>
            {TOPIC_STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit">Filter</Button>
        {isFiltered ? (
          <Link href="/syllabus" className={styles.clearLink}>
            Show all
          </Link>
        ) : null}
      </Form>

      {modules.length === 0 ? (
        <EmptyState
          title={isFiltered ? "No topics match" : "No syllabus imported yet"}
          action={
            isFiltered ? (
              <Link href="/syllabus" className={styles.clearLink}>
                Show all
              </Link>
            ) : undefined
          }
        >
          {isFiltered
            ? "Try fewer filters."
            : "Run pnpm db:seed to import docs/top-1-percent-swe-syllabus.md."}
        </EmptyState>
      ) : (
        <SyllabusListState isFiltered={isFiltered} className={styles.modules}>
          {modules.map((mod) => {
            const pct = progressPercent(mod.core.done, mod.core.total);
            return (
              <details
                key={mod.id}
                data-module-id={mod.id}
                className={styles.module}
                open={isFiltered}
              >
                <summary className={styles.moduleSummary}>
                  <div className={styles.moduleTitleRow}>
                    <span className={styles.moduleNumber}>Module {String(mod.number)}</span>
                    <span className={styles.moduleTitle}>{mod.title}</span>
                  </div>
                  <div className={styles.moduleMeta}>
                    <div className={styles.progressWrap}>
                      <div className={styles.progressText}>
                        <span>
                          Core {String(mod.core.done)}/{String(mod.core.total)}
                        </span>
                        <span>
                          All {String(mod.all.done)}/{String(mod.all.total)}
                        </span>
                      </div>
                      <div
                        className={styles.progressBar}
                        role="progressbar"
                        aria-label={`Module ${String(mod.number)} Core progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                      >
                        <div className={styles.progressFill} style={{ width: `${String(pct)}%` }} />
                      </div>
                    </div>
                    {mod.doneWhen.total > 0 ? (
                      <span className={styles.muted}>
                        Checks {String(mod.doneWhen.done)}/{String(mod.doneWhen.total)}
                      </span>
                    ) : null}
                  </div>
                </summary>

                <div className={styles.sections}>
                  {mod.doneWhen.total > 0 ? (
                    <div>
                      <Link href={`/modules/${mod.id}`} className={styles.doneWhenLink}>
                        Done when checklist ({String(mod.doneWhen.done)}/
                        {String(mod.doneWhen.total)}) →
                      </Link>
                    </div>
                  ) : null}
                  {mod.sections.map((section) => (
                    <section key={section.id} aria-label={`${section.number} ${section.title}`}>
                      <h3 className={styles.sectionHeading}>
                        <span className={styles.sectionNumber}>{section.number}</span>
                        <span>{section.title}</span>
                      </h3>
                      <ul className={styles.topicList}>
                        {section.topics.map((topic) => (
                          <li key={topic.id} className={styles.topicRow}>
                            <Badge tone={topic.tier === "core" ? "ok" : "neutral"}>
                              {topic.tier === "core" ? "Core" : "Adv"}
                            </Badge>
                            <Link href={`/topics/${topic.id}`} className={styles.topicLink}>
                              {topic.title}
                            </Link>
                            <TopicStatusSelect
                              key={`${topic.id}-${topic.status}`}
                              topicId={topic.id}
                              topicTitle={topic.title}
                              initialStatus={topic.status}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              </details>
            );
          })}
        </SyllabusListState>
      )}
    </div>
  );
}
