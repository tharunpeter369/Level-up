import { ProblemDetailSchema, ProblemFormOptionsSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import { PageHeader } from "../../../components/PageHeader.tsx";
import { callApi } from "../../../lib/api-client.ts";
import { dataOrErrorPage } from "../../../lib/page-data.ts";
import { ProblemForm } from "../ProblemForm.tsx";

export const metadata: Metadata = { title: "Log a problem" };

/** `/problems/new?again=<id>` starts with a known problem filled in, for another attempt. */
export default async function NewProblemPage({ searchParams }: PageProps<"/problems/new">) {
  const { again } = await searchParams;
  const { patterns, today } = dataOrErrorPage(
    await callApi(ProblemFormOptionsSchema, "/problems/form-options"),
  );
  const problem =
    typeof again === "string"
      ? dataOrErrorPage(
          await callApi(ProblemDetailSchema, `/problems/${encodeURIComponent(again)}`),
        )
      : null;
  return (
    <>
      <PageHeader title={problem ? "Log another attempt" : "Log a problem"} />
      <ProblemForm mode="log" patterns={patterns} today={today} problem={problem} />
    </>
  );
}
