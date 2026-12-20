import escapeHtml from "escape-html";
import { Marked, marked } from "marked";
import slugify from "slugify";

// marked removed the `sanitize` option, so raw HTML (block and inline) is escaped by overriding
// the `html` renderer, matching what `sanitize: true` did in marked 4.
const userMarked = new Marked({
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    }
  }
});

/**
 * Renders user-written Markdown (comments, profile bios) to HTML, escaping any raw HTML such as
 * <script> so it shows as text instead of running.
 */
export function renderUserMarkdown(markdown) {
  return userMarked.parse(markdown);
}

/** A table of contents with stable anchors, built from the Markdown's headings. */
export function tableOfContents(markdown) {
  return marked
    .lexer(markdown)
    .filter((token) => token.type === "heading")
    .map((token) => ({
      depth: token.depth,
      text: token.text,
      anchor: slugify(token.text, { lower: true, strict: true })
    }));
}
