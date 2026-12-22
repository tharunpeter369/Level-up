import type { Metadata } from "next";
import { EmptyState } from "../../components/EmptyState.tsx";
import { PageHeader } from "../../components/PageHeader.tsx";

export const metadata: Metadata = { title: "Sessions" };

export default function SessionsPage() {
  return (
    <>
      <PageHeader title="Sessions" />
      <EmptyState title="Study sessions are coming">
        You will start a timer on any topic, or add time you already studied.
      </EmptyState>
    </>
  );
}
