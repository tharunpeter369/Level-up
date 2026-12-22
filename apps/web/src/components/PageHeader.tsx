import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

/** The page title, with the page's main action on the right. */
export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {action}
    </div>
  );
}
