"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { type SearchItem, smartSearch } from "../lib/smart-search.ts";
import styles from "./GlobalSearch.module.css";

const subscribeNoop = () => () => {
  /* platform userAgent does not change */
};
const getShortcutClient = () =>
  /mac|iphone|ipad|ipod/i.test(navigator.userAgent) ? "⌘K" : "Ctrl K";
const getShortcutServer = () => "⌘K";

interface GlobalSearchProps {
  items: readonly SearchItem[];
  isLoading?: boolean;
}

/**
 * Typo-tolerant, intent-aware global search combobox pinned in the TopBar.
 * Shortcut: Cmd/Ctrl + K (or "/" when not typing inside a form field).
 */
export function GlobalSearch({ items, isLoading = false }: GlobalSearchProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const shortcutLabel = useSyncExternalStore(subscribeNoop, getShortcutClient, getShortcutServer);

  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
        return;
      }

      if (event.key === "/" && !isEditable && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, []);

  const results = useMemo(() => smartSearch(items, query, 8), [items, query]);
  const clampedActive = results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);
  const activeOptionId =
    open && clampedActive >= 0 ? `${listboxId}-opt-${String(clampedActive)}` : undefined;

  function navigateTo(href: string) {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    inputRef.current?.blur();
    router.push(href);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
      return;
    }

    if (event.key === "Enter") {
      if (open && clampedActive >= 0 && results[clampedActive]) {
        event.preventDefault();
        navigateTo(results[clampedActive].item.href);
      }
      return;
    }

    if (event.key === "Escape") {
      if (open || query) {
        event.preventDefault();
        setOpen(false);
        setActiveIndex(0);
        if (!query) inputRef.current?.blur();
      }
    }
  }

  const trimmedQuery = query.trim();

  return (
    <div className={styles.wrap}>
      <div className={styles.inputBox} data-open={open ? "true" : "false"}>
        <svg
          className={styles.icon}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          ref={inputRef}
          type="search"
          className={styles.input}
          value={query}
          placeholder="Search topics, concepts, typos OK…"
          aria-label="Search syllabus topics, lessons, and pages"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          autoComplete="off"
          spellCheck={false}
          onFocus={() => {
            setOpen(true);
          }}
          onBlur={() => {
            setOpen(false);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />

        {query ? (
          <button
            type="button"
            className={styles.clearBtn}
            aria-label="Clear search"
            onMouseDown={(event) => {
              event.preventDefault();
            }}
            onClick={() => {
              setQuery("");
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
          >
            ×
          </button>
        ) : (
          <kbd className={styles.kbd} aria-hidden="true">
            {shortcutLabel}
          </kbd>
        )}
      </div>

      {open ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search results"
          className={styles.dropdown}
          onMouseDown={(event) => {
            event.preventDefault();
          }}
        >
          <div className={styles.dropdownHeader}>
            <span>{trimmedQuery ? "Best matches" : "Quick jump"}</span>
            {!isLoading && trimmedQuery ? (
              <span className={styles.count}>
                {String(results.length)} {results.length === 1 ? "result" : "results"}
              </span>
            ) : null}
          </div>

          {isLoading ? (
            <div className={styles.empty}>Loading topics…</div>
          ) : results.length === 0 ? (
            <div className={styles.empty}>
              No matches for “{trimmedQuery}”. Try a shorter word or concept (like “locking”,
              “index”, or “dns”).
            </div>
          ) : (
            <ul className={styles.list}>
              {results.map((match, index) => {
                const { item, reason } = match;
                const isActive = index === clampedActive;
                return (
                  <li
                    key={item.id}
                    id={`${listboxId}-opt-${String(index)}`}
                    role="option"
                    aria-selected={isActive}
                    className={styles.option}
                    data-active={isActive ? "true" : "false"}
                    onMouseEnter={() => {
                      setActiveIndex(index);
                    }}
                    onClick={() => {
                      navigateTo(item.href);
                    }}
                  >
                    <div className={styles.optionTop}>
                      <span className={styles.optionTitle}>{item.title}</span>
                      <div className={styles.badges}>
                        {item.kind === "page" ? (
                          <span className={styles.badge}>Page</span>
                        ) : (
                          <>
                            {item.moduleNumber ? (
                              <span className={styles.badge}>M{String(item.moduleNumber)}</span>
                            ) : null}
                            {item.hasLesson ? (
                              <span
                                className={[styles.badge, styles.badgeLesson]
                                  .filter(Boolean)
                                  .join(" ")}
                              >
                                Lesson
                              </span>
                            ) : null}
                            {item.tier ? (
                              <span className={styles.badge}>
                                {item.tier === "core" ? "Core" : "Adv"}
                              </span>
                            ) : null}
                          </>
                        )}
                      </div>
                    </div>

                    {item.subtitle || reason ? (
                      <div className={styles.optionMeta}>
                        {reason ? <span className={styles.reason}>{reason}</span> : null}
                        {item.subtitle ? (
                          <span className={styles.subtitle}>{item.subtitle}</span>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          <div className={styles.dropdownFooter} aria-hidden="true">
            <span>↑↓ Move</span>
            <span>Enter Open</span>
            <span>Esc Close</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
