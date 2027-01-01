/**
 * Service-scoped auth identities for ALL LedgerlinePress services.
 *
 * Better Auth requires unique user.email globally. Each service therefore
 * registers under a synthetic email:
 *
 *   {serviceKey}--{local_at_domain}@identity.ledgerline.press
 *
 * Humans always type their real email. Login/register UIs transform it using
 * the active service key (from the pathway: author, heartbridge, employer, …).
 *
 * Uniqueness = UNIQUE(service_key, normalized_human_email).
 * The same human email may exist once per service, never twice inside one service.
 */
import type { ContributorKind } from "@/components/role-register-panel";

/** Canonical keys for every known pathway (extra string keys still work). */
export const SERVICE_KEYS: Record<string, string> = {
  author: "author",
  community_reporter: "reporter",
  reporter: "reporter",
  hope_contributor: "hope",
  hope: "hope",
  heartbridge: "heartbridge",
  soko_seller: "soko",
  soko: "soko",
  employer: "employer",
  open_feed: "openfeed",
  openfeed: "openfeed",
  savings: "wealth",
  wealth: "wealth",
  career_seeker: "seeker",
  seeker: "seeker",
  business_connect: "business",
  business: "business",
  subscriber: "reader",
  reader: "reader",
  member: "reader",
  admin: "admin",
  staff: "admin",
  advertiser: "advertiser",
  community: "community",
  entertainment: "entertainment",
  meme: "entertainment",
  creator: "entertainment",
  event_organizer: "events",
  organizer: "events",
  events: "events",
};

/** Human-readable labels for modals / docs. */
export const SERVICE_LABELS: Record<string, string> = {
  author: "Author",
  community_reporter: "Community reporter",
  hope_contributor: "Hope contributor",
  heartbridge: "HeartBridge",
  soko_seller: "SokoHub seller",
  employer: "Employer",
  open_feed: "Open Feed",
  savings: "Wealth Builder",
  career_seeker: "Job seeker",
  business_connect: "Business Connect",
  subscriber: "Reader",
  admin: "Staff / Admin",
  advertiser: "Advertiser",
  community: "Community",
  entertainment: "Entertainment",
  event_organizer: "EventsHub organizer",
  organizer: "EventsHub organizer",
  events: "EventsHub",
};

export function normalizeHumanEmail(email: string): string {
  return String(email || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

/** Stable short key for any pathway string. */
export function serviceKeyFor(kind: ContributorKind | string): string {
  const raw = String(kind || "subscriber").trim().toLowerCase();
  if (SERVICE_KEYS[raw]) return SERVICE_KEYS[raw];
  // Unknown future services: slugify so they still isolate independently.
  const slug = raw.replace(/[^a-z0-9]+/g, "").slice(0, 24);
  return slug || "member";
}

export function toServiceAuthEmail(kind: ContributorKind | string, humanEmail: string): string {
  const norm = normalizeHumanEmail(humanEmail);
  if (!norm || !norm.includes("@")) {
    throw new Error("Enter a valid email address.");
  }
  const key = serviceKeyFor(kind);
  const safe = norm
    .replace(/@/g, "_at_")
    .replace(/\+/g, "_plus_")
    .replace(/[^a-z0-9._-]/gi, "_")
    .slice(0, 64);
  return `${key}--${safe}@identity.ledgerline.press`;
}

export function isServiceAuthEmail(email: string): boolean {
  const e = normalizeHumanEmail(email);
  return e.endsWith("@identity.ledgerline.press") && e.includes("--");
}

export function fromServiceAuthEmail(authEmail: string): string | null {
  const e = normalizeHumanEmail(authEmail);
  if (!isServiceAuthEmail(e)) return null;
  const local = e.split("@")[0] || "";
  const idx = local.indexOf("--");
  if (idx < 0) return null;
  return local.slice(idx + 2).replace(/_at_/g, "@").replace(/_plus_/g, "+");
}

export function serviceKeyFromAuthEmail(authEmail: string): string | null {
  const e = normalizeHumanEmail(authEmail);
  if (!isServiceAuthEmail(e)) return null;
  const local = e.split("@")[0] || "";
  const idx = local.indexOf("--");
  if (idx < 0) return null;
  return local.slice(0, idx);
}

/** Map URL segment → ContributorKind / service kind. */
export function kindFromAuthPath(pathname: string): string {
  const p = String(pathname || "").toLowerCase();
  if (p.includes("/login/author") || p.includes("/register/author")) return "author";
  if (p.includes("/login/reporter") || p.includes("/register/reporter")) return "community_reporter";
  if (p.includes("/login/hope") || p.includes("/register/hope")) return "hope_contributor";
  if (p.includes("/login/heartbridge") || p.includes("/register/heartbridge")) return "heartbridge";
  if (p.includes("/login/soko") || p.includes("/register/soko")) return "soko_seller";
  if (p.includes("/login/employer") || p.includes("/register/employer")) return "employer";
  if (p.includes("/login/open-feed") || p.includes("/register/open-feed")) return "open_feed";
  if (p.includes("/login/savings") || p.includes("/register/savings")) return "savings";
  if (p.includes("/login/seeker") || p.includes("/register/seeker")) return "career_seeker";
  if (p.includes("/login/business") || p.includes("/register/business")) return "business_connect";
  if (p.includes("/login/admin")) return "admin";
  if (p.includes("/login/entertainment") || p.includes("/register/entertainment")) return "entertainment";
  if (p.includes("/login/events") || p.includes("/register/events")) return "event_organizer";
  if (p.includes("/login/advertiser") || p.includes("/register/advertiser")) return "advertiser";
  if (p.includes("/register/reader")) return "subscriber";
  if (p.includes("/login") || p.includes("/register")) return "subscriber";
  return "subscriber";
}

/** Where mail should go. Empty when a long address was cut short and cannot be recovered safely. */
export function deliverableAddress(email: string): string {
  if (!isServiceAuthEmail(email)) return email;
  const safe = email.split("@")[0]?.split("--").slice(1).join("--") || "";
  return safe.length >= 64 ? "" : fromServiceAuthEmail(email) || "";
}
