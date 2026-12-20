import { DEFAULT_CATEGORIES } from "./categories";

/** Prefer chrome.categories when available; this uses the admin fallback list only. */
export function categoryLabel(slug: string, categories?: { slug: string; label: string }[]): string {
  const list = categories && categories.length ? categories : DEFAULT_CATEGORIES;
  return list.find((c) => c.slug === slug)?.label ?? slug;
}

export function money(cents: number, currency = "KES"): string {
  const neg = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const major = Math.floor(abs / 100);
  const minor = String(abs % 100).padStart(2, "0");
  const grouped = String(major).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg ? "−" : ""}${currency} ${grouped}.${minor}`;
}

export function kindLabel(kind: string): string {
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

export function statusLabel(status: string): string {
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
export function relativeTime(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return "";
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 45) return "Just now";
  if (sec < 90) return "1 minute ago";
  if (sec < 3600) return `${Math.floor(sec / 60)} minutes ago`;
  if (sec < 5400) return "1 hour ago";
  if (sec < 86400) return `${Math.floor(sec / 3600)} hours ago`;
  if (sec < 172800) return "1 day ago";
  if (sec < 604800) return `${Math.floor(sec / 86400)} days ago`;
  if (sec < 2592000) return `${Math.floor(sec / 604800)} weeks ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function postedMeta(publishedOn: string, authorName: string, authorHandle?: string): string {
  const time = relativeTime(publishedOn);
  const who = authorHandle ? `${authorName}` : authorName;
  return `${who} · ${time || publishedOn}`;
}
