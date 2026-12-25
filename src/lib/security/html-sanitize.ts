/**
 * Server-side HTML sanitizer for user-generated content before storage/display.
 * Complements client markdown-safe.ts — strips scripts, handlers, and dangerous URLs.
 */

const BLOCKED_TAGS =
  /<\/?(?:script|style|iframe|object|embed|form|input|button|textarea|select|option|meta|link|base|svg|math|applet|frame|frameset)[^>]*>/gi;

const EVENT_ATTR = /\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;

const DANGEROUS_URL = /\s(href|src|xlink:href|action)\s*=\s*(['"])\s*(javascript:|vbscript:|data:text\/html)/gi;

export function sanitizeHtml(raw: string, max = 200_000): string {
  let s = String(raw || "").slice(0, max);
  s = s.replace(BLOCKED_TAGS, "");
  s = s.replace(EVENT_ATTR, "");
  s = s.replace(DANGEROUS_URL, ' $1=$2#');
  // Remove null bytes
  s = s.replace(/\u0000/g, "");
  return s;
}

export function stripAllTags(raw: string, max = 5000): string {
  return String(raw || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}
