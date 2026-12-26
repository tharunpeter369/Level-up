"use client";

import type { Attempt } from "@skillforge/shared";
import { useState, useTransition } from "react";
import { Button } from "../../../components/Button.tsx";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { TextField } from "../../../components/TextField.tsx";
import type { ApiFailure } from "../../../lib/api-client.ts";
import { errorsByField, formatDay } from "../../../lib/problem-text.ts";
import { deleteAttempt, updateAttempt } from "../actions.ts";
import formStyles from "../ProblemForm.module.css";
import styles from "../problems.module.css";

/** One attempt, which turns into a small form when you edit it. */
export function AttemptRow({
  attempt,
  today,
  isOnly,
}: {
  attempt: Attempt;
  today: string;
  /** Deleting the only attempt deletes the problem (PROB-4), so the question says so. */
  isOnly: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [attemptedOn, setAttemptedOn] = useState(attempt.attemptedOn);
  const [solvedWithoutHelp, setSolvedWithoutHelp] = useState(attempt.solvedWithoutHelp);
  const [failure, setFailure] = useState<ApiFailure | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isEditing) {
    return (
      <li className={styles.item}>
        <div className={styles.attemptMain}>
          <div className={styles.attemptDate}>{formatDay(attempt.attemptedOn)}</div>
          <div className={styles.result} data-tone={attempt.solvedWithoutHelp ? "ok" : "warn"}>
            <span className={styles.resultDot} aria-hidden="true" />
            {attempt.solvedWithoutHelp ? "Solved without help" : "Needed help"}
          </div>
        </div>
        <div className={styles.actions}>
          <Button
            onClick={() => {
              setAttemptedOn(attempt.attemptedOn);
              setSolvedWithoutHelp(attempt.solvedWithoutHelp);
              setFailure(null);
              setIsEditing(true);
            }}
          >
            Edit
          </Button>
          <ConfirmButton
            label="Delete"
            question={isOnly ? "Delete the attempt and this problem?" : "Delete this attempt?"}
            action={async () => (await deleteAttempt(attempt.id))?.message ?? null}
          />
        </div>
      </li>
    );
  }

  return (
    <li className={styles.item}>
      <form
        noValidate
        className={formStyles.attempt}
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const problem = await updateAttempt(attempt.id, { attemptedOn, solvedWithoutHelp });
            setFailure(problem);
            if (!problem) setIsEditing(false);
          });
        }}
      >
        <TextField
          label="Date"
          type="date"
          autoFocus
          max={today}
          value={attemptedOn}
          error={
            failure ? (errorsByField(failure.details).attemptedOn ?? failure.message) : undefined
          }
          onChange={(event) => {
            setAttemptedOn(event.target.value);
          }}
        />
        <label className={formStyles.choice}>
          <input
            type="checkbox"
            checked={solvedWithoutHelp}
            onChange={(event) => {
              setSolvedWithoutHelp(event.target.checked);
            }}
          />
          Solved without help
        </label>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Saving…" : "Save"}
        </Button>
        <Button
          onClick={() => {
            setIsEditing(false);
          }}
        >
          Cancel
        </Button>
      </form>
    </li>
  );
}
