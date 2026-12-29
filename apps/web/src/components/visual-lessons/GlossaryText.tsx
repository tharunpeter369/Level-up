"use client";

import { useState } from "react";
import styles from "./GlossaryText.module.css";

export interface InlineGlossaryEntry {
  term: string;
  aliases?: readonly string[];
  plain: string;
}

interface TextSegment {
  text: string;
  entry?: InlineGlossaryEntry;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Splits prose into plain text and clickable glossary terms.
 * Matches longest phrases first and highlights only the FIRST occurrence of each entry
 * inside a given text block so reading stays calm and uncluttered.
 */
export function splitGlossarySegments(
  text: string,
  entries: readonly InlineGlossaryEntry[],
): TextSegment[] {
  if (!text || entries.length === 0) return [{ text }];

  const lookup = new Map<string, InlineGlossaryEntry>();
  const forms: string[] = [];

  for (const entry of entries) {
    const candidates = [entry.term, ...(entry.aliases ?? [])];
    for (const form of candidates) {
      const clean = form.trim();
      if (clean.length < 2) continue;
      const key = clean.toLowerCase();
      if (!lookup.has(key)) {
        lookup.set(key, entry);
        forms.push(clean);
      }
    }
  }

  if (forms.length === 0) return [{ text }];
  forms.sort((a, b) => b.length - a.length);

  // Use lookaround boundaries on ASCII word characters so terms like "wait()" and "os.cpus().length" match cleanly.
  const pattern = new RegExp(
    `(?<![A-Za-z0-9_])(${forms.map(escapeRegex).join("|")})(?![A-Za-z0-9_])`,
    "gi",
  );
  const segments: TextSegment[] = [];
  const usedEntries = new Set<string>();
  let cursor = 0;

  for (const match of text.matchAll(pattern)) {
    const matched = match[0];
    const start = match.index;
    const entry = lookup.get(matched.toLowerCase());
    if (!entry || usedEntries.has(entry.term)) continue;

    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start) });
    }
    segments.push({ text: matched, entry });
    usedEntries.add(entry.term);
    cursor = start + matched.length;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }
  return segments.length > 0 ? segments : [{ text }];
}

/**
 * Renders prose with subtle dotted underlines on technical terms.
 * Clicking/tapping (or pressing Enter/Space) reveals a tiny plain-English definition right inline.
 */
export function GlossaryText({
  text,
  entries,
}: {
  text: string;
  entries: readonly InlineGlossaryEntry[];
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const segments = splitGlossarySegments(text, entries);

  if (segments.every((seg) => !seg.entry)) {
    return <>{text}</>;
  }

  return (
    <>
      {segments.map((seg, idx) => {
        if (!seg.entry) {
          return <span key={`t-${String(idx)}`}>{seg.text}</span>;
        }
        const entry = seg.entry;
        const key = `${entry.term}-${String(idx)}`;
        const isOpen = openKey === key;

        return (
          <span key={key} className={styles.termWrap}>
            <button
              type="button"
              className={styles.termBtn}
              aria-expanded={isOpen}
              title={`Tap to explain "${entry.term}"`}
              onClick={() => {
                setOpenKey((curr) => (curr === key ? null : key));
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && isOpen) {
                  event.stopPropagation();
                  setOpenKey(null);
                }
              }}
            >
              {seg.text}
            </button>
            {isOpen ? (
              <span className={styles.popover} role="note">
                <strong className={styles.popoverTerm}>{entry.term}:</strong>
                {entry.plain}
                <span className={styles.closeHint} aria-hidden="true">
                  ×
                </span>
              </span>
            ) : null}
          </span>
        );
      })}
    </>
  );
}
