"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import styles from "./TopBar.module.css";

interface RouteMeta {
  label: string;
  parent?: { href: string; label: string };
}

function describePath(pathname: string): RouteMeta {
  if (pathname === "/") return { label: "Dashboard" };
  if (pathname === "/syllabus") return { label: "Syllabus" };
  if (pathname.startsWith("/modules/")) {
    return { label: "Module checklist", parent: { href: "/syllabus", label: "Syllabus" } };
  }
  if (pathname.startsWith("/topics/")) {
    return { label: "Lesson", parent: { href: "/syllabus", label: "Syllabus" } };
  }
  if (pathname === "/problems") return { label: "Problems" };
  if (pathname === "/problems/new") {
    return { label: "Log problem", parent: { href: "/problems", label: "Problems" } };
  }
  if (pathname.endsWith("/edit") && pathname.startsWith("/problems/")) {
    const id = pathname.split("/")[2];
    return {
      label: "Edit problem",
      parent: { href: id ? `/problems/${id}` : "/problems", label: "Problem" },
    };
  }
  if (pathname.startsWith("/problems/")) {
    return { label: "Problem detail", parent: { href: "/problems", label: "Problems" } };
  }
  if (pathname === "/sessions") return { label: "Sessions" };
  if (pathname === "/design") return { label: "Design system" };
  return { label: "SkillForge" };
}

/**
 * Fixed top header bar: circular Back button, breadcrumb, centered global search, and Log problem action.
 * Never scrolls off screen while reading long lessons.
 */
export function TopBar({ search }: { search?: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const meta = describePath(pathname);
  const canGoBack = pathname !== "/";

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push(meta.parent?.href ?? "/");
  }

  return (
    <div className={styles.bar} role="region" aria-label="Page navigation bar">
      <div className={styles.left}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={handleBack}
          disabled={!canGoBack}
          aria-label={meta.parent ? `Go back to ${meta.parent.label}` : "Go back"}
          title={meta.parent ? `Back to ${meta.parent.label}` : "Back"}
        >
          <span aria-hidden="true">←</span>
        </button>

        <nav aria-label="Breadcrumb" className={styles.crumbs}>
          {meta.parent ? (
            <>
              <Link href={meta.parent.href} className={styles.crumbLink}>
                {meta.parent.label}
              </Link>
              <span className={styles.crumbSep} aria-hidden="true">
                /
              </span>
            </>
          ) : null}
          <span className={styles.crumbCurrent}>{meta.label}</span>
        </nav>
      </div>

      {search ? <div className={styles.center}>{search}</div> : null}

      <div className={styles.right}>
        <Link href="/problems/new" className={styles.quickAction}>
          + Log problem
        </Link>
      </div>
    </div>
  );
}
