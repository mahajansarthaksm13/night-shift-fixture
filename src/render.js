import { Marked, marked } from "marked";
import slugify from "slugify";

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);

/** Mirrors marked 4's `sanitize` URL check: javascript:, vbscript: and data: URLs are dropped. */
function isUnsafeUrl(href) {
  let decoded;
  try {
    decoded = decodeURIComponent(href);
  } catch {
    return true;
  }
  const protocol = decoded.replace(/[^\w:]/g, "").toLowerCase();
  return /^(javascript|vbscript|data):/.test(protocol);
}

/**
 * marked 4's `sanitize: true` was removed in marked 8, so this instance restores its behaviour with
 * renderer overrides: raw HTML is escaped rather than passed through, and links or images with an
 * unsafe URL render only their text. Returning false falls back to marked's default renderer.
 */
const userMarked = new Marked({
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    },
    link({ href, tokens }) {
      return isUnsafeUrl(href) ? this.parser.parseInline(tokens) : false;
    },
    image({ href, text }) {
      return isUnsafeUrl(href) ? escapeHtml(text) : false;
    }
  }
});

/** Renders user-written Markdown (comments, profile bios) to HTML, escaping any raw HTML. */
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
