import DOMPurify from "dompurify";

const ALLOWED_TAGS = ["p", "br", "strong", "em", "b", "i", "u", "code", "pre", "kbd", "samp", "ul", "ol", "li", "h3", "h4",
  "table", "thead", "tbody", "tr", "th", "td", "caption", "blockquote", "a", "abbr", "dl", "dt", "dd", "figure", "figcaption", "span", "div", "sup", "sub", "hr"];
const ALLOWED_ATTR = ["href", "title", "class", "scope", "colspan", "rowspan", "lang"];

let hooked = false;
function hook() {
  if (hooked) return;
  hooked = true;
  // External links always open safely in a new tab.
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      const href = node.getAttribute("href") ?? "";
      if (!/^(https:\/\/|#)/.test(href)) node.removeAttribute("href");
      else if (href.startsWith("https://")) { node.setAttribute("target", "_blank"); node.setAttribute("rel", "noopener noreferrer"); }
    }
  });
}

/** Sanitise author HTML with a strict allow-list. No scripts, styles, event handlers, forms, iframes or images. */
export function sanitizeHtml(html: string): string {
  hook();
  return DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR: [...ALLOWED_ATTR, "target", "rel"], ALLOW_DATA_ATTR: false });
}

/** Render sanitised HTML into a fresh element (the only place lesson HTML reaches the DOM). */
export function htmlToFragment(html: string): DocumentFragment {
  const t = document.createElement("template");
  t.innerHTML = sanitizeHtml(html);
  return t.content;
}

export function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
