import {
  ProblemFormOptionsSchema,
  ProblemListQuerySchema,
  ProblemListSchema,
} from "@skillforge/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "../../components/ButtonLink.tsx";
import { EmptyState } from "../../components/EmptyState.tsx";
import { PageHeader } from "../../components/PageHeader.tsx";
import { callApi } from "../../lib/api-client.ts";
import { dataOrErrorPage } from "../../lib/page-data.ts";
import { formatDay } from "../../lib/problem-text.ts";
import { ProblemFilters, type FilterValues } from "./ProblemFilters.tsx";
import { ProblemLabels } from "./ProblemLabels.tsx";
import styles from "./problems.module.css";

export const metadata: Metadata = { title: "Problems" };

/** A URL can repeat a parameter (?a=1&a=2); the first one counts. */
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Filters come from the address bar, so anything can be in there: invalid ones are ignored. */
const FiltersSchema = {
  pattern: ProblemListQuerySchema.shape.patternId.catch(undefined),
  difficulty: ProblemListQuerySchema.shape.difficulty.catch(undefined),
  solved: ProblemListQuerySchema.shape.solvedWithoutHelp.catch(undefined),
};

export default async function ProblemsPage({ searchParams }: PageProps<"/problems">) {
  const params = await searchParams;
  const filters: FilterValues = {
    pattern: FiltersSchema.pattern.parse(first(params.pattern)),
    difficulty: FiltersSchema.difficulty.parse(first(params.difficulty)),
    solved: FiltersSchema.solved.parse(first(params.solved)),
  };

  // Both at once: neither needs the other's answer.
  const [options, list] = await Promise.all([
    callApi(ProblemFormOptionsSchema, "/problems/form-options"),
    callApi(ProblemListSchema, "/problems", {
      query: {
        patternId: filters.pattern,
        difficulty: filters.difficulty,
        solvedWithoutHelp: filters.solved,
        cursor: first(params.cursor),
      },
    }),
  ]);
  const { patterns } = dataOrErrorPage(options);
  const { items, nextCursor } = dataOrErrorPage(list);
  const isFiltered = Object.values(filters).some(Boolean);
  const isFirstPage = params.cursor === undefined;

  if (items.length === 0 && !isFiltered && isFirstPage) {
    return (
      <>
        <PageHeader title="Problems" />
        <EmptyState
          title="No problems yet"
          action={
            <ButtonLink href="/problems/new" variant="primary">
              Log your first problem
            </ButtonLink>
          }
        >
          Log the problems you solve to see which patterns you practice, and which you avoid.
        </EmptyState>
      </>
    );
  }

  const nextPage = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, cursor: nextCursor ?? "" })) {
    if (value) nextPage.set(key, value);
  }

  return (
    <>
      <PageHeader
        title="Problems"
        action={
          <ButtonLink href="/problems/new" variant="primary">
            Log a problem
          </ButtonLink>
        }
      />
      {/* The key resets the menus when the filters change through a link. */}
      <ProblemFilters key={JSON.stringify(filters)} patterns={patterns} values={filters} />

      {items.length === 0 ? (
        <EmptyState
          title={isFirstPage ? "No problems match" : "No older problems"}
          action={<ButtonLink href="/problems">Show all</ButtonLink>}
        >
          {isFirstPage
            ? "Try fewer filters."
            : "They may have been deleted since you opened the list."}
        </EmptyState>
      ) : (
        <>
          <div className={styles.metaRow}>
            <span>
              {String(items.length)} {items.length === 1 ? "problem" : "problems"} · newest first
            </span>
          </div>
          <ul className={styles.list}>
            {items.map((problem) => (
              <li key={problem.id} className={styles.item}>
                <div className={styles.main}>
                  <Link href={`/problems/${problem.id}`} className={styles.title}>
                    {problem.title}
                  </Link>
                  <ProblemLabels difficulty={problem.difficulty} patterns={problem.patterns} />
                </div>
                <div className={styles.latest}>
                  <div
                    className={styles.result}
                    data-tone={problem.lastSolvedWithoutHelp ? "ok" : "warn"}
                  >
                    <span className={styles.resultDot} aria-hidden="true" />
                    {problem.lastSolvedWithoutHelp ? "Solved without help" : "Needed help"}
                  </div>
                  <span>
                    {formatDay(problem.lastAttemptedOn)}
                    {problem.attemptCount > 1
                      ? ` · ${String(problem.attemptCount)} attempts`
                      : null}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {nextCursor ? (
        <div className={styles.more}>
          <ButtonLink href={`/problems?${nextPage.toString()}`}>Older problems</ButtonLink>
        </div>
      ) : null}
    </>
  );
}
