import { ProblemDetailSchema, ProblemFormOptionsSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "../../../components/ButtonLink.tsx";
import { PageHeader } from "../../../components/PageHeader.tsx";
import { callApi } from "../../../lib/api-client.ts";
import { dataOrErrorPage } from "../../../lib/page-data.ts";
import { ProblemLabels } from "../ProblemLabels.tsx";
import styles from "../problems.module.css";
import { AttemptRow } from "./AttemptRow.tsx";
import { DeleteProblem } from "./DeleteProblem.tsx";

export const metadata: Metadata = { title: "Problem" };

export default async function ProblemPage({ params }: PageProps<"/problems/[id]">) {
  const { id } = await params;
  const [options, detail] = await Promise.all([
    callApi(ProblemFormOptionsSchema, "/problems/form-options"),
    callApi(ProblemDetailSchema, `/problems/${encodeURIComponent(id)}`),
  ]);
  const problem = dataOrErrorPage(detail);
  const { today } = dataOrErrorPage(options);

  return (
    <>
      <Link href="/problems" className={styles.back}>
        ← Problems
      </Link>
      <PageHeader
        title={problem.title}
        action={
          <ButtonLink href={`/problems/new?again=${problem.id}`} variant="primary">
            Log another attempt
          </ButtonLink>
        }
      />
      <div className={styles.detail}>
        <ProblemLabels difficulty={problem.difficulty} patterns={problem.patterns} />
        {problem.url ? (
          <a href={problem.url} target="_blank" rel="noreferrer" className={styles.link}>
            {problem.url}
          </a>
        ) : null}
        {problem.summary ? <p className={styles.summary}>{problem.summary}</p> : null}

        <section aria-labelledby="attempts">
          <h2 id="attempts" className={styles.heading}>
            Attempts
          </h2>
          <ul className={styles.list}>
            {problem.attempts.map((attempt) => (
              <AttemptRow
                key={attempt.id}
                attempt={attempt}
                today={today}
                isOnly={problem.attempts.length === 1}
              />
            ))}
          </ul>
        </section>

        <div className={styles.actions}>
          <ButtonLink href={`/problems/${problem.id}/edit`}>Edit problem</ButtonLink>
          <DeleteProblem id={problem.id} />
        </div>
      </div>
    </>
  );
}
