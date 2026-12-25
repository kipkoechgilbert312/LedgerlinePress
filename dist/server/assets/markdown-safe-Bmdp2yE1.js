//#region src/components/markdown-safe.ts
/**
* Front-page safe rendering: never show raw Markdown markers (##, **, *) or HTML tags as text.
* Prefer sanitized semantic HTML from the Opera-style editor; strip artifacts from legacy Markdown.
*/
var BLOCKED_TAGS = /<\/?(script|style|iframe|object|embed|form|input|button)[^>]*>/gi;
/** Remove markdown heading/bold/italic markers that leak onto the home page */
function stripMarkdownMarkers(text) {
	if (!text) return "";
	return String(text).replace(/^#{1,6}\s+/gm, "").replace(/\*\*\*(.+?)\*\*\*/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/__(.+?)__/g, "$1").replace(/_(.+?)_/g, "$1").replace(/`{1,3}([^`]+)`{1,3}/g, "$1").replace(/^\s*[-*+]\s+/gm, "• ").replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, " ").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");
}
/** Escape HTML entities when showing plain text */
function escapeHtml(s) {
	return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
/** Convert markdown images to real <img> tags. Never leave ![alt](url) as visible text. */
function markdownImagesToHtml(src) {
	const images = [];
	return {
		html: String(src || "").replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_m, alt, url) => {
			const u = String(url || "").trim();
			if (!u || u.startsWith("javascript:")) return "";
			images.push(u);
			const a = escapeHtml(String(alt || "").slice(0, 200));
			return `<figure class="ll-md-img"><img src="${escapeHtml(u)}" alt="${a}" loading="lazy" class="max-h-[32rem] w-full rounded-xl object-cover" /></figure>`;
		}),
		images
	};
}
/**
* Convert body for public display.
* - If content looks like HTML (from Opera editor), sanitize tags (keep real <img>).
* - If Markdown-like, convert images to <img>, strip markers, format paragraphs.
* Never shows raw Markdown image syntax to readers.
*/
function bodyToSafeHtml(raw) {
	const src = String(raw || "").trim();
	if (!src) return "";
	if (/<\/?(p|h[1-6]|div|br|ul|ol|li|strong|em|a|img|figure)\b/i.test(src)) return markdownImagesToHtml(src).html.replace(BLOCKED_TAGS, "").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/\s(href|src|xlink:href)\s*=\s*(['"])\s*(javascript:|vbscript:|data:text\/html)[^'"]*\2/gi, " $1=$2#$2").replace(/<svg[\s\S]*?<\/svg>/gi, "").replace(/\u0000/g, "");
	const { html: withImages } = markdownImagesToHtml(src);
	return withImages.split(/(<figure class="ll-md-img">[\s\S]*?<\/figure>)/g).map((part) => {
		if (part.startsWith("<figure class=\"ll-md-img\">")) return part;
		const clean = stripMarkdownMarkers(part);
		if (!clean.trim()) return "";
		return clean.split(/\n{2,}/).map((p) => {
			const t = p.trim();
			if (!t) return "";
			return `<p>${escapeHtml(t).replace(/\n/g, "<br/>")}</p>`;
		}).join("");
	}).join("");
}
/** Title/dek for cards: plain text only */
function safePlainText(raw, max = 280) {
	const t = stripMarkdownMarkers(String(raw || "")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
	if (t.length <= max) return t;
	return t.slice(0, max - 1) + "…";
}
/** Alias used by home and cards */
function stripMarkdownPlain(text) {
	return safePlainText(text, 2e3);
}
/** Compatibility renderer used by the Markdown editor and info pages. */
function renderMarkdownSafe(raw) {
	return bodyToSafeHtml(raw);
}
//#endregion
export { stripMarkdownPlain as n, renderMarkdownSafe as t };

//# sourceMappingURL=markdown-safe-Bmdp2yE1.js.map