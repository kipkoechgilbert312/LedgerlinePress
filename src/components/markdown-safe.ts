/**
 * Front-page safe rendering: never show raw Markdown markers (##, **, *) or HTML tags as text.
 * Prefer sanitized semantic HTML from the Opera-style editor; strip artifacts from legacy Markdown.
 */

const BLOCKED_TAGS = /<\/?(script|style|iframe|object|embed|form|input|button)[^>]*>/gi;

/** Remove markdown heading/bold/italic markers that leak onto the home page */
export function stripMarkdownMarkers(text: string): string {
  if (!text) return "";
  return String(text)
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*\*(.+?)\*\*\*/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    .replace(/`{1,3}([^`]+)`{1,3}/g, "$1")
    .replace(/^\s*[-*+]\s+/gm, "• ")
    // Keep image URLs out of plain-text stripping — handled separately in bodyToSafeHtml
    .replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");
}

/** Escape HTML entities when showing plain text */
export function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Convert markdown images to real <img> tags. Never leave ![alt](url) as visible text. */
function markdownImagesToHtml(src: string): { html: string; images: string[] } {
  const images: string[] = [];
  const html = String(src || "").replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
    (_m, alt: string, url: string) => {
      const u = String(url || "").trim();
      if (!u || u.startsWith("javascript:")) return "";
      images.push(u);
      const a = escapeHtml(String(alt || "").slice(0, 200));
      return `<figure class="ll-md-img"><img src="${escapeHtml(u)}" alt="${a}" loading="lazy" class="max-h-[32rem] w-full rounded-xl object-cover" /></figure>`;
    },
  );
  return { html, images };
}

/**
 * Convert body for public display.
 * - If content looks like HTML (from Opera editor), sanitize tags (keep real <img>).
 * - If Markdown-like, convert images to <img>, strip markers, format paragraphs.
 * Never shows raw Markdown image syntax to readers.
 */
export function bodyToSafeHtml(raw: string): string {
  const src = String(raw || "").trim();
  if (!src) return "";

  const looksHtml = /<\/?(p|h[1-6]|div|br|ul|ol|li|strong|em|a|img|figure)\b/i.test(src);
  if (looksHtml) {
    // Still convert any leftover markdown images mixed into HTML bodies
    const withImgs = markdownImagesToHtml(src).html;
    return withImgs
      .replace(BLOCKED_TAGS, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/\s(href|src|xlink:href)\s*=\s*(['"])\s*(javascript:|vbscript:|data:text\/html)[^'"]*\2/gi, ' $1=$2#$2')
      .replace(/<svg[\s\S]*?<\/svg>/gi, "")
      .replace(/\u0000/g, "");
  }

  // Legacy markdown path — images first, then strip other markers
  const { html: withImages } = markdownImagesToHtml(src);
  // Split on figure blocks so images stay as real HTML, not escaped
  const parts = withImages.split(/(<figure class="ll-md-img">[\s\S]*?<\/figure>)/g);
  return parts
    .map((part) => {
      if (part.startsWith('<figure class="ll-md-img">')) return part;
      const clean = stripMarkdownMarkers(part);
      if (!clean.trim()) return "";
      return clean
        .split(/\n{2,}/)
        .map((p) => {
          const t = p.trim();
          if (!t) return "";
          return `<p>${escapeHtml(t).replace(/\n/g, "<br/>")}</p>`;
        })
        .join("");
    })
    .join("");
}

/** Title/dek for cards: plain text only */
export function safePlainText(raw: string, max = 280): string {
  const t = stripMarkdownMarkers(String(raw || ""))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1) + "…";
}


/** Alias used by home and cards */
export function stripMarkdownPlain(text: string): string {
  return safePlainText(text, 2000);
}

/** Compatibility renderer used by the Markdown editor and info pages. */
export function renderMarkdownSafe(raw: string): string {
  return bodyToSafeHtml(raw);
}
