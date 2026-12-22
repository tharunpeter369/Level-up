import { ProblemDetailSchema, ProblemFormOptionsSchema } from "@skillforge/shared";
import type { Metadata } from "next";
import { PageHeader } from "../../../../components/PageHeader.tsx";
import { callApi } from "../../../../lib/api-client.ts";
import { dataOrErrorPage } from "../../../../lib/page-data.ts";
import { ProblemForm } from "../../ProblemForm.tsx";

export const metadata: Metadata = { title: "Edit problem" };

export default async function EditProblemPage({ params }: PageProps<"/problems/[id]/edit">) {
  const { id } = await params;
  const [options, problem] = await Promise.all([
    callApi(ProblemFormOptionsSchema, "/problems/form-options"),
    callApi(ProblemDetailSchema, `/problems/${encodeURIComponent(id)}`),
  ]);
  const { patterns, today } = dataOrErrorPage(options);
  return (
    <>
      <PageHeader title="Edit problem" />
      <ProblemForm
        mode="edit"
        patterns={patterns}
        today={today}
        problem={dataOrErrorPage(problem)}
      />
    </>
  );
}
