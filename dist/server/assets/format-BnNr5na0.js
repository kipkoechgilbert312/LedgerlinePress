import { t as DEFAULT_CATEGORIES } from "./categories-CeRJikvf.js";
//#region src/lib/news/format.ts
/** Prefer chrome.categories when available; this uses the admin fallback list only. */
function categoryLabel(slug, categories) {
	return (categories && categories.length ? categories : DEFAULT_CATEGORIES).find((c) => c.slug === slug)?.label ?? slug;
}
function money(cents, currency = "KES") {
	const neg = cents < 0;
	const abs = Math.abs(Math.round(cents));
	const major = Math.floor(abs / 100);
	const minor = String(abs % 100).padStart(2, "0");
	const grouped = String(major).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	return `${neg ? "−" : ""}${currency} ${grouped}.${minor}`;
}
function kindLabel(kind) {
	switch (kind) {
		case "post": return "Approved story";
		case "view": return "Unique read";
		case "like": return "Like";
		case "share": return "Share";
		case "comment": return "Comment";
		case "referral": return "Referral";
		default: return kind;
	}
}
function statusLabel(status) {
	switch (status) {
		case "pending": return "With the editor";
		case "revision": return "Needs a revision";
		case "approved": return "Approved";
		case "rejected": return "Declined";
		case "draft": return "Draft";
		default: return status;
	}
}
/** Relative time for Opera-style cards: "2 hours ago", "3 days ago" */
function relativeTime(isoOrDate) {
	if (!isoOrDate) return "";
	const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
	if (Number.isNaN(d.getTime())) return String(isoOrDate);
	const sec = Math.floor((Date.now() - d.getTime()) / 1e3);
	if (sec < 45) return "Just now";
	if (sec < 90) return "1 minute ago";
	if (sec < 3600) return `${Math.floor(sec / 60)} minutes ago`;
	if (sec < 5400) return "1 hour ago";
	if (sec < 86400) return `${Math.floor(sec / 3600)} hours ago`;
	if (sec < 172800) return "1 day ago";
	if (sec < 604800) return `${Math.floor(sec / 86400)} days ago`;
	if (sec < 2592e3) return `${Math.floor(sec / 604800)} weeks ago`;
	return d.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric"
	});
}
//#endregion
export { statusLabel as a, relativeTime as i, kindLabel as n, money as r, categoryLabel as t };

//# sourceMappingURL=format-BnNr5na0.js.map