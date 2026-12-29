"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef } from "react";

const OPEN_KEY = "skillforge:syllabus:open-modules";
const SCROLL_KEY = "skillforge:syllabus:scroll-y";

function readOpenIds(): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(OPEN_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === "string"));
  } catch {
    return new Set();
  }
}

function writeOpenIds(ids: Set<string>) {
  try {
    window.sessionStorage.setItem(OPEN_KEY, JSON.stringify([...ids]));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function getScrollContainer(): HTMLElement | null {
  const main = document.getElementById("content");
  if (!main) return null;
  const style = window.getComputedStyle(main);
  if (style.overflowY === "auto" || style.overflowY === "scroll") {
    return main;
  }
  return null;
}

function saveScrollPosition() {
  try {
    const container = getScrollContainer();
    const y = container ? container.scrollTop : window.scrollY;
    window.sessionStorage.setItem(SCROLL_KEY, String(Math.round(y)));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function readAndClearScrollPosition(): number | null {
  try {
    const raw = window.sessionStorage.getItem(SCROLL_KEY);
    if (raw === null) return null;
    window.sessionStorage.removeItem(SCROLL_KEY);
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : null;
  } catch {
    return null;
  }
}

/**
 * Remembers which syllabus modules are expanded and restores scroll position
 * when returning from a topic or module checklist page.
 */
export function SyllabusListState({
  isFiltered,
  className,
  children,
}: {
  isFiltered: boolean;
  className?: string;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isFiltered) {
      const openIds = readOpenIds();
      const detailsList = container.querySelectorAll<HTMLDetailsElement>("details[data-module-id]");
      for (const details of detailsList) {
        const id = details.dataset.moduleId;
        if (id) {
          details.open = openIds.has(id);
        }
      }
    }

    function handleToggle(event: Event) {
      if (isFiltered) return;
      const target = event.target;
      if (!(target instanceof HTMLDetailsElement)) return;
      const id = target.dataset.moduleId;
      if (!id) return;

      const openIds = readOpenIds();
      if (target.open) {
        openIds.add(id);
      } else {
        openIds.delete(id);
      }
      writeOpenIds(openIds);
    }

    // Native `<details>` toggle events do not bubble, so listen in the capture phase.
    container.addEventListener("toggle", handleToggle, true);

    const savedY = readAndClearScrollPosition();
    let frame: number | undefined;
    if (savedY !== null) {
      frame = window.requestAnimationFrame(() => {
        const scrollEl = getScrollContainer();
        if (scrollEl) {
          scrollEl.scrollTo({ top: savedY, behavior: "instant" });
        } else {
          window.scrollTo({ top: savedY, behavior: "instant" });
        }
      });
    }

    return () => {
      container.removeEventListener("toggle", handleToggle, true);
      if (frame !== undefined) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [isFiltered]);

  function handleClickCapture(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (target instanceof Element && target.closest("a[href]")) {
      saveScrollPosition();
    }
  }

  return (
    <div ref={containerRef} className={className} onClickCapture={handleClickCapture}>
      {children}
    </div>
  );
}
