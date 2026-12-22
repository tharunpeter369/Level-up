import type { ReactNode } from "react";
import styles from "./Badge.module.css";

/** A short label. The tone supports the text and never replaces it. */
export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "ok" | "warn" | "bad";
  children: ReactNode;
}) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {children}
    </span>
  );
}
