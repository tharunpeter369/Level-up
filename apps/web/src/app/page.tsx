import type { Metadata } from "next";
import { EmptyState } from "../components/EmptyState.tsx";
import { PageHeader } from "../components/PageHeader.tsx";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <EmptyState title="Your dashboard is coming">
        It will show your progress in each module, the patterns you practice least, and your study
        hours this week.
      </EmptyState>
    </>
  );
}
