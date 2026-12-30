"use client";

import type { StudyCard } from "@skillforge/shared";
import Link from "next/link";
import { type KeyboardEvent, useId, useMemo, useRef, useState } from "react";
import { SHARED_GLOSSARY } from "../../content/glossary.ts";
import { GlossaryText, type InlineGlossaryEntry } from "./GlossaryText.tsx";
import {
  LessonBullets,
  LessonCode,
  LessonProse,
  LessonRealWorkView,
  LessonSectionView,
  LessonTableView,
} from "./LessonProse.tsx";
import styles from "./TopicStudyCard.module.css";
import { VisualLessonPlayer } from "./VisualLessonPlayer.tsx";

export interface PrerequisiteLink {
  href: string;
  label: string;
}

type TabId = "learn" | "practice" | "interview";

const TAB_ORDER: readonly TabId[] = ["learn", "practice", "interview"];

export function TopicStudyCard({
  card,
  prerequisiteLinks = [],
}: {
  card: StudyCard;
  prerequisiteLinks?: readonly PrerequisiteLink[];
}) {
  const baseId = useId().replace(/:/g, "");
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const [paperMode, setPaperMode] = useState(false);
  const [lang, setLang] = useState<"en" | "ml">("en");
  const [activeTab, setActiveTab] = useState<TabId>("learn");
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedFaded, setSelectedFaded] = useState<number | null>(null);
  const [patternAnswers, setPatternAnswers] = useState<Record<number, string>>({});

  const ml = card.guide?.translations?.ml;
  const useMl = lang === "ml" && ml !== undefined;
  const category = (useMl ? ml.category : undefined) ?? card.category;
  const oneLiner = useMl ? ml.oneLiner : card.oneLiner;
  const whatIsIt = useMl ? ml.whatIsIt : card.guide?.whatIsIt;
  const whyItMatters = useMl ? ml.whyItMatters : card.guide?.whyItMatters;
  const analogy = useMl ? ml.analogy : card.analogy;
  const analogyTable = (useMl ? ml.analogyTable : undefined) ?? card.guide?.analogyTable;
  const sections = (useMl ? ml.sections : undefined) ?? card.guide?.sections;
  const realWork = (useMl ? ml.realWork : undefined) ?? card.guide?.realWork;
  const realWorldUse = (useMl ? ml.realWorldUse : undefined) ?? card.guide?.realWorldUse;
  const thinkFirst = (useMl ? ml.thinkFirst : undefined) ?? card.guide?.thinkFirst;
  const howItWorks = useMl ? ml.howItWorks : card.guide?.howItWorks;
  const wordsToKnow = (useMl ? ml.wordsToKnow : undefined) ?? card.guide?.wordsToKnow;
  const whenToUse = (useMl ? ml.whenToUse : undefined) ?? card.whenToUse;
  const complexityOrCost = (useMl ? ml.complexityOrCost : undefined) ?? card.complexityOrCost;
  const commonTrap = (useMl ? ml.commonTrap : undefined) ?? card.commonTrap;
  const edgeCases = (useMl ? ml.edgeCases : undefined) ?? card.guide?.edgeCases;
  const seniorEdgeCases = (useMl ? ml.seniorEdgeCases : undefined) ?? card.guide?.seniorEdgeCases;
  const interview = (useMl ? ml.interview : undefined) ?? card.guide?.interview;
  const fadedCode = (useMl ? ml.fadedCode : undefined) ?? card.guide?.fadedCode;
  const patternDrill = (useMl ? ml.patternDrill : undefined) ?? card.guide?.patternDrill;
  const quiz = (useMl ? ml.quiz : undefined) ?? card.guide?.quiz;

  const glossaryEntries = useMemo<InlineGlossaryEntry[]>(() => {
    const merged: InlineGlossaryEntry[] = [];
    const seen = new Set<string>();
    for (const item of wordsToKnow ?? []) {
      const key = item.term.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push({ term: item.term, plain: item.plain });
      }
    }
    for (const item of SHARED_GLOSSARY) {
      const key = item.term.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push({
          term: item.term,
          aliases: item.aliases,
          plain: useMl ? item.mlPlain : item.plain,
        });
      }
    }
    return merged;
  }, [wordsToKnow, useMl]);

  const pickedQuiz = selectedOption === null ? undefined : quiz?.options[selectedOption];
  const pickedFaded = selectedFaded === null ? undefined : fadedCode?.options[selectedFaded];

  const patternTotal = patternDrill?.length ?? 0;
  const patternCorrectCount = patternDrill
    ? patternDrill.filter((item, idx) => patternAnswers[idx] === item.answer).length
    : 0;
  const patternAnsweredCount = Object.keys(patternAnswers).length;

  function resetInteractiveState() {
    setSelectedOption(null);
    setSelectedFaded(null);
    setPatternAnswers({});
  }

  function switchToTab(tab: TabId, focusTab = false) {
    setActiveTab(tab);
    if (focusTab) {
      tabRefs.current[tab]?.focus();
    }
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const idx = TAB_ORDER.indexOf(activeTab);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      switchToTab(TAB_ORDER[(idx + 1) % TAB_ORDER.length] ?? "learn", true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      switchToTab(TAB_ORDER[(idx - 1 + TAB_ORDER.length) % TAB_ORDER.length] ?? "learn", true);
    }
  }

  const hasGuide = Boolean(card.guide && whatIsIt && whyItMatters && howItWorks);

  const tabLabels: Record<TabId, string> = useMl
    ? { learn: "1 · പഠിക്കുക", practice: "2 · പരിശീലിക്കുക", interview: "3 · ഇന്റർവ്യൂ" }
    : { learn: "1 · Learn", practice: "2 · Practice", interview: "3 · Interview" };

  return (
    <section
      className={styles.card}
      aria-labelledby="study-card-heading"
      data-reading-mode={paperMode ? "paper" : undefined}
    >
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={styles.eyebrow}>
            {card.visual ? "See it · Visual lesson" : "See it · Study card"}
          </span>
          <h2 id="study-card-heading" className={styles.heading}>
            {card.title}
          </h2>
          {category ? (
            <span className={styles.categoryBadge} lang={useMl && ml.category ? "ml" : undefined}>
              {category}
            </span>
          ) : null}
        </div>
        <div className={styles.toggleRow}>
          {ml ? (
            <div className={styles.langToggle} role="group" aria-label="Lesson language">
              <button
                type="button"
                className={styles.langBtn}
                aria-pressed={lang === "en"}
                onClick={() => {
                  setLang("en");
                  resetInteractiveState();
                }}
              >
                English
              </button>
              <button
                type="button"
                className={styles.langBtn}
                aria-pressed={lang === "ml"}
                onClick={() => {
                  setLang("ml");
                  resetInteractiveState();
                }}
              >
                മലയാളം
              </button>
            </div>
          ) : null}
          <button
            type="button"
            className={styles.modeToggle}
            aria-pressed={paperMode}
            onClick={() => {
              setPaperMode((current) => !current);
            }}
          >
            {paperMode ? "Reading: Warm Paper" : "Reading: Default"}
          </button>
        </div>
      </div>

      <p className={styles.oneLiner} lang={useMl ? "ml" : undefined}>
        <GlossaryText text={oneLiner} entries={glossaryEntries} />
      </p>

      {prerequisiteLinks.length > 0 ? (
        <div
          className={styles.prereqRow}
          aria-label={useMl ? "ആദ്യം പഠിക്കേണ്ട പാഠങ്ങൾ" : "Prerequisite lessons"}
        >
          <span className={styles.prereqLabel} lang={useMl ? "ml" : undefined}>
            {useMl ? "ഇത് പുതിയതാണോ? ആദ്യം പഠിക്കുക:" : "New to this? Read first:"}
          </span>
          {prerequisiteLinks.map((link) => (
            <Link key={link.href} href={link.href} className={styles.prereqLink} lang="en">
              {link.label} →
            </Link>
          ))}
        </div>
      ) : null}

      {useMl ? (
        <p className={styles.langNote}>
          പാഠങ്ങളുടെ പേരുകൾ, കോഡ്, ഡയഗ്രാം ലേബലുകൾ എന്നിവ ഇംഗ്ലീഷിൽ തന്നെയായിരിക്കും (Topic titles, code &amp;
          diagram labels stay in English).
        </p>
      ) : null}

      {hasGuide ? (
        <>
          <div
            className={styles.tabBar}
            role="tablist"
            aria-label={useMl ? "പാഠ വിഭാഗങ്ങൾ" : "Lesson sections"}
            onKeyDown={handleTabKeyDown}
          >
            {TAB_ORDER.map((tab) => (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[tab] = el;
                }}
                id={`${baseId}-tab-${tab}`}
                type="button"
                role="tab"
                tabIndex={activeTab === tab ? 0 : -1}
                className={styles.tabBtn}
                aria-selected={activeTab === tab}
                aria-controls={`${baseId}-panel-${tab}`}
                onClick={() => {
                  switchToTab(tab);
                }}
              >
                {tabLabels[tab]}
              </button>
            ))}
          </div>

          <div
            id={`${baseId}-panel-learn`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-learn`}
            hidden={activeTab !== "learn"}
            className={styles.tabPanel}
          >
            {card.visual ? (
              <VisualLessonPlayer lesson={card.visual} lang={useMl ? "ml" : "en"} />
            ) : null}

            {card.extraVisuals && card.extraVisuals.length > 0 ? (
              <details className={styles.moreVisuals}>
                <summary className={styles.moreVisualsSummary}>
                  {useMl
                    ? `കൂടുതൽ ഉദാഹരണങ്ങൾ (${String(card.extraVisuals.length)} ആനിമേഷൻ)`
                    : `More variations (${String(card.extraVisuals.length)} bonus animations)`}
                </summary>
                <div className={styles.extraVisuals}>
                  {card.extraVisuals.map((extra) => (
                    <VisualLessonPlayer
                      key={extra.title}
                      lesson={extra}
                      lang={useMl ? "ml" : "en"}
                    />
                  ))}
                </div>
              </details>
            ) : null}

            <div className={styles.guide} lang={useMl ? "ml" : undefined}>
              <div className={styles.guideGrid}>
                <div className={styles.guideBlock}>
                  <h3 className={styles.subHeading}>
                    {useMl ? "ആദ്യം മുതൽ · ഇതെന്താണ്?" : "Start from zero · What is it?"}
                  </h3>
                  <LessonProse text={whatIsIt ?? ""} entries={glossaryEntries} />
                </div>
                <div className={styles.guideBlock}>
                  <h3 className={styles.subHeading}>
                    {useMl ? "ഇത് എന്തിന് വേണം?" : "Why do we need it?"}
                  </h3>
                  <LessonProse text={whyItMatters ?? ""} entries={glossaryEntries} />
                </div>
              </div>

              <div className={styles.guideBlock}>
                <h3 className={styles.subHeading}>
                  {useMl ? "ദൈനംദിന ഉദാഹരണം" : "Everyday picture"}
                </h3>
                <LessonProse text={analogy} entries={glossaryEntries} wide />
                {analogyTable ? (
                  <LessonTableView
                    table={analogyTable}
                    label={useMl ? "ദൈനംദിന ഉദാഹരണം" : "Everyday picture"}
                    entries={glossaryEntries}
                  />
                ) : null}
              </div>

              {sections?.map((section) => (
                <LessonSectionView
                  key={section.heading}
                  section={section}
                  entries={glossaryEntries}
                />
              ))}

              {howItWorks ? (
                <div
                  className={wordsToKnow && wordsToKnow.length > 0 ? styles.guideGrid : undefined}
                >
                  <div className={styles.guideBlock}>
                    <h3 className={styles.subHeading}>
                      {useMl
                        ? "ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു (ഘട്ടം ഘട്ടമായി)"
                        : "How it works (step by step)"}
                    </h3>
                    <ol className={styles.stepsList}>
                      {howItWorks.map((item, index) => (
                        <li key={`${String(index)}-${item}`}>
                          <GlossaryText text={item} entries={glossaryEntries} />
                        </li>
                      ))}
                    </ol>
                  </div>

                  {wordsToKnow && wordsToKnow.length > 0 ? (
                    <div className={styles.glossaryBlock}>
                      <h3 className={styles.subHeading}>
                        {useMl ? "അറിയേണ്ട വാക്കുകൾ (ലളിത അർത്ഥം)" : "Words to know (simple meaning)"}
                      </h3>
                      <dl className={styles.glossaryList}>
                        {wordsToKnow.map((entry) => (
                          <div key={entry.term} className={styles.glossaryItem}>
                            <dt className={styles.glossaryTerm} lang="en">
                              {entry.term}
                            </dt>
                            <dd className={styles.glossaryPlain}>{entry.plain}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {realWork ? (
                <LessonRealWorkView
                  items={realWork}
                  entries={glossaryEntries}
                  lang={useMl ? "ml" : "en"}
                />
              ) : null}
            </div>

            <div className={styles.tabNextRow}>
              <button
                type="button"
                className={styles.tabNextBtn}
                onClick={() => {
                  switchToTab("practice", true);
                }}
              >
                {useMl ? "തയ്യാറാണോ? 2 · പരിശീലിക്കുക →" : "Ready? Go to 2 · Practice →"}
              </button>
            </div>
          </div>

          <div
            id={`${baseId}-panel-practice`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-practice`}
            hidden={activeTab !== "practice"}
            className={styles.tabPanel}
            lang={useMl ? "ml" : undefined}
          >
            {fadedCode ? (
              <div className={styles.drillBox}>
                <h3 className={styles.subHeading}>
                  {useMl
                    ? "1 · വിട്ട ഭാഗം പൂരിപ്പിക്കുക (ടൈപ്പിംഗ് വേണ്ട)"
                    : "1 · Fill the missing line (tap — no typing)"}
                </h3>
                <p className={styles.quizQuestion}>{fadedCode.prompt}</p>
                <div className={styles.codeBlock} lang="en">
                  <div className={styles.codeHeader}>
                    <span className={styles.codeTitle}>{fadedCode.title}</span>
                    <span className={styles.codeLang}>faded example</span>
                  </div>
                  <pre className={styles.codePre}>
                    <code>
                      {fadedCode.codeBefore}
                      <span
                        className={styles.codeBlank}
                        data-tone={
                          pickedFaded ? (pickedFaded.isCorrect ? "ok" : "warn") : undefined
                        }
                      >
                        {pickedFaded ? pickedFaded.label : "___ (pick below) ___"}
                      </span>
                      {fadedCode.codeAfter}
                    </code>
                  </pre>
                </div>
                <div className={styles.quizOptions}>
                  {fadedCode.options.map((opt, index) => {
                    const isSelected = selectedFaded === index;
                    const tone = isSelected ? (opt.isCorrect ? "ok" : "warn") : undefined;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        className={styles.quizOption}
                        aria-pressed={isSelected}
                        data-tone={tone}
                        lang="en"
                        onClick={() => {
                          setSelectedFaded(index);
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {pickedFaded ? (
                  <p
                    className={styles.quizFeedback}
                    data-tone={pickedFaded.isCorrect ? "ok" : "warn"}
                    aria-live="polite"
                  >
                    <strong>
                      {pickedFaded.isCorrect
                        ? useMl
                          ? "ശരിയാണ്! "
                          : "Correct! "
                        : useMl
                          ? "നല്ല ശ്രമം — "
                          : "Good try — "}
                    </strong>
                    {pickedFaded.feedback}
                  </p>
                ) : null}
              </div>
            ) : null}

            {patternDrill && patternDrill.length > 0 ? (
              <div className={styles.drillBox}>
                <div className={styles.drillHeaderRow}>
                  <h3 className={styles.subHeading}>
                    {useMl
                      ? "2 · ഏത് pattern ആണ് ശരി? (interleaving drill)"
                      : "2 · Which pattern fits? (spot the right tool)"}
                  </h3>
                  <span className={styles.scorePill}>
                    {String(patternCorrectCount)} / {String(patternTotal)} {useMl ? "ശരി" : "right"}
                  </span>
                </div>
                <div className={styles.patternList}>
                  {patternDrill.map((item, idx) => {
                    const chosen = patternAnswers[idx];
                    const isCorrect = chosen === item.answer;
                    return (
                      <div key={item.scenario} className={styles.patternItem}>
                        <p className={styles.quizQuestion}>{item.scenario}</p>
                        <div className={styles.quizOptions}>
                          {item.choices.map((choice) => {
                            const selected = chosen === choice;
                            const tone = selected ? (isCorrect ? "ok" : "warn") : undefined;
                            return (
                              <button
                                key={choice}
                                type="button"
                                className={styles.quizOption}
                                aria-pressed={selected}
                                data-tone={tone}
                                onClick={() => {
                                  setPatternAnswers((prev) => ({ ...prev, [idx]: choice }));
                                }}
                              >
                                {choice}
                              </button>
                            );
                          })}
                        </div>
                        {chosen ? (
                          <p
                            className={styles.quizFeedback}
                            data-tone={isCorrect ? "ok" : "warn"}
                            aria-live="polite"
                          >
                            <strong>
                              {isCorrect
                                ? useMl
                                  ? "ശരിയാണ്! "
                                  : "Correct! "
                                : useMl
                                  ? `ശരിയായ ഉത്തരം: ${item.answer} — `
                                  : `Best fit: ${item.answer} — `}
                            </strong>
                            {item.why}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
                {patternAnsweredCount > 0 ? (
                  <div className={styles.drillFooterRow}>
                    {patternCorrectCount === patternTotal && patternTotal > 0 ? (
                      <p className={styles.drillSuccess} aria-live="polite">
                        {useMl
                          ? "മികച്ചത്! എല്ലാ pattern-കളും കൃത്യമായി കണ്ടെത്തി."
                          : "Nice! You spotted every pattern."}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      className={styles.resetLink}
                      onClick={() => {
                        setPatternAnswers({});
                      }}
                    >
                      {useMl ? "വീണ്ടും ശ്രമിക്കുക" : "Reset drill"}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {quiz ? (
              <div className={styles.quizBox}>
                <h3 className={styles.subHeading}>
                  {useMl ? "വേഗത്തിലുള്ള പരിശോധന (ഒന്ന് തിരഞ്ഞെടുക്കുക)" : "Quick check (tap one answer)"}
                </h3>
                <p className={styles.quizQuestion}>{quiz.question}</p>
                <div className={styles.quizOptions}>
                  {quiz.options.map((opt, index) => {
                    const isSelected = selectedOption === index;
                    const tone = isSelected ? (opt.isCorrect ? "ok" : "warn") : undefined;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        className={styles.quizOption}
                        aria-pressed={isSelected}
                        data-tone={tone}
                        onClick={() => {
                          setSelectedOption(index);
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {pickedQuiz ? (
                  <p
                    className={styles.quizFeedback}
                    data-tone={pickedQuiz.isCorrect ? "ok" : "warn"}
                    aria-live="polite"
                  >
                    <strong>
                      {pickedQuiz.isCorrect
                        ? useMl
                          ? "ശരിയാണ്! "
                          : "Correct! "
                        : useMl
                          ? "നല്ല ശ്രമം — "
                          : "Good try — "}
                    </strong>
                    {pickedQuiz.feedback}
                  </p>
                ) : null}
              </div>
            ) : card.guide?.checkYourself ? (
              <details className={styles.checkBox}>
                <summary className={styles.checkSummary}>
                  Check yourself: {card.guide.checkYourself.question}
                </summary>
                <p className={styles.checkAnswer}>{card.guide.checkYourself.answer}</p>
              </details>
            ) : null}

            {card.guide?.codeExample ? <LessonCode example={card.guide.codeExample} /> : null}

            <div className={styles.tabNextRow}>
              <button
                type="button"
                className={styles.tabNextBtn}
                onClick={() => {
                  switchToTab("interview", true);
                }}
              >
                {useMl ? "അടുത്തത്: 3 · ഇന്റർവ്യൂ →" : "Next: 3 · Interview prep →"}
              </button>
            </div>
          </div>

          <div
            id={`${baseId}-panel-interview`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-interview`}
            hidden={activeTab !== "interview"}
            className={styles.tabPanel}
            lang={useMl ? "ml" : undefined}
          >
            {thinkFirst && thinkFirst.length > 0 ? (
              <div className={styles.thinkBox}>
                <h3 className={styles.subHeading}>
                  {useMl
                    ? "കോഡ് എഴുതുന്നതിന് മുൻപ് · തീരുമാനം എടുക്കാം (അതെ / അല്ല)"
                    : "Before you code · Decision guide (ask → decide)"}
                </h3>
                <ul className={styles.decisionList}>
                  {thinkFirst.map((item) => (
                    <li key={item.question} className={styles.decisionItem}>
                      <p className={styles.decisionQ}>{item.question}</p>
                      <div className={styles.decisionBranches}>
                        <p className={styles.decisionBranch} data-tone="ok">
                          <span className={styles.branchTag}>
                            {useMl ? "അതെ എങ്കിൽ →" : "If yes →"}
                          </span>{" "}
                          {item.ifYes}
                        </p>
                        <p className={styles.decisionBranch} data-tone="warn">
                          <span className={styles.branchTag}>
                            {useMl ? "അല്ല എങ്കിൽ →" : "If no →"}
                          </span>{" "}
                          {item.ifNo}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <dl className={styles.factsThree}>
              <div className={styles.fact}>
                <dt>{useMl ? "എപ്പോൾ ഉപയോഗിക്കാം" : "When to use"}</dt>
                <dd>
                  <LessonProse text={whenToUse} entries={glossaryEntries} />
                </dd>
              </div>
              <div className={styles.fact}>
                <dt>{useMl ? "സമയം / മെമ്മറി ചെലവ്" : "Cost / Complexity"}</dt>
                <dd>
                  <LessonProse text={complexityOrCost} entries={glossaryEntries} />
                </dd>
              </div>
              <div className={styles.fact} data-tone="warn">
                <dt>{useMl ? "സൂക്ഷിക്കേണ്ടത് (സാധാരണ തെറ്റ്)" : "Watch out (common trap)"}</dt>
                <dd>
                  <LessonProse text={commonTrap} entries={glossaryEntries} />
                </dd>
              </div>
            </dl>

            {realWorldUse ? (
              <div className={styles.guideBlock}>
                <h3 className={styles.subHeading}>
                  {useMl ? "യഥാർത്ഥ ആപ്പുകളിൽ ഉപയോഗം" : "Where real apps use this"}
                </h3>
                <LessonProse text={realWorldUse} entries={glossaryEntries} wide />
              </div>
            ) : null}

            {edgeCases && edgeCases.length > 0 ? (
              <div className={styles.guideBlock}>
                <h3 className={styles.subHeading}>
                  {useMl
                    ? "ശ്രദ്ധിക്കേണ്ട Edge cases (ഇവ വിട്ടുപോകരുത്)"
                    : "Edge cases to check (don't miss these)"}
                </h3>
                <LessonBullets items={edgeCases} entries={glossaryEntries} />
              </div>
            ) : null}

            {seniorEdgeCases && seniorEdgeCases.length > 0 ? (
              <details className={styles.moreVisuals}>
                <summary className={styles.moreVisualsSummary}>
                  {useMl
                    ? `കൂടുതൽ ആഴത്തിലുള്ള കെണികൾ (${String(seniorEdgeCases.length)} അധികം)`
                    : `Deeper traps for senior interviews (${String(seniorEdgeCases.length)}, optional)`}
                </summary>
                <LessonBullets items={seniorEdgeCases} entries={glossaryEntries} />
              </details>
            ) : null}

            {interview ? (
              <div className={styles.interviewBlock}>
                <h3 className={styles.subHeading}>
                  {useMl ? "ഇന്റർവ്യൂ കാഴ്ചപ്പാട്" : "Interview point of view"}
                </h3>
                <div className={styles.promptChips}>
                  {interview.howItIsAsked.map((prompt) => (
                    <span key={prompt} className={styles.promptChip}>
                      {prompt}
                    </span>
                  ))}
                </div>
                <div className={styles.qaList}>
                  {interview.qa.map((item) => (
                    <details key={item.question} className={styles.qaItem}>
                      <summary className={styles.qaQuestion}>{item.question}</summary>
                      <div className={styles.qaAnswer}>
                        <LessonProse text={item.sampleAnswer} entries={glossaryEntries} wide />
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <>
          {card.visual ? <VisualLessonPlayer lesson={card.visual} /> : null}
          <dl className={styles.facts}>
            <div className={styles.fact}>
              <dt>Everyday picture</dt>
              <dd>{card.analogy}</dd>
            </div>
            <div className={styles.fact}>
              <dt>When to use</dt>
              <dd>{card.whenToUse}</dd>
            </div>
            <div className={styles.fact}>
              <dt>Cost / Complexity</dt>
              <dd>{card.complexityOrCost}</dd>
            </div>
            <div className={styles.fact} data-tone="warn">
              <dt>Watch out (common trap)</dt>
              <dd>{card.commonTrap}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  );
}
