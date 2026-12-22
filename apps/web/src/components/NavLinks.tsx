"use client"; // needs the current URL, which changes in the browser without a page reload

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrentSection, NAV_ITEMS } from "../lib/navigation.ts";
import styles from "./NavLinks.module.css";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={styles.nav}>
      <ul className={styles.list}>
        {NAV_ITEMS.map(({ href, label }) => (
          <li key={href}>
            {/* aria-current tells screen readers where you are; the CSS styles that attribute. */}
            <Link
              href={href}
              className={styles.link}
              aria-current={isCurrentSection(href, pathname) ? "page" : undefined}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
