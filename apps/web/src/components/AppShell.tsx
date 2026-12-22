import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import styles from "./AppShell.module.css";
import { NavLinks } from "./NavLinks.tsx";
import { SystemStatus } from "./SystemStatus.tsx";
import { TimerIndicator } from "./TimerIndicator.tsx";

/** The frame around every page: navigation, running timer, page content, system status. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <a href="#content" className={styles.skip}>
        Skip to content
      </a>

      <header className={styles.side}>
        <Link href="/" className={styles.brand}>
          SkillForge
        </Link>
        <NavLinks />
        <div className={styles.timer}>
          {/* Task 6 passes the running session here. */}
          <TimerIndicator session={null} />
        </div>
      </header>

      <div className={styles.page}>
        <main id="content" tabIndex={-1} className={styles.content}>
          {children}
        </main>
        <footer className={styles.footer}>
          {/* Suspense: the page appears at once, and the status fills in when the API answers. */}
          <Suspense fallback="Checking the API…">
            <SystemStatus />
          </Suspense>
        </footer>
      </div>
    </div>
  );
}
