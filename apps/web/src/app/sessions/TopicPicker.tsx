"use client";

import type { StudyTopicOption } from "@skillforge/shared";
import { useId, useState } from "react";
import styles from "./sessions.module.css";

function formatTopic(topic: StudyTopicOption): string {
  return `${topic.sectionNumber} · ${topic.title}`;
}

/** Single-select searchable combobox across all active syllabus topics (STUDY-1). */
export function TopicPicker({
  label = "Topic",
  topics,
  value,
  onChange,
  error,
}: {
  label?: string;
  topics: StudyTopicOption[];
  value: string;
  onChange: (topicId: string) => void;
  error?: string;
}) {
  const selected = topics.find((topic) => topic.id === value);
  const [query, setQuery] = useState(selected ? formatTopic(selected) : "");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputId = useId();
  const listboxId = useId();
  const messageId = useId();

  const words = query.trim().toLowerCase();
  const matches = topics
    .filter((topic) => {
      if (words === "" || (selected && query === formatTopic(selected))) return true;
      return (
        topic.title.toLowerCase().includes(words) ||
        topic.sectionNumber.toLowerCase().includes(words) ||
        topic.moduleTitle.toLowerCase().includes(words)
      );
    })
    .slice(0, 40);

  const boundedIndex = matches.length === 0 ? -1 : Math.min(activeIndex, matches.length - 1);
  const activeOption = boundedIndex >= 0 ? matches[boundedIndex] : undefined;

  function pick(topic: StudyTopicOption) {
    onChange(topic.id);
    setQuery(formatTopic(topic));
    setIsOpen(false);
    setActiveIndex(0);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) setIsOpen(true);
      else if (matches.length > 0) setActiveIndex((i) => (i + 1) % matches.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) setIsOpen(true);
      else if (matches.length > 0) setActiveIndex((i) => (i - 1 + matches.length) % matches.length);
      return;
    }
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (event.key === "Enter" && isOpen && activeOption) {
      event.preventDefault();
      pick(activeOption);
    }
  }

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={styles.combobox}>
        <input
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? messageId : undefined}
          aria-activedescendant={
            isOpen && activeOption ? `${listboxId}-${activeOption.id}` : undefined
          }
          className={styles.comboboxInput}
          placeholder="Search by topic or section (e.g. 2.2)"
          value={query}
          onFocus={() => {
            setIsOpen(true);
          }}
          onBlur={() => {
            setIsOpen(false);
            // Snap back to the chosen topic if the user clicked away mid-edit.
            setQuery(selected ? formatTopic(selected) : "");
          }}
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            setActiveIndex(0);
            setIsOpen(true);
            if (next.trim() === "") onChange("");
          }}
          onKeyDown={handleKeyDown}
        />

        {isOpen ? (
          <ul id={listboxId} role="listbox" aria-label="Topics" className={styles.listbox}>
            {matches.length === 0 ? (
              <li className={styles.optionEmpty} role="presentation">
                No topic matches.
              </li>
            ) : (
              matches.map((topic, index) => {
                const isActive = index === boundedIndex;
                return (
                  <li
                    key={topic.id}
                    id={`${listboxId}-${topic.id}`}
                    role="option"
                    aria-selected={isActive}
                    data-active={isActive ? true : undefined}
                    className={styles.option}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      pick(topic);
                    }}
                    onMouseEnter={() => {
                      setActiveIndex(index);
                    }}
                  >
                    <span className={styles.optionSection}>{topic.sectionNumber}</span>
                    <span>{topic.title}</span>
                  </li>
                );
              })
            )}
          </ul>
        ) : null}
      </div>
      {error ? (
        <p id={messageId} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
