"use client";

import { useState, useTransition } from "react";
import { Button } from "./Button.tsx";
import styles from "./ConfirmButton.module.css";

/** A delete button that asks first, in place. `action` returns an error message, or null. */
export function ConfirmButton({
  label,
  question,
  action,
}: {
  label: string;
  question: string;
  action: () => Promise<string | null>;
}) {
  const [isAsking, setIsAsking] = useState(false);
  const [wasKept, setWasKept] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isAsking) {
    return (
      <Button
        autoFocus={wasKept} // "Keep" is gone now, so keyboard focus comes back here
        onClick={() => {
          setIsAsking(true);
        }}
      >
        {label}
      </Button>
    );
  }
  return (
    <div className={styles.confirm} role="group" aria-label={question}>
      <span>{question}</span>
      <Button
        variant="danger"
        disabled={isPending}
        onClick={() => {
          startTransition(async () => {
            setError(await action());
          });
        }}
      >
        {isPending ? "Deleting…" : "Delete"}
      </Button>
      {/* Focus moves to the safe choice, so Enter never deletes by accident. */}
      <Button
        autoFocus
        disabled={isPending}
        onClick={() => {
          setIsAsking(false);
          setWasKept(true);
          setError(null);
        }}
      >
        Keep
      </Button>
      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
