import type { Metadata } from "next";
import { EmptyState } from "../../components/EmptyState.tsx";
import { PageHeader } from "../../components/PageHeader.tsx";

export const metadata: Metadata = { title: "Syllabus" };

export default function SyllabusPage() {
  return (
    <>
      <PageHeader title="Syllabus" />
      <EmptyState title="Your syllabus is imported">
        The pages to browse topics and track your progress are coming soon.
      </EmptyState>
    </>
  );
}
