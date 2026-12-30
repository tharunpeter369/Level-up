import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ActiveTimer } from "./ActiveTimer.tsx";
import styles from "./AppShell.module.css";
import { GlobalSearch } from "./GlobalSearch.tsx";
import { NavLinks } from "./NavLinks.tsx";
import { SearchData } from "./SearchData.tsx";
import { SystemStatus } from "./SystemStatus.tsx";
import { TimerIndicator } from "./TimerIndicator.tsx";
import { TopBar } from "./TopBar.tsx";

/** The frame around every page: pinned left rail, pinned top bar (Back + breadcrumb), scrolling main canvas. */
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
          <Suspense fallback={<TimerIndicator session={null} idleText="Checking the timer…" />}>
            <ActiveTimer />
          </Suspense>
        </div>
      </header>

      <div className={styles.topbar}>
        <TopBar
          search={
            <Suspense fallback={<GlobalSearch items={[]} isLoading />}>
              <SearchData />
            </Suspense>
          }
        />
      </div>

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
