"use client";

import type { Pattern } from "@skillforge/shared";
import { useId, useState } from "react";
import { shortPatternName } from "../../lib/problem-text.ts";
import styles from "./ProblemForm.module.css";

const MAX_PATTERNS = 3;

/**
 * Compact searchable combobox (PROB-5): keeps all 20 patterns out of the way until you search,
 * supports Arrow keys + Enter to pick and Backspace to remove chips, zero mouse needed.
 */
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
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputId = useId();
  const listboxId = useId();
  const messageId = useId();
  const isFull = selected.length >= MAX_PATTERNS;

  const chosen = selected
    .map((id) => patterns.find((pattern) => pattern.id === id))
    .filter((pattern): pattern is Pattern => pattern !== undefined);

  const query = search.trim().toLowerCase();
  const options = patterns.filter(
    (pattern) =>
      !selected.includes(pattern.id) &&
      (query === "" || pattern.title.toLowerCase().includes(query)),
  );
  const boundedIndex = options.length === 0 ? -1 : Math.min(activeIndex, options.length - 1);
  const activeOption = boundedIndex >= 0 ? options[boundedIndex] : undefined;

  function pick(id: string) {
    if (isFull || selected.includes(id)) return;
    onChange([...selected, id]);
    setSearch("");
    setActiveIndex(0);
    if (selected.length + 1 >= MAX_PATTERNS) setIsOpen(false);
  }

  function remove(id: string) {
    onChange(selected.filter((other) => other !== id));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) setIsOpen(true);
      else if (options.length > 0) setActiveIndex((i) => (i + 1) % options.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) setIsOpen(true);
      else if (options.length > 0) setActiveIndex((i) => (i - 1 + options.length) % options.length);
      return;
    }
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (event.key === "Backspace" && search === "" && chosen.length > 0) {
      const last = chosen.at(-1);
      if (last) remove(last.id);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault(); // Enter would submit the whole form
      if (activeOption && !isFull && (isOpen || query !== "")) {
        pick(activeOption.id);
      } else if (!isFull) {
        setIsOpen(true);
      }
    }
  }

  return (
    <fieldset className={styles.group} aria-describedby={messageId}>
      <legend className={styles.legend}>
        <label htmlFor={inputId}>Patterns</label>
      </legend>

      <div className={styles.combobox}>
        <div className={styles.pickerBox} data-invalid={error ? true : undefined}>
          {chosen.map((pattern) => (
            <span key={pattern.id} className={styles.chip} title={pattern.title}>
              {shortPatternName(pattern.title)}
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Remove ${shortPatternName(pattern.title)}`}
                onClick={() => {
                  remove(pattern.id);
                }}
              >
                ×
              </button>
            </span>
          ))}
          <input
            id={inputId}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-expanded={isOpen && !isFull}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              isOpen && activeOption ? `${listboxId}-${activeOption.id}` : undefined
            }
            className={styles.searchInput}
            placeholder={isFull ? "Maximum 3 patterns chosen" : "Type to search, Enter to pick"}
            value={search}
            // Keep focus when the 3rd pattern is picked so Backspace can undo it without re-tabbing.
            readOnly={isFull}
            aria-disabled={isFull || undefined}
            onFocus={() => {
              if (!isFull) setIsOpen(true);
            }}
            onBlur={() => {
              setIsOpen(false);
            }}
            onChange={(event) => {
              if (isFull) return;
              setSearch(event.target.value);
              setActiveIndex(0);
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
          />
        </div>

        {isOpen && !isFull ? (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Matching patterns"
            className={styles.listbox}
          >
            {options.length === 0 ? (
              <li className={styles.optionEmpty} role="presentation">
                No pattern matches.
              </li>
            ) : (
              options.map((pattern, index) => {
                const isActive = index === boundedIndex;
                return (
                  <li
                    key={pattern.id}
                    id={`${listboxId}-${pattern.id}`}
                    role="option"
                    aria-selected={isActive}
                    data-active={isActive ? true : undefined}
                    className={styles.option}
                    // Pick on mouseDown before the input loses focus and closes the list.
                    onMouseDown={(event) => {
                      event.preventDefault();
                      pick(pattern.id);
                    }}
                    onMouseEnter={() => {
                      setActiveIndex(index);
                    }}
                  >
                    <span>{shortPatternName(pattern.title)}</span>
                    {isActive ? <span className={styles.optionHint}>Enter</span> : null}
                  </li>
                );
              })
            )}
          </ul>
        ) : null}
      </div>

      <p id={messageId} className={styles.message} data-error={error ? true : undefined}>
        {error ?? `${String(selected.length)} of ${String(MAX_PATTERNS)} chosen`}
      </p>
    </fieldset>
  );
}
