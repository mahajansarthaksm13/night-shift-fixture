import { marked, Marked } from "marked";
import slugify from "slugify";

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (text) => text.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);

// marked removed the old `sanitize: true` option, so raw HTML (block and inline) is escaped here
// through the `html` renderer hook, the same as `sanitize: true` did in marked 4.
const userMarked = new Marked({
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    }
  }
});

/**
 * Renders user-written Markdown (comments, profile bios) to HTML.
 * Raw HTML such as <script> is escaped rather than passed through.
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
