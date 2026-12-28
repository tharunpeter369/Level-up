"use client";

import type { StudyCard } from "@skillforge/shared";
import { useState } from "react";
import styles from "./TopicStudyCard.module.css";
import { VisualLessonPlayer } from "./VisualLessonPlayer.tsx";

export function TopicStudyCard({ card }: { card: StudyCard }) {
  const [paperMode, setPaperMode] = useState(false);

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
        </div>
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

      <p className={styles.oneLiner}>{card.oneLiner}</p>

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
    </section>
  );
}
