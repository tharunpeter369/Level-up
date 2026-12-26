import type { Pattern } from "@skillforge/shared";
import Form from "next/form";
import Link from "next/link";
import { Button } from "../../components/Button.tsx";
import { DIFFICULTIES, shortPatternName } from "../../lib/problem-text.ts";
import styles from "./problems.module.css";

export interface FilterValues {
  pattern?: string;
  difficulty?: string;
  solved?: string;
}

/** A plain GET form: the filters end up in the URL, so a filtered list can be bookmarked. */
export function ProblemFilters({
  patterns,
  values,
}: {
  patterns: Pattern[];
  values: FilterValues;
}) {
  const isFiltered = Object.values(values).some(Boolean);
  return (
    <Form action="/problems" className={styles.filters}>
      <label className={styles.filter}>
        Pattern
        <select name="pattern" defaultValue={values.pattern}>
          <option value="">All patterns</option>
          {patterns.map((pattern) => (
            <option key={pattern.id} value={pattern.id}>
              {shortPatternName(pattern.title)}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.filter}>
        Difficulty
        <select name="difficulty" defaultValue={values.difficulty}>
          <option value="">Any</option>
          {DIFFICULTIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.filter}>
        Latest attempt
        <select name="solved" defaultValue={values.solved}>
          <option value="">Any</option>
          <option value="yes">Solved without help</option>
          <option value="no">Needed help</option>
        </select>
      </label>
      <Button type="submit">Filter</Button>
      {isFiltered ? (
        <Link href="/problems" className={styles.clearLink}>
          Show all
        </Link>
      ) : null}
    </Form>
  );
}
