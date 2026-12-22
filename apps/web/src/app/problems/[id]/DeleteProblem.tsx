"use client";

import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { deleteProblem } from "../actions.ts";

export function DeleteProblem({ id }: { id: string }) {
  return (
    <ConfirmButton
      label="Delete problem"
      question="Delete this problem and all its attempts?"
      action={async () => (await deleteProblem(id)).message}
    />
  );
}
