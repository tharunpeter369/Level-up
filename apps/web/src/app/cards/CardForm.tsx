"use client";

import {
  CardFieldsSchema,
  MAX_CARD_BACK_LENGTH,
  MAX_CARD_FRONT_LENGTH,
  type CardFields,
  type ManualCardType,
  type StudyTopicOption,
} from "@skillforge/shared";
import { useId, useState, useTransition } from "react";
import { Button } from "../../components/Button.tsx";
import { ButtonLink } from "../../components/ButtonLink.tsx";
import type { ApiFailure } from "../../lib/api-client.ts";
import { cardFieldErrors, MANUAL_CARD_TYPES } from "../../lib/card-text.ts";
import { TopicPicker } from "../sessions/TopicPicker.tsx";
import { TopicNotePreview } from "../topics/[id]/TopicNotePreview.tsx";
import styles from "./cards.module.css";

interface CardFormProps {
  topics: StudyTopicOption[];
  initialValues?: Partial<CardFields>;
  submitLabel: string;
  cancelHref: string;
  action: (fields: CardFields) => Promise<ApiFailure>;
}

export function CardForm({
  topics,
  initialValues,
  submitLabel,
  cancelHref,
  action,
}: CardFormProps) {
  const [topicId, setTopicId] = useState(initialValues?.topicId ?? "");
  const [type, setType] = useState<ManualCardType>(initialValues?.type ?? "concept");
  const [front, setFront] = useState(initialValues?.front ?? "");
  const [back, setBack] = useState(initialValues?.back ?? "");
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const typeId = useId();
  const frontId = useId();
  const backId = useId();

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    const parsed = CardFieldsSchema.safeParse({ topicId, type, front, back });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    startTransition(async () => {
      const failure = await action(parsed.data);
      const mapped = cardFieldErrors(failure.details);
      if (Object.keys(mapped).length > 0) setErrors(mapped);
      else setFormError(failure.message);
    });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError ? (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      ) : null}

      <TopicPicker
        label="Topic"
        topics={topics}
        value={topicId}
        onChange={(next) => {
          setTopicId(next);
        }}
        error={errors.topicId}
      />

      <div className={styles.field}>
        <label htmlFor={typeId} className={styles.label}>
          Card type
        </label>
        <select
          id={typeId}
          className={styles.select}
          value={type}
          onChange={(event) => {
            const match = MANUAL_CARD_TYPES.find((entry) => entry.value === event.target.value);
            if (match) setType(match.value);
          }}
        >
          {MANUAL_CARD_TYPES.map((entry) => (
            <option key={entry.value} value={entry.value}>
              {entry.label}
            </option>
          ))}
        </select>
        {errors.type ? <p className={styles.error}>{errors.type}</p> : null}
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor={frontId} className={styles.label}>
            Front (Markdown)
          </label>
          <button
            type="button"
            className={styles.modeToggle}
            aria-pressed={preview}
            onClick={() => {
              setPreview((current) => !current);
            }}
          >
            {preview ? "Back to Edit" : "Preview Markdown"}
          </button>
        </div>

        {preview ? (
          <div className={styles.previewBox}>
            {front.trim() === "" ? (
              <span className={styles.previewEmpty}>Nothing on the front yet.</span>
            ) : (
              <TopicNotePreview markdown={front} />
            )}
          </div>
        ) : (
          <textarea
            id={frontId}
            className={styles.textarea}
            maxLength={MAX_CARD_FRONT_LENGTH}
            value={front}
            placeholder="e.g. When do inward two pointers fail?"
            onChange={(event) => {
              setFront(event.target.value);
            }}
          />
        )}
        {errors.front ? <p className={styles.error}>{errors.front}</p> : null}
      </div>

      <div className={styles.field}>
        <label htmlFor={backId} className={styles.label}>
          Back (Markdown)
        </label>
        {preview ? (
          <div className={styles.previewBox}>
            {back.trim() === "" ? (
              <span className={styles.previewEmpty}>Nothing on the back yet.</span>
            ) : (
              <TopicNotePreview markdown={back} />
            )}
          </div>
        ) : (
          <textarea
            id={backId}
            className={styles.textarea}
            maxLength={MAX_CARD_BACK_LENGTH}
            value={back}
            placeholder="Answer in your own words. Code blocks and lists are supported."
            onChange={(event) => {
              setBack(event.target.value);
            }}
          />
        )}
        <span className={styles.hint}>
          Raw HTML is shown as plain text (safe Markdown preview).
        </span>
        {errors.back ? <p className={styles.error}>{errors.back}</p> : null}
      </div>

      <div className={styles.actions}>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
        <ButtonLink href={cancelHref}>Cancel</ButtonLink>
      </div>
    </form>
  );
}
