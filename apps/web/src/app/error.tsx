"use client"; // Next.js requires error pages to be Client Components

import { Button } from "../components/Button.tsx";
import { EmptyState } from "../components/EmptyState.tsx";
import { PageHeader } from "../components/PageHeader.tsx";

/** Shown when a page can't load its data. The navigation around it keeps working. */
export default function ErrorPage() {
  return (
    <>
      <PageHeader title="This page couldn't load" />
      <EmptyState
        title="Something went wrong"
        action={
          <Button
            variant="primary"
            onClick={() => {
              window.location.reload();
            }}
          >
            Try again
          </Button>
        }
      >
        The API or the database may not be running. The bottom of the page shows their status.
      </EmptyState>
    </>
  );
}
