import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Button.module.css";

/** Looks like a Button, but goes to another page. */
export function ButtonLink({
  href,
  variant = "secondary",
  children,
}: {
  href: string;
  variant?: "primary" | "secondary";
  children: ReactNode;
}) {
  return (
    <Link href={href} className={styles.button} data-variant={variant}>
      {children}
    </Link>
  );
}
