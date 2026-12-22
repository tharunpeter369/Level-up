"use client";

import type { Pattern } from "@skillforge/shared";
import { useId, useState } from "react";
import { shortPatternName } from "../../lib/problem-text.ts";
import styles from "./ProblemForm.module.css";

const MAX_PATTERNS = 3;

/** Type to narrow the list; Enter picks the first match, so no mouse is needed (PROB-5). */
export function PatternPicker({
  patterns,
  selected,
  onChange,
  error,
}: {
  patterns: Pattern[];
  selected: string[];
  onChange: (ids: string[]) => void;
  error?: string;
}) {
  const [search, setSearch] = useState("");
  const messageId = useId();
  const isFull = selected.length >= MAX_PATTERNS;

  const words = search.trim().toLowerCase();
  const matches = patterns.filter((p) => p.title.toLowerCase().includes(words));
  // Chosen patterns stay visible while searching.
  const visible = patterns.filter((p) => selected.includes(p.id) || matches.includes(p));

  function toggle(id: string) {
    if (selected.includes(id)) onChange(selected.filter((other) => other !== id));
    else if (!isFull) onChange([...selected, id]);
  }

  return (
    <fieldset className={styles.group} aria-describedby={messageId}>
      <legend className={styles.legend}>Patterns</legend>
      <input
        type="search"
        className={styles.search}
        aria-label="Search patterns"
        placeholder="Type to search, Enter to pick"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault(); // Enter would submit the form
          const first = matches.find((p) => !selected.includes(p.id));
          if (words !== "" && first && !isFull) {
            toggle(first.id);
            setSearch("");
          }
        }}
      />
      <div className={styles.choices}>
        {visible.map((pattern) => {
          const isSelected = selected.includes(pattern.id);
          return (
            <label key={pattern.id} className={styles.choice} title={pattern.title}>
              <input
                type="checkbox"
                checked={isSelected}
                disabled={isFull && !isSelected}
                onChange={() => {
                  toggle(pattern.id);
                }}
              />
              {shortPatternName(pattern.title)}
            </label>
          );
        })}
        {visible.length === 0 ? <p className={styles.message}>No pattern matches.</p> : null}
      </div>
      <p id={messageId} className={styles.message} data-error={error ? true : undefined}>
        {error ?? `${String(selected.length)} of ${String(MAX_PATTERNS)} chosen`}
      </p>
    </fieldset>
  );
}
