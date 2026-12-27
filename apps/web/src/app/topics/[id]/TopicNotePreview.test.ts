import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TopicNotePreview } from "./TopicNotePreview.tsx";

function render(markdown: string): string {
  return renderToStaticMarkup(createElement(TopicNotePreview, { markdown }));
}

describe("TopicNotePreview", () => {
  it("renders headings, lists, links, inline code, and fenced code blocks (NOTE-2)", () => {
    const md = [
      "# Heading",
      "",
      "- One",
      "- Two",
      "",
      "See [Docs](https://example.com) and `inline()`.",
      "",
      "```ts",
      "const x = 1;",
      "```",
    ].join("\n");

    const html = render(md);
    expect(html).toContain("<h1>Heading</h1>");
    expect(html).toContain("<ul>");
    expect(html).toContain("<li>One</li>");
    expect(html).toContain(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Docs</a>',
    );
    expect(html).toContain("<code>inline()</code>");
    expect(html).toContain('<pre><code class="language-ts">const x = 1;\n</code></pre>');
  });

  it("shows raw HTML as escaped text and strips dangerous link URLs (NOTE-3)", () => {
    const md = [
      "<script>alert(1)</script>",
      "",
      "<img src=x onerror=alert(1)>",
      "",
      "[bad](javascript:alert(1))",
    ].join("\n");

    const html = render(md);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
  });
});
