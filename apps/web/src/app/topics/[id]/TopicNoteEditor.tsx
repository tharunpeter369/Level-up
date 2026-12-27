"use client";

// Markdown note editor with safe live preview, Ctrl/Cmd+S, and unsaved-changes guard (NOTE-1..5).
import { MAX_NOTE_LENGTH, type TopicNote } from "@skillforge/shared";
import { useCallback, useEffect, useId, useRef, useState, useTransition } from "react";
import { Button } from "../../../components/Button.tsx";
import { formatNoteSavedAt, isNoteDirty } from "../../../lib/note-text.ts";
import { saveTopicNote } from "../../syllabus/actions.ts";
import styles from "./TopicNoteEditor.module.css";
import { TopicNotePreview } from "./TopicNotePreview.tsx";

type NoteTab = "edit" | "preview";

const UNSAVED_MESSAGE = "You have unsaved note changes. Leave this page without saving?";

export function TopicNoteEditor({
  topicId,
  initialNote,
}: {
  topicId: string;
  initialNote: TopicNote | null;
}) {
  const [draft, setDraft] = useState(initialNote?.bodyMd ?? "");
  const [savedBody, setSavedBody] = useState(initialNote?.bodyMd ?? "");
  const [savedAt, setSavedAt] = useState<string | null>(initialNote?.updatedAt ?? null);
  const [tab, setTab] = useState<NoteTab>("edit");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const headingId = useId();
  const inputId = useId();
  const editTabId = useId();
  const previewTabId = useId();
  const editPanelId = useId();
  const previewPanelId = useId();
  const editTabRef = useRef<HTMLButtonElement>(null);
  const previewTabRef = useRef<HTMLButtonElement>(null);

  const dirty = isNoteDirty(draft, savedBody);
  const overLimit = draft.length > MAX_NOTE_LENGTH;

  const handleSave = useCallback(() => {
    if (isPending || overLimit) return;
    if (!isNoteDirty(draft, savedBody)) return;

    setError(null);
    const bodyToSave = draft;
    startTransition(async () => {
      const result = await saveTopicNote(topicId, bodyToSave);
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      setSavedBody(result.note?.bodyMd ?? "");
      setSavedAt(result.note?.updatedAt ?? null);
      if (result.note === null && bodyToSave.trim().length === 0) {
        setDraft((current) => (current === bodyToSave ? "" : current));
      }
    });
  }, [draft, isPending, overLimit, savedBody, topicId]);

  // Guard tab close, reload, and external navigation when there are unsaved edits (NOTE-4).
  useEffect(() => {
    if (!dirty) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [dirty]);

  // Guard in-app Next.js <Link> navigation in capture phase before the router swaps pages.
  useEffect(() => {
    if (!dirty) return;
    function onDocumentClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      const destination = new URL(anchor.href, window.location.href);
      if (destination.protocol !== "http:" && destination.protocol !== "https:") return;
      if (destination.href === window.location.href) return;

      if (!window.confirm(UNSAVED_MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    document.addEventListener("click", onDocumentClick, true);
    return () => {
      document.removeEventListener("click", onDocumentClick, true);
    };
  }, [dirty]);

  // Global Ctrl/Cmd+S shortcut so saving works in both Edit and Preview tabs (NOTE-4).
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        handleSave();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [handleSave]);

  function onTabKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next: NoteTab = tab === "edit" ? "preview" : "edit";
    setTab(next);
    if (next === "edit") editTabRef.current?.focus();
    else previewTabRef.current?.focus();
  }

  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <div className={styles.header}>
        <h2 id={headingId} className={styles.heading}>
          Notes
        </h2>
        <div role="tablist" aria-label="Note view" className={styles.tabs} onKeyDown={onTabKeyDown}>
          <button
            ref={editTabRef}
            id={editTabId}
            type="button"
            role="tab"
            aria-selected={tab === "edit"}
            aria-controls={editPanelId}
            tabIndex={tab === "edit" ? 0 : -1}
            className={styles.tab}
            onClick={() => {
              setTab("edit");
            }}
          >
            Edit
          </button>
          <button
            ref={previewTabRef}
            id={previewTabId}
            type="button"
            role="tab"
            aria-selected={tab === "preview"}
            aria-controls={previewPanelId}
            tabIndex={tab === "preview" ? 0 : -1}
            className={styles.tab}
            onClick={() => {
              setTab("preview");
            }}
          >
            Preview
          </button>
        </div>
      </div>

      {tab === "edit" ? (
        <div id={editPanelId} role="tabpanel" aria-labelledby={editTabId} className={styles.panel}>
          <label htmlFor={inputId} className={styles.srOnly}>
            Markdown note
          </label>
          <textarea
            id={inputId}
            className={styles.textarea}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (error) setError(null);
            }}
            maxLength={MAX_NOTE_LENGTH}
            placeholder="Write your notes in Markdown (headings, lists, links, `code`, and fenced code blocks)..."
          />
        </div>
      ) : (
        <div
          id={previewPanelId}
          role="tabpanel"
          aria-labelledby={previewTabId}
          className={styles.preview}
        >
          {draft.trim().length === 0 ? (
            <p className={styles.previewEmpty}>Nothing to preview yet.</p>
          ) : (
            <TopicNotePreview markdown={draft} />
          )}
        </div>
      )}

      <div className={styles.footer}>
        <div className={styles.statusRow} aria-live="polite">
          {isPending ? (
            <span>Saving…</span>
          ) : dirty ? (
            <span className={styles.dirty}>Unsaved changes</span>
          ) : savedAt ? (
            <span>
              Last saved{" "}
              <time dateTime={savedAt} suppressHydrationWarning>
                {formatNoteSavedAt(savedAt)}
              </time>
            </span>
          ) : (
            <span>Not saved yet</span>
          )}
          <span className={styles.counter}>
            {draft.length.toLocaleString("en-US")} / {MAX_NOTE_LENGTH.toLocaleString("en-US")}
          </span>
        </div>

        <div className={styles.saveGroup}>
          <span className={styles.shortcut}>Ctrl/Cmd+S</span>
          <Button disabled={isPending || !dirty || overLimit} onClick={handleSave}>
            {isPending ? "Saving…" : "Save note"}
          </Button>
        </div>
      </div>

      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
    </section>
  );
}
