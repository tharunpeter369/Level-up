import Markdown from "react-markdown";

/** Renders topic Markdown safely: no raw HTML (no rehype-raw) and safe link attributes (NOTE-2, NOTE-3). */
export function TopicNotePreview({ markdown }: { markdown: string }) {
  return (
    <Markdown
      components={{
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ),
      }}
    >
      {markdown}
    </Markdown>
  );
}
