"use client";

import type { AttemptFields, Difficulty, Pattern, ProblemDetail } from "@skillforge/shared";
import { useId, useRef, useState, useTransition } from "react";
import { Button } from "../../components/Button.tsx";
import { ButtonLink } from "../../components/ButtonLink.tsx";
import { TextField } from "../../components/TextField.tsx";
import fieldStyles from "../../components/TextField.module.css";
import type { ApiFailure } from "../../lib/api-client.ts";
import {
  BLANK_PROBLEM,
  prefill,
  typedIdentity,
  type PrefillState,
  type ProblemValues,
} from "../../lib/problem-prefill.ts";
import { DIFFICULTIES, errorsByField } from "../../lib/problem-text.ts";
import { findLoggedProblem, logProblem, updateProblem } from "./actions.ts";
import { PatternPicker } from "./PatternPicker.tsx";
import styles from "./ProblemForm.module.css";

const SUMMARY_LIMIT = 280;

/** The stored problem's fields. Archived patterns are dropped: they can't be chosen anymore. */
function valuesFrom(problem: ProblemDetail, patterns: Pattern[]): ProblemValues {
  return {
    url: problem.url ?? "",
    title: problem.title,
    difficulty: problem.difficulty,
    patternIds: problem.patterns.map((p) => p.id).filter((id) => patterns.some((p) => p.id === id)),
    summary: problem.summary ?? "",
  };
}

/** Starting from a known problem: its link (or title) counts as typed, the rest as filled in. */
function startFrom(problem: ProblemDetail, patterns: Pattern[]): PrefillState {
  const stored = valuesFrom(problem, patterns);
  const typed = stored.url ? { url: stored.url } : { title: stored.title };
  return prefill({ values: { ...BLANK_PROBLEM, ...typed }, filled: {} }, stored);
}

const identityKey = (form: PrefillState) => JSON.stringify(typedIdentity(form));

/** A problem to show above the buttons that isn't about one field. */
const formFailure = (message: string): ApiFailure => ({ status: 0, message, details: [] });

/** Logs an attempt ("log"), or changes the problem's own fields ("edit"). */
export function ProblemForm({
  mode,
  patterns,
  today,
  problem = null,
}: {
  mode: "log" | "edit";
  patterns: Pattern[];
  today: string;
  problem?: ProblemDetail | null;
}) {
  const [form, setForm] = useState<PrefillState>(
    problem ? startFrom(problem, patterns) : { values: BLANK_PROBLEM, filled: {} },
  );
  const { values } = form;
  const [attempt, setAttempt] = useState<AttemptFields>({
    attemptedOn: today,
    solvedWithoutHelp: false,
  });
  const [known, setKnown] = useState(problem);
  const [failure, setFailure] = useState<ApiFailure | null>(null);
  const [isPending, startTransition] = useTransition();
  const latestLookUp = useRef(0);
  /** The link and title that the form's details belong to. */
  const checkedFor = useRef(identityKey(form));
  const summaryId = useId();
  const errors = errorsByField(failure?.details ?? []);
  const keepsStoredSummary =
    mode === "log" && Boolean(known?.summary) && values.summary.trim() === "";

  function change(changes: Partial<ProblemValues>) {
    setForm((current) => ({ ...current, values: { ...current.values, ...changes } }));
  }

  /**
   * Already logged? Then fill in what you didn't type. Runs after leaving the link or title, and
   * tells `save` whether that changed any field.
   */
  async function lookUp(): Promise<"unchanged" | "changed" | "failed"> {
    const { url, title } = typedIdentity(form);
    const lookUpNumber = ++latestLookUp.current;
    const found = url || title ? await findLoggedProblem(url, title) : null;
    if (lookUpNumber !== latestLookUp.current) return "changed"; // a newer lookup has started since
    if (found === undefined) return "failed";
    const stored = found && valuesFrom(found, patterns);
    checkedFor.current = identityKey(form);
    setKnown(found);
    setForm((current) => prefill(current, stored));
    const isUnchanged = JSON.stringify(prefill(form, stored).values) === JSON.stringify(values);
    return isUnchanged ? "unchanged" : "changed";
  }

  function lookUpOnBlur() {
    if (mode === "log") void lookUp();
  }

  function save() {
    startTransition(async () => {
      // Enter saves without leaving the field, so the details can still be another problem's.
      if (mode === "log" && identityKey(form) !== checkedFor.current) {
        const result = await lookUp();
        if (result !== "unchanged") {
          setFailure(
            formFailure(
              result === "changed"
                ? "Some fields changed to match this link or title. Check them, then save again."
                : "Couldn't check whether this problem is already logged. Try again.",
            ),
          );
          return;
        }
      }
      const fields = {
        title: values.title,
        url: values.url.trim() || null,
        // An empty choice goes to the API too: it answers with the message for this field.
        difficulty: values.difficulty as Difficulty,
        patternIds: values.patternIds,
        summary: values.summary.trim() || null,
      };
      setFailure(
        mode === "edit" && problem
          ? await updateProblem(problem.id, fields)
          : await logProblem({ ...fields, ...attempt }),
      );
    });
  }

  return (
    <form
      noValidate // our own messages, next to each field
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <TextField
        label="Link"
        type="url"
        hint="Optional. Paste it from LeetCode or any other site."
        placeholder="https://leetcode.com/problems/two-sum"
        autoFocus={mode === "log" && !problem}
        value={values.url}
        error={errors.url}
        onChange={(event) => {
          change({ url: event.target.value });
        }}
        onBlur={lookUpOnBlur}
      />
      <TextField
        label="Title"
        value={values.title}
        error={errors.title}
        onChange={(event) => {
          change({ title: event.target.value });
        }}
        onBlur={lookUpOnBlur}
      />

      {mode === "log" && known ? (
        <p role="status" className={styles.notice}>
          You logged this{" "}
          {known.attempts.length === 1 ? "once" : `${String(known.attempts.length)} times`} before.
          Saving adds another attempt.
        </p>
      ) : null}

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Difficulty</legend>
        <div className={styles.choices}>
          {DIFFICULTIES.map(({ value, label }) => (
            <label key={value} className={styles.choice}>
              <input
                type="radio"
                name="difficulty"
                checked={values.difficulty === value}
                onChange={() => {
                  change({ difficulty: value });
                }}
              />
              {label}
            </label>
          ))}
        </div>
        {errors.difficulty ? (
          <p className={styles.message} data-error>
            {errors.difficulty}
          </p>
        ) : null}
      </fieldset>

      <PatternPicker
        patterns={patterns}
        selected={values.patternIds}
        error={errors.patternIds}
        onChange={(patternIds) => {
          change({ patternIds });
        }}
      />

      {mode === "log" ? (
        <div className={styles.attempt}>
          <TextField
            label="Date"
            type="date"
            max={today}
            value={attempt.attemptedOn}
            error={errors.attemptedOn}
            onChange={(event) => {
              setAttempt({ ...attempt, attemptedOn: event.target.value });
            }}
          />
          <label className={styles.choice}>
            <input
              type="checkbox"
              checked={attempt.solvedWithoutHelp}
              onChange={(event) => {
                setAttempt({ ...attempt, solvedWithoutHelp: event.target.checked });
              }}
            />
            Solved without help
          </label>
        </div>
      ) : null}

      <div className={fieldStyles.field}>
        <label htmlFor={summaryId} className={fieldStyles.label}>
          Key idea
        </label>
        <textarea
          id={summaryId}
          className={fieldStyles.input}
          placeholder="Store each number's index in a map, then look up the complement."
          maxLength={SUMMARY_LIMIT}
          aria-describedby={`${summaryId}-hint`}
          value={values.summary}
          onChange={(event) => {
            change({ summary: event.target.value });
          }}
        />
        <p id={`${summaryId}-hint`} className={fieldStyles.message}>
          {keepsStoredSummary
            ? "Leave this blank to keep the saved key idea. To remove it, edit the problem."
            : `Optional, in your own words. ${String(SUMMARY_LIMIT - values.summary.length)} characters left.`}
        </p>
      </div>

      {failure ? (
        <p role="alert" className={styles.failure}>
          {failure.details.length > 0 ? "Check the marked fields." : failure.message}
        </p>
      ) : null}

      <div className={styles.buttons}>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Saving…" : mode === "edit" ? "Save changes" : "Save problem"}
        </Button>
        <ButtonLink href={problem ? `/problems/${problem.id}` : "/problems"}>Cancel</ButtonLink>
      </div>
    </form>
  );
}
