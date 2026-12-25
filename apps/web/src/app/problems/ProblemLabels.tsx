import type { Difficulty, Pattern } from "@skillforge/shared";
import { Badge } from "../../components/Badge.tsx";
import { DIFFICULTIES, shortPatternName } from "../../lib/problem-text.ts";
import styles from "./problems.module.css";

export function ProblemLabels({
  difficulty,
  patterns,
}: {
  difficulty: Difficulty;
  patterns: Pattern[];
}) {
  const level = DIFFICULTIES.find((d) => d.value === difficulty);
  return (
    <div className={styles.labels}>
      <Badge tone={level?.tone}>{level?.label}</Badge>
      {patterns.map((pattern) => (
        <Badge key={pattern.id}>{shortPatternName(pattern.title)}</Badge>
      ))}
    </div>
  );
}
