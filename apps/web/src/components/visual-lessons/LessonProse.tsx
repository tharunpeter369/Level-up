import type {
  LessonCodeExample,
  LessonRealWork,
  LessonSection,
  LessonTable,
} from "@skillforge/shared";
import { splitLead, splitParagraphs } from "../../lib/lesson-text.ts";
import { GlossaryText, glossaryPerPiece, type InlineGlossaryEntry } from "./GlossaryText.tsx";
import styles from "./TopicStudyCard.module.css";

type Entries = readonly InlineGlossaryEntry[];

/**
 * Lesson text as short paragraphs. In a full-width box pass `wide`: the paragraphs then flow
 * into two columns, which uses the space without making lines too long to read.
 */
export function LessonProse({
  text,
  entries,
  wide = false,
}: {
  text: string;
  entries: Entries;
  wide?: boolean;
}) {
  const paragraphs = splitParagraphs(text);
  const terms = glossaryPerPiece(paragraphs, entries);
  return (
    <div className={wide && paragraphs.length > 1 ? styles.proseColumns : styles.prose}>
      {paragraphs.map((paragraph, index) => (
        <p key={paragraph}>
          <GlossaryText text={paragraph} entries={terms[index] ?? []} />
        </p>
      ))}
    </div>
  );
}

/** Bullets written as "Short title: the story", with the title in bold. */
export function LessonBullets({
  items,
  entries,
  numbered = false,
}: {
  items: readonly string[];
  entries: Entries;
  numbered?: boolean;
}) {
  const List = numbered ? "ol" : "ul";
  const parts = items.map(splitLead);
  const terms = glossaryPerPiece(
    parts.map((part) => part.rest),
    entries,
  );
  return (
    <List className={styles.bulletList}>
      {parts.map(({ lead, rest }, index) => (
        <li key={rest}>
          {lead ? <strong>{lead} </strong> : null}
          <GlossaryText text={rest} entries={terms[index] ?? []} />
        </li>
      ))}
    </List>
  );
}

export function LessonTableView({
  table,
  label,
  entries,
}: {
  table: LessonTable;
  label: string;
  entries: Entries;
}) {
  // The first cell of a row is a plain heading, so it must not use up a term.
  const terms = glossaryPerPiece(
    table.rows.flatMap((row) => row.map((cell, index) => (index === 0 ? "" : cell))),
    entries,
  );
  const width = table.columns.length;
  return (
    <div className={styles.tableScroll} role="region" aria-label={label} tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={row.join("|")}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={cell} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={`${String(index)}-${cell}`} data-label={table.columns[index]}>
                    <GlossaryText text={cell} entries={terms[rowIndex * width + index] ?? []} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LessonCode({ example }: { example: LessonCodeExample }) {
  return (
    <div className={styles.codeBlock} lang="en">
      <div className={styles.codeHeader}>
        <span className={styles.codeTitle}>{example.title}</span>
        <span className={styles.codeLang}>{example.language}</span>
      </div>
      <pre className={styles.codePre}>
        <code>{example.code}</code>
      </pre>
    </div>
  );
}

export function LessonSectionView({
  section,
  entries,
}: {
  section: LessonSection;
  entries: Entries;
}) {
  const points = section.points ? (
    <LessonBullets items={section.points} entries={entries} numbered={section.numbered} />
  ) : null;
  return (
    <div className={styles.guideBlock}>
      <h3 className={styles.subHeading}>{section.heading}</h3>
      <LessonProse text={section.body} entries={entries} wide />
      {section.code ? <LessonCode example={section.code} /> : null}
      {section.numbered ? points : null}
      {section.table ? (
        <LessonTableView table={section.table} label={section.heading} entries={entries} />
      ) : null}
      {section.numbered ? null : points}
    </div>
  );
}

const REAL_WORK_TEXT = {
  en: {
    heading: "When will I need this in real work?",
    notice: "What you notice",
    think: "What to think",
    act: "What to do",
  },
  ml: {
    heading: "യഥാർത്ഥ ജോലിയിൽ ഇത് എപ്പോൾ വേണ്ടിവരും?",
    notice: "നിങ്ങൾ കാണുന്നത്",
    think: "ചിന്തിക്കേണ്ടത്",
    act: "ചെയ്യേണ്ടത്",
  },
} as const;

/** Moments in a real product when this topic is the answer: the sign, the thought, the action. */
export function LessonRealWorkView({
  items,
  entries,
  lang,
}: {
  items: readonly LessonRealWork[];
  entries: Entries;
  lang: "en" | "ml";
}) {
  const text = REAL_WORK_TEXT[lang];
  const terms = glossaryPerPiece(
    items.flatMap((item) => [item.notice, item.think, item.act]),
    entries,
  );
  return (
    <div className={styles.guideBlock}>
      <h3 className={styles.subHeading}>{text.heading}</h3>
      <ul className={styles.realWorkGrid}>
        {items.map((item, index) => (
          <li key={item.situation} className={styles.realWorkCard}>
            <h4 className={styles.realWorkTitle}>{item.situation}</h4>
            <dl className={styles.realWorkSteps}>
              {(["notice", "think", "act"] as const).map((part, partIndex) => (
                <div key={part} data-part={part}>
                  <dt>{text[part]}</dt>
                  <dd>
                    <GlossaryText text={item[part]} entries={terms[index * 3 + partIndex] ?? []} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
