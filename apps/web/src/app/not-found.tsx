import { ButtonLink } from "../components/ButtonLink.tsx";
import { EmptyState } from "../components/EmptyState.tsx";
import { PageHeader } from "../components/PageHeader.tsx";

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState
        title="There's nothing here"
        action={<ButtonLink href="/">Go to the dashboard</ButtonLink>}
      >
        It may have been deleted, or the link may be wrong.
      </EmptyState>
    </>
  );
}
