import { Marked, marked } from "marked";
import slugify from "slugify";

/**
 * Renders user-written Markdown (comments, profile bios) to HTML.
 *
 * Planted break: marked 4 supports `sanitize: true`, which escapes raw HTML such as <script>.
 * marked 8 removed the option, so after the upgrade raw HTML passes straight through and the XSS
 * test fails. Restoring the protection means choosing and adding a sanitizer (a new dependency and
 * a security decision), which the night shift must leave to a human.
 */
const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// marked >= 8 removed `sanitize`; escape raw HTML tokens the way `sanitize: true` did.
const userMarked = new Marked({
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    }
  }
});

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
