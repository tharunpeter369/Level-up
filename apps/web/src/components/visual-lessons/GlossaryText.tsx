"use client";

import { useState } from "react";
import styles from "./GlossaryText.module.css";

export interface InlineGlossaryEntry {
  term: string;
  aliases?: readonly string[];
  plain: string;
}

// A browser may start a new line after a button, which would leave a lone "." on that line.
const TRAILING_PUNCTUATION = /^[.,;:!?)]+/;

interface TextSegment {
  text: string;
  entry?: InlineGlossaryEntry;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface EntryForm {
  clean: string;
  key: string;
}

// The same entries are used for every paragraph of a lesson, so their search forms are made once.
const formsByEntry = new WeakMap<InlineGlossaryEntry, readonly EntryForm[]>();

function getForms(entry: InlineGlossaryEntry): readonly EntryForm[] {
  const known = formsByEntry.get(entry);
  if (known) return known;
  const forms = [entry.term, ...(entry.aliases ?? [])]
    .map((form) => form.trim())
    .filter((clean) => clean.length >= 2)
    .map((clean) => ({ clean, key: clean.toLowerCase() }));
  formsByEntry.set(entry, forms);
  return forms;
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
  const lowerText = text.toLowerCase();

  for (const entry of entries) {
    for (const { clean, key } of getForms(entry)) {
      // Most of the glossary is not in this text. Skipping it here keeps the pattern below small;
      // one pattern with every glossary word made a lesson take over a second to draw.
      if (lowerText.includes(key) && !lookup.has(key)) {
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
 * For several pieces of text in one box: gives each piece only the terms that no earlier piece
 * has used, so a word is underlined once per box instead of once per paragraph.
 */
export function glossaryPerPiece(
  texts: readonly string[],
  entries: readonly InlineGlossaryEntry[],
): InlineGlossaryEntry[][] {
  const seen = new Set<string>();
  return texts.map((text) => {
    const remaining = entries.filter((entry) => !seen.has(entry.term));
    for (const { entry } of splitGlossarySegments(text, remaining)) {
      if (entry) seen.add(entry.term);
    }
    return remaining;
  });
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
          // Punctuation right after a term is drawn with that term (see below).
          const text = segments[idx - 1]?.entry
            ? seg.text.replace(TRAILING_PUNCTUATION, "")
            : seg.text;
          return <span key={`t-${String(idx)}`}>{text}</span>;
        }
        const entry = seg.entry;
        const key = `${entry.term}-${String(idx)}`;
        const isOpen = openKey === key;
        const punctuation = TRAILING_PUNCTUATION.exec(segments[idx + 1]?.text ?? "")?.[0];

        return (
          <span key={key} className={styles.termWrap}>
            <span className={styles.noBreak}>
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
              {punctuation}
            </span>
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
