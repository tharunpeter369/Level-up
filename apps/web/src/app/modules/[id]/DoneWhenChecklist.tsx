"use client";

import type { DoneWhenItem } from "@skillforge/shared";
import { useState, useTransition } from "react";
import { formatDay } from "../../../lib/problem-text.ts";
import { setDoneWhenCheck } from "../../syllabus/actions.ts";
import styles from "../../syllabus/syllabus.module.css";

export function DoneWhenChecklist({
  moduleId,
  initialItems,
}: {
  moduleId: string;
  initialItems: DoneWhenItem[];
}) {
  const [items, setItems] = useState(initialItems);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className={styles.stack}>
      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
      <ul className={styles.checkList}>
        {items.map((item) => {
          const isChecked = item.passedAt !== null;
          return (
            <li key={item.id} className={styles.checkItem}>
              <label className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={isPending}
                  onChange={(event) => {
                    const nextPassed = event.target.checked;
                    const previous = items;
                    setError(null);
                    setItems((current) =>
                      current.map((entry) =>
                        entry.id === item.id
                          ? {
                              ...entry,
                              passedAt: nextPassed ? new Date().toISOString() : null,
                              passedOn: nextPassed ? entry.passedOn : null,
                            }
                          : entry,
                      ),
                    );
                    startTransition(async () => {
                      const result = await setDoneWhenCheck(item.id, moduleId, nextPassed);
                      if (!result.ok) {
                        setItems(previous);
                        setError(result.error.message);
                        return;
                      }
                      setItems((current) =>
                        current.map((entry) =>
                          entry.id === item.id
                            ? { ...entry, passedAt: result.passedAt, passedOn: result.passedOn }
                            : entry,
                        ),
                      );
                    });
                  }}
                />
                <span>{item.text}</span>
              </label>
              {item.passedOn ? (
                <span className={styles.passedDate}>Passed {formatDay(item.passedOn)}</span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
