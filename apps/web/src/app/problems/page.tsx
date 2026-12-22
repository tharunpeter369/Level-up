import type { Metadata } from "next";
import { EmptyState } from "../../components/EmptyState.tsx";
import { PageHeader } from "../../components/PageHeader.tsx";

export const metadata: Metadata = { title: "Problems" };

export default function ProblemsPage() {
  return (
    <>
      <PageHeader title="Problems" />
      <EmptyState title="The problem log is next">
        Soon you can log each problem you solve, with its patterns and whether you needed help.
      </EmptyState>
    </>
  );
}
