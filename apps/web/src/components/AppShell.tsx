import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ActiveTimer } from "./ActiveTimer.tsx";
import styles from "./AppShell.module.css";
import { NavLinks } from "./NavLinks.tsx";
import { SystemStatus } from "./SystemStatus.tsx";
import { TimerIndicator } from "./TimerIndicator.tsx";

/** The frame around every page: left rail (nav + timer + status) and calm main canvas. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <a href="#content" className={styles.skip}>
        Skip to content
      </a>

      <header className={styles.side}>
        <Link href="/" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            S
          </span>
          <span>SkillForge</span>
        </Link>
        <NavLinks />
        <div className={styles.timer}>
          <Suspense fallback={<TimerIndicator session={null} />}>
            <ActiveTimer />
          </Suspense>
        </div>
      </header>

      <main id="content" tabIndex={-1} className={styles.content}>
        <div className={styles.inner}>{children}</div>
      </main>

      <footer className={styles.footer}>
        {/* Suspense: the page appears at once, and the status fills in when the API answers. */}
        <Suspense fallback="Checking the API…">
          <SystemStatus />
        </Suspense>
      </footer>
    </div>
  );
}
