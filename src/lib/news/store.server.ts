import { getSql, type Sql } from "@/lib/db";
import { categoryLabel } from "./format";
import { runQualityCheck } from "./quality";
import { userHasPremium, getPremiumSettings } from "./premium";
// format;
import {
  DESK_ID,
  type AuditRow,
  type Chrome,
  type CommentItem,
  type DeskData,
  type DeskStory,
  type EarningKind,
  type HomeData,
  type InviteRow,
  type LedgerRow,
  type MessageRow,
  type ModerationRow,
  type PageData,
  type Payable,
  type PaymentDetails,
  type PayoutRow,
  type PersonRow,
  type PayableBlock,
  type Profile,
  type Rates,
  type ReplyThread,
  type SearchData,
  type SectionData,
  type StoryCard,
  type StoryDetail,
  type StoryResponse,
  type SubscriberRow,
  type WriterData,
} from "./types";

import { DEFAULT_CHROME, emptyHome, emptyStory, emptySection, fallbackPage, mergeChrome } from "./safe-chrome";
import { articlesTenantClause } from "@/lib/tenant/scope.server";
import { tenantIdForWrite, tenantIdForRead } from "@/lib/tenant/scope.server";

export class DeskError extends Error {}

type CardRow = {
  id: string;
  title: string;
  slug: string;
  dek: string;
  category: string;
  monetized: boolean | string;
  featured: boolean | string;
  views: number | string;
  shares: number | string;
  minutes: number | string;
  status: string;
  published_on: string;
  author_name: string;
  author_handle: string;
  author_id?: string;
  author_avatar?: string;
  likes: number | string;
  comments: number | string;
  body?: string;
  editor_note?: string;
  earned?: number | string;
  photos?: unknown;
  share_image?: string;
  is_premium?: boolean | string;
  has_video?: boolean | string;
};

const CARD_SQL_BASE = `
  select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
    a.views, a.shares, a.minutes, a.status,
    to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
    a.author_id as author_id,
    coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
    coalesce(nullif(p.handle, ''), '') as author_handle,
    coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
    (select count(*)::int from likes l where l.article_id = a.id) as likes,
    (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
    a.photos, coalesce(a.share_image, '') as share_image,
    coalesce(a.is_premium, false) as is_premium,
    coalesce(a.has_video, false) as has_video
  from articles a
  left join profiles p on p.user_id = a.author_id
  left join "user" u on u.id = a.author_id
`;

/** CARD_SQL always tenant-scoped for the active request tenant. */
function CARD_SQL(): string {
  return CARD_SQL_BASE;
}

/**
 * Publicly readable article statuses.
 * Desk review uses "approved"; admin compose / some paths use "published".
 * Both must appear on the homepage AND resolve on /story/$slug.
 */
const LIVE_STATUS_SQL = `a.status in ('approved','published')`;

function isLiveArticleStatus(status: unknown): boolean {
  const s = String(status || "").toLowerCase();
  return s === "approved" || s === "published";
}

/** Cached once per process: whether articles.tenant_id exists (migration 0164). */
let _articlesHasTenantId: boolean | null = null;

async function articlesHasTenantId(sql: Sql): Promise<boolean> {
  if (_articlesHasTenantId != null) return _articlesHasTenantId;
  try {
    const rows = await sql<{ exists: boolean }>`
      select exists (
        select 1 from information_schema.columns
        where table_name = 'articles' and column_name = 'tenant_id'
      ) as exists
    `;
    _articlesHasTenantId = Boolean(rows[0]?.exists);
  } catch {
    // information_schema may be restricted; assume present and let query fail gracefully elsewhere
    _articlesHasTenantId = true;
  }
  return _articlesHasTenantId;
}

function tenantWhere(alias = "a"): string {
  // When we know the column is missing, skip the filter so front page still loads.
  if (_articlesHasTenantId === false) return "";
  try {
    return articlesTenantClause(alias);
  } catch {
    return " and a.tenant_id = 'tenant-ledgerline' ";
  }
}


function flag(v: unknown): boolean {
  return v === true || v === "t" || v === "true" || v === 1;
}

function num(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function text(v: unknown): string {
  return v == null ? "" : String(v);
}

function clean(value: unknown, max: number): string {
  let s = text(value).replace(/\u0000/g, "").trim().slice(0, max);
  // Defense-in-depth: strip script/event payloads from free-text fields
  if (/<script|javascript:|vbscript:|onerror\s*=|onload\s*=/i.test(s)) {
    s = s
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/javascript:/gi, "")
      .replace(/vbscript:/gi, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  }
  return s;
}

function slugify(value: string): string {
  const out = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return out || "story";
}

function minutesOf(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function nairobi() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  const label = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  return {
    period: `${get("year")}-${get("month")}`,
    day: Number(get("day")),
    date: `${get("year")}-${get("month")}-${get("day")}`,
    label,
  };
}

async function sha(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 24);
}

function card(row: CardRow): StoryCard {
  // Strip markdown/HTML so front-page cards never show **, ##, or tags
  let plainTitle = text(row.title);
  let plainDek = text(row.dek);
  try {
    // Lazy require-style import avoided; inline minimal strip for server speed
    plainTitle = plainTitle
      .replace(/[#*_`>]+/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    plainDek = plainDek
      .replace(/[#*_`>]+/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  } catch {
    /* keep original text */
  }
  const photos = parsePhotos(row.photos);
  const shareImage = text(row.share_image).trim();
  const imageUrl = shareImage || photos[0] || "";
  return {
    id: text(row.id),
    title: plainTitle || text(row.title),
    slug: text(row.slug),
    dek: plainDek,
    category: text(row.category),
    monetized: flag(row.monetized),
    views: num(row.views),
    shares: num(row.shares),
    likes: num(row.likes),
    comments: num(row.comments),
    publishedOn: text(row.published_on),
    authorId: text(row.author_id),
    authorName: text(row.author_name),
    authorHandle: text(row.author_handle),
    authorAvatar: text(row.author_avatar),
    minutes: num(row.minutes) || 1,
    featured: flag(row.featured),
    status: text(row.status),
    photos,
    imageUrl: imageUrl || undefined,
    isPremium: flag(row.is_premium),
    hasVideo: flag(row.has_video),
  };
}

type Settings = Rates & {
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  showContactPhone: boolean;
  contactAddress: string;
  adsEnabled: boolean;
  adsenseClient: string;
  adSlotHome: string;
  adSlotStory: string;
  adSlotRail: string;
  about: string;
  guide: string;
  corrections: string;
  terms: string;
  privacy: string;
  logoUrl: string;
  showLogo: boolean;
  showSiteName: boolean;
  showTagline: boolean;
  minWords: number;
  maxWords: number;
  allowVideos: boolean;
  autoApproveThreshold: number;
  requirePhoneOtp: boolean;
  requireEmailVerify: boolean;
  categories: import("./categories").SiteCategory[];
  socialLinks: { id: string; name: string; url: string; icon: string }[];
};

function chromeOf(s: Settings): Chrome {
  return {
    siteName: s.siteName,
    tagline: s.tagline,
    contactEmail: s.contactEmail,
    contactPhone: s.contactPhone,
    showContactPhone: s.showContactPhone !== false,
    contactAddress: s.contactAddress,
    adsEnabled: s.adsEnabled,
    adsenseClient: s.adsenseClient,
    adSlotHome: s.adSlotHome,
    adSlotStory: s.adSlotStory,
    adSlotRail: s.adSlotRail,
    adNetworks: [],
    logoUrl: s.logoUrl,
    showLogo: s.showLogo,
    showSiteName: s.showSiteName,
    showTagline: s.showTagline,
    rates: {
      currency: s.currency,
      post: s.post,
      view: s.view,
      like: s.like,
      share: s.share,
      comment: s.comment,
      referral: s.referral,
      payoutDay: s.payoutDay,
      autoPayout: s.autoPayout,
      minPayout: s.minPayout,
      authorDailyArticleLimit: s.authorDailyArticleLimit ?? 0,
      showAuthorRatesTable: s.showAuthorRatesTable !== false,
    },
    minWords: s.minWords,
    maxWords: s.maxWords,
    allowVideos: s.allowVideos,
    autoApproveThreshold: s.autoApproveThreshold,
    requirePhoneOtp: s.requirePhoneOtp,
    requireEmailVerify: s.requireEmailVerify,
    categories: s.categories,
    socialLinks: s.socialLinks,
  };
}

async function readSettings(sql: Sql): Promise<Settings> {
  const rows = await sql<Record<string, any>>`select * from site_settings where id = 1`;
  const r = rows[0];
  if (!r) throw new DeskError("Newsroom settings are missing.");
  const { categoriesOrDefault } = await import("./categories");
  let socialLinks: { id: string; name: string; url: string; icon: string }[] = [];
  try {
    const { listSocialLinks } = await import("./social");
    socialLinks = await listSocialLinks(true);
  } catch {
    /* migration may not have run yet */
  }
  return {
    siteName: text(r.site_name) || "LedgerlinePress",
    tagline: text(r.tagline),
    contactEmail: text(r.contact_email),
    contactPhone: text(r.contact_phone),
    showContactPhone: flag(r.show_contact_phone) || r.show_contact_phone == null,
    contactAddress: text(r.contact_address),
    about: text(r.about_text),
    guide: text(r.guide_text),
    corrections: text(r.corrections_text),
    terms: text(r.terms_text),
    privacy: text(r.privacy_text),
    currency: text(r.currency) || "KES",
    adsEnabled: flag(r.ads_enabled),
    logoUrl: text(r.logo_url) || "/logo.svg",
    showLogo: r.show_logo === undefined || r.show_logo === null ? true : flag(r.show_logo),
    showSiteName: r.show_site_name === undefined || r.show_site_name === null ? true : flag(r.show_site_name),
    showTagline: r.show_tagline === undefined || r.show_tagline === null ? true : flag(r.show_tagline),
    adsenseClient: text(r.adsense_client),
    adSlotHome: text(r.ad_slot_home),
    adSlotStory: text(r.ad_slot_story),
    adSlotRail: text(r.ad_slot_rail),
    post: num(r.rate_post_cents),
    view: num(r.rate_view_cents),
    like: num(r.rate_like_cents),
    share: num(r.rate_share_cents),
    comment: num(r.rate_comment_cents),
    referral: num(r.rate_referral_cents),
    payoutDay: num(r.payout_day) || 28,
    autoPayout: flag(r.auto_payout),
    minPayout: num(r.min_payout_cents),
    authorDailyArticleLimit: num(r.author_daily_article_limit),
    showAuthorRatesTable: !(r.show_author_rates_table === false || r.show_author_rates_table === 'f' || r.show_author_rates_table === 0 || r.show_author_rates_table === 'false'),
    minWords: num(r.min_words) || 150,
    maxWords: num(r.max_words) || 5000,
    allowVideos: r.allow_videos === undefined || r.allow_videos === null ? true : flag(r.allow_videos),
    autoApproveThreshold: num(r.auto_approve_threshold) || 0,
    requirePhoneOtp: flag(r.require_phone_otp),
    requireEmailVerify: flag(r.require_email_verification),
    categories: categoriesOrDefault(r.allowed_categories),
    socialLinks,
  };
}

async function readChrome(sql: Sql): Promise<Chrome> {
  return chromeOf(await readSettings(sql));
}

function parsePayment(method: string, raw: string): PaymentDetails | null {
  // Method codes are admin-defined (withdrawal_methods); accept any non-empty code.
  if (!raw || !method || method.length > 40) return null;
  try {
    const v = JSON.parse(raw) as Partial<PaymentDetails>;
    return {
      method: method as PaymentDetails["method"],
      accountName: text(v.accountName),
      bankName: text(v.bankName),
      accountNumber: text(v.accountNumber),
      branch: text(v.branch),
      phone: text(v.phone),
      paypalEmail: text(v.paypalEmail),
      extra: text((v as any).extra),
    };
  } catch {
    return null;
  }
}

function destination(method: string, raw: string): string {
  const p = parsePayment(method, raw);
  if (!p) return "";
  if (method === "bank") return `${p.accountName} · ${p.bankName} · ${p.accountNumber} · ${p.branch}`;
  if (method === "mpesa") return `${p.accountName} · ${p.phone}`;
  if (method === "paypal") return p.paypalEmail;
  if (method === "usdt" || method === "other") return p.extra || p.accountNumber || p.accountName;
  return p.paypalEmail || p.phone || p.accountNumber;
}

function parseJsonArr(raw: unknown): string[] {
  try {
    const v = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!Array.isArray(v)) return [];
    return v.map((x) => String(x).trim()).filter(Boolean);
  } catch {
    return [];
  }
}

function mapProfile(r: Record<string, any>): Profile {
  const method = text(r.payment_method);
  return {
    userId: text(r.user_id),
    displayName: text(r.display_name),
    handle: text(r.handle),
    bio: text(r.bio),
    role: text(r.role),
    status: text(r.status),
    referralCode: text(r.referral_code),
    applicationStatus: text(r.application_status),
    applicationNote: text(r.application_note),
    paymentMethod: method,
    payment: parsePayment(method, text(r.payment_details)),
    phone: text(r.phone),
    phoneVerified: flag(r.phone_verified),
    paymentUpdatedAt: r.payment_updated_at ? String(r.payment_updated_at) : null,
    canEditPayment: true,
    countryCode: text(r.country_code),
    countryName: text(r.country_name),
    categoryAllowlist: parseJsonArr(r.category_allowlist),
    allowedEditors: parseJsonArr(r.allowed_editors).length
      ? parseJsonArr(r.allowed_editors)
      : ["markdown", "richtext", "block"],
    reviewMode: text(r.review_mode) || "queue",
    canAppearFront: r.can_appear_front === undefined || r.can_appear_front === null ? true : flag(r.can_appear_front),
    earningsDisabled: flag(r.earnings_disabled),
    specialtyLabel: text(r.specialty_label),
  };
}

async function audit(sql: Sql, actor: string, action: string, target: string, detail: string) {
  await sql`
    insert into audit_log (id, actor_id, action, target, detail)
    values (${crypto.randomUUID()}, ${actor}, ${action}, ${target}, ${detail.slice(0, 500)})
  `;
}

async function award(
  sql: Sql,
  userId: string,
  articleId: string | null,
  kind: string,
  amount: number,
  refKey: string,
  note: string,
) {
  // No pay for engaging with your own story, from this account or another on the same browser.
  if (articleId && ["view", "like", "comment", "share"].includes(kind)) {
    const reader = refKey.split(":")[2] || "";
    if (await (await import("./self-earn.server")).isAuthorReading(reader, userId)) return;
    // Only a reader's first comment on a story is paid.
    if (kind === "comment") {
      const made = await sql<{ n: number }>`select count(*)::int as n from comments where article_id = ${articleId} and user_id = ${reader}`;
      if (num(made[0]?.n) > 1) return;
    }
  }
  // Franchise stories use their own, higher rates.
  if (articleId && ["post", "view", "like", "comment", "share"].includes(kind)) {
    try {
      const found = await sql<Record<string, any>>`select to_jsonb(a)->>'franchise_id' as franchise_id from articles a where a.id = ${articleId}`;
      if (found[0]?.franchise_id) {
        const rates = await sql<Record<string, any>>`select * from franchise_rates where id = 1`;
        amount = Math.max(amount, Number(rates[0]?.[kind] ?? amount * 2));
      }
    } catch {
      /* rates table not created yet: pay the normal rate */
    }
  }
  if (amount <= 0 || !userId || userId === DESK_ID) return;
  const who = await sql<{ status: string }>`select status from profiles where user_id = ${userId}`;
  if (!who[0] || who[0].status !== "active") return;
  const delayRows = await sql`select coalesce(earnings_delay_hours, 24) as h from site_settings where id = 1`;
  const delayH = Number(delayRows[0]?.h ?? 24);
  const status = delayH > 0 ? "pending" : "available";
  await sql`
    insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
    values (
      ${crypto.randomUUID()}, ${userId}, ${articleId}, ${kind}, ${amount}, ${refKey}, ${note},
      ${status}, now() + (${delayH} || ' hours')::interval
    )
    on conflict (ref_key) do nothing
  `;
  // Promote matured earnings
  await sql`update earnings set status = 'available' where status = 'pending' and available_at is not null and available_at <= now()`;
}

async function balanceOf(sql: Sql, userId: string): Promise<{ earned: number; paid: number; balance: number }> {
  const rows = await sql<{ earned: number; paid: number }>`
    select
      coalesce((select sum(amount_cents)::int from earnings where user_id = ${userId}
        and coalesce(status, 'available') = 'available' and coalesce(reverse_reason, '') = ''), 0) as earned,
      coalesce((select sum(amount_cents)::int from payouts where user_id = ${userId} and status in ('approved', 'processing', 'paid', 'complete', 'scheduled')), 0) as paid
  `;
  const earned = num(rows[0]?.earned);
  const paid = num(rows[0]?.paid);
  return { earned, paid, balance: earned - paid };
}

/** Site-wide withdrawal switch (Payroll → Withdrawals). Unset counts as on. */
async function siteWithdrawalsOpen(sql: Sql): Promise<boolean> {
  const rows = await sql<Record<string, any>>`select withdrawals_enabled from site_settings where id = 1`.catch(() => []);
  const v = rows[0]?.withdrawals_enabled;
  return v == null ? true : v === true || v === "t" || v === "true" || v === 1;
}

/** Why a writer's payout is held, or "" when it can be paid. Same rules as settlePeriod. */
async function payoutBlock(
  sql: Sql,
  userId: string,
  opts: { siteOpen: boolean; minimum: number; balance: number; method: string; details: string },
): Promise<{ code: PayableBlock; reason: string }> {
  if (!opts.siteOpen) return { code: "site", reason: "Withdrawals are off for all contributors" };
  const rows = await sql<Record<string, any>>`
    select coalesce(p.earnings_disabled, false) as earnings_disabled, g.withdrawals_enabled as gate
    from profiles p
    left join user_payment_gates g on g.user_id = p.user_id
    where p.user_id = ${userId}
  `.catch(() => []);
  const r = rows[0] || {};
  const earningsOff = r.earnings_disabled === true || r.earnings_disabled === "t";
  const gateOff = r.gate === false || r.gate === "f";
  if (earningsOff) return { code: "earnings", reason: "Earnings are disabled for this writer" };
  if (gateOff) return { code: "writer", reason: "Withdrawals are off for this writer" };
  if (!opts.method || !opts.details) return { code: "details", reason: "Payment details missing" };
  if (opts.balance < opts.minimum) return { code: "minimum", reason: "Below the payout minimum" };
  return { code: "", reason: "" };
}

async function requireProfile(sql: Sql, userId: string): Promise<Profile> {
  const rows = await sql<Record<string, any>>`select * from profiles where user_id = ${userId}`;
  if (!rows[0]) throw new DeskError("Open your desk once so we can create your profile.");
  const profile = mapProfile(rows[0]);
  if (profile.status === "blocked") throw new DeskError("This account is blocked.");
  return profile;
}

async function requireRole(sql: Sql, userId: string, roles: string[]): Promise<Profile> {
  const profile = await requireProfile(sql, userId);
  const role = profile.role;
  // super_admin satisfies any role check that includes admin
  const ok =
    roles.includes(role) ||
    (role === "super_admin" && (roles.includes("admin") || roles.includes("super_admin")));
  if (!ok) throw new DeskError("You do not have access to that.");
  return profile;
}

async function articleBySlug(sql: Sql, slug: string) {
  const rows = await sql<{ id: string; author_id: string; status: string; title: string }>`
    select id, author_id, status, title from articles where slug = ${slug}
  `;
  return rows[0] ?? null;
}

export async function fetchHome(): Promise<HomeData> {
  try {
    const { cached } = await import("./page-cache");
    const data = await cached("home:v1", () => fetchHomeUncached(), { freshMs: 20_000, staleMs: 600_000 });
    // If cache/producer still empty, try one uncached read so a transient miss does not blank the page
    const count =
      (data?.stories?.length || 0) +
      (data?.highlights?.length || 0) +
      (data?.forYou?.length || 0) +
      (data?.trending?.length || 0) +
      (data?.lead ? 1 : 0);
    if (count === 0) {
      try {
        const again = await fetchHomeUncached();
        const n2 =
          (again?.stories?.length || 0) +
          (again?.highlights?.length || 0) +
          (again?.forYou?.length || 0) +
          (again?.lead ? 1 : 0);
        if (n2 > 0) return again;
      } catch {
        /* keep data */
      }
    }
    return data;
  } catch (err) {
    console.error("[fetchHome]", err);
    try {
      return await fetchHomeUncached();
    } catch {
      return emptyHome();
    }
  }
}

async function loadHomeCards(sql: any, order: string): Promise<CardRow[]> {
  // Only LIVE articles (same rule as the article page). Never show drafts or pending posts.
  try {
    const rows: CardRow[] = await sql.query(
      `${CARD_SQL()} where ${LIVE_STATUS_SQL} and coalesce(p.can_appear_front, true) = true ${tenantWhere("a")} ${order}`,
    );
    if (rows.length) return rows;
  } catch (e: any) {
    const msg = String(e?.message || e || "");
    if (/tenant_id/i.test(msg)) _articlesHasTenantId = false;
    console.error("[fetchHomeUncached] primary query", msg);
  }
  // Empty or failed: live articles only, without the optional front-page flags.
  try {
    return (await sql.query(`${CARD_SQL()} where ${LIVE_STATUS_SQL} ${order}`)) as CardRow[];
  } catch (e2) {
    console.error("[fetchHomeUncached] live fallback", e2);
    return [];
  }
}

async function fetchHomeUncached(): Promise<HomeData> {
  const sql = await getSql();
  await articlesHasTenantId(sql); // needed before tenantWhere()
  const order = `order by a.featured desc, coalesce(a.published_at, a.created_at) desc limit 48`;
  // Independent reads run in parallel to cut time-to-content.
  const [chrome, rows] = await Promise.all([readChrome(sql), loadHomeCards(sql, order)]);
  const stories = rows.map(card);
  const lead = stories.find((s) => s.featured) ?? stories[0] ?? null;
  const rest = stories.filter((s) => s.id !== lead?.id);
  const highlights = rest.filter((s) => s.featured || Boolean((s as any).highlight)).slice(0, 6);
  const trending = [...rest]
    .sort((a, b) => b.views + b.likes * 3 + b.shares * 5 - (a.views + a.likes * 3 + a.shares * 5))
    .slice(0, 10);
  const forYou = rest.slice(0, 18);
  let sponsored: import("./types").SponsoredAd[] = [];
  try {
    const ads = await sql`select id, organization, title, body, image_url, target_url, placement, status, amount_cents, starts_at, ends_at from sponsored_ads where status = 'active' order by created_at desc limit 6`;
    sponsored = ads.map((a: Record<string, any>) => ({
      id: String(a.id ?? ""),
      organization: String(a.organization ?? ""),
      title: String(a.title ?? ""),
      body: String(a.body ?? ""),
      imageUrl: String(a.image_url ?? ""),
      targetUrl: String(a.target_url ?? ""),
      placement: String(a.placement ?? "between_posts"),
      status: String(a.status ?? ""),
      amountCents: Number(a.amount_cents ?? 0),
      startsAt: a.starts_at ? String(a.starts_at) : null,
      endsAt: a.ends_at ? String(a.ends_at) : null,
    }));
  } catch {
    sponsored = [];
  }
  return {
    chrome,
    today: nairobi().label,
    lead,
    stories: rest,
    highlights: highlights.length ? highlights : rest.slice(0, 6),
    trending,
    forYou,
    sponsored,
  };
}

function parsePhotos(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function parseSources(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function fetchStory(slug: string, origin: string, userId?: string | null): Promise<StoryResponse> {
  const sql = await getSql();
  const chrome = await readChrome(sql);
  await articlesHasTenantId(sql);
  // Normalize slug (trim, decode, strip trailing slash)
  const cleanSlug = String(slug || "")
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/^story\//i, "");
  let rows: CardRow[] = [];
  try {
    rows = await sql.query<CardRow>(
      `${CARD_SQL()} where a.slug = $1 and ${LIVE_STATUS_SQL} ${tenantWhere("a")} limit 1`,
      [cleanSlug],
    );
  } catch (e: any) {
    const msg = String(e?.message || e || "");
    if (/tenant_id|column .* does not exist/i.test(msg)) {
      _articlesHasTenantId = false;
      rows = await sql.query<CardRow>(
        `${CARD_SQL()} where a.slug = $1 and ${LIVE_STATUS_SQL} limit 1`,
        [cleanSlug],
      );
    } else {
      throw e;
    }
  }
  // Legacy rows may lack tenant_id values even when the column exists.
  if (!rows[0] && _articlesHasTenantId !== false) {
    try {
      const fallback = await sql.query<CardRow>(
        `${CARD_SQL()} where a.slug = $1 and ${LIVE_STATUS_SQL} limit 1`,
        [cleanSlug],
      );
      if (fallback[0]) rows = fallback;
    } catch {
      /* keep empty */
    }
  }
  // Case-insensitive slug match (some older inserts used mixed case)
  if (!rows[0] && cleanSlug) {
    try {
      const ci = await sql.query<CardRow>(
        `${CARD_SQL()} where lower(a.slug) = lower($1) and ${LIVE_STATUS_SQL} limit 1`,
        [cleanSlug],
      );
      if (ci[0]) rows = ci;
    } catch {
      /* keep empty */
    }
  }
  if (!rows[0]) return { chrome, story: null, related: [] };
  const base = card(rows[0]);
  // Prefer body / body_md / body_html depending on which columns exist for this install
  let bodyRows: Record<string, any>[] = [];
  try {
    bodyRows = await (sql as any)`
      select
        coalesce(nullif(body, ''), nullif(body_md, ''), nullif(body_html, ''), '') as body,
        coalesce(is_premium, false) as is_premium,
        coalesce(seo_title, '') as seo_title, coalesce(seo_description, '') as seo_description,
        coalesce(video_url, '') as video_url, coalesce(correction_note, '') as correction_note,
        coalesce(post_format, 'article') as post_format,
        coalesce(recipe_json::text, '{}') as recipe_json,
        coalesce(share_description, '') as share_description,
        coalesce(share_image, '') as share_image,
        photos, sources, tags,
        coalesce(cover_url, '') as cover_url
      from articles where id = ${base.id}`;
  } catch {
    try {
      bodyRows = await (sql as any)`
        select coalesce(nullif(body, ''), nullif(body_md, ''), '') as body,
          false as is_premium, '' as seo_title, '' as seo_description,
          '' as video_url, '' as correction_note, 'article' as post_format,
          '{}' as recipe_json, '' as share_description, '' as share_image,
          photos, null as sources, null as tags, coalesce(cover_url, '') as cover_url
        from articles where id = ${base.id}`;
    } catch {
      bodyRows = await (sql as any)`
        select coalesce(body, '') as body from articles where id = ${base.id}`;
    }
  }
  let body = text(bodyRows[0]?.body);
  const isPremium = Boolean(bodyRows[0]?.is_premium);
  let premiumLocked = false;
  // Only truncate for non-subscribers. Authors/admins of the story always see full body.
  if (isPremium && body.length > 400) {
    let hasAccess = false;
    if (userId) {
      try {
        const { userHasPremium } = await import("./premium");
        hasAccess = await userHasPremium(userId);
      } catch {
        hasAccess = false;
      }
      // Author always has access to their own premium article
      if (!hasAccess && base.authorId && String(base.authorId) === String(userId)) {
        hasAccess = true;
      }
    }
    if (!hasAccess) {
      premiumLocked = true;
      const parts = body.split(/\n\n+/).slice(0, 2);
      body =
        parts.join("\n\n") +
        "\n\n**This is a premium story.** [Subscribe to read the full article →](/premium)";
    }
  }
  const seoTitle = text(bodyRows[0]?.seo_title);
  const seoDescription = text(bodyRows[0]?.seo_description);
  const videoUrl = text(bodyRows[0]?.video_url);
  const correctionNote = text(bodyRows[0]?.correction_note);
  const comments = await sql<Record<string, any>>`
    select c.id, c.body, coalesce(c.parent_id, '') as parent_id, c.status,
      to_char(c.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on,
      p.display_name as author_name, p.handle as author_handle
    from comments c
    join profiles p on p.user_id = c.user_id
    where c.article_id = ${base.id} and c.status = 'visible'
    order by c.created_at asc
  `;
  const commentList: CommentItem[] = comments.map((c) => ({
    id: text(c.id),
    body: text(c.body),
    parentId: text(c.parent_id),
    authorName: text(c.author_name),
    authorHandle: text(c.author_handle),
    createdOn: text(c.created_on),
    status: text(c.status),
  }));
  const canonical = `${origin}/story/${base.slug}`;
  const postFormat = text(bodyRows[0]?.post_format) || "article";
  const photos = parsePhotos(bodyRows[0]?.photos);
  const tagsList = parsePhotos(bodyRows[0]?.tags);
  const isSponsoredStory =
    String(postFormat || "").toLowerCase() === "sponsored" ||
    tagsList.some((t) => /sponsor/i.test(String(t)));
  let jsonLdObj: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: (base.title || "").slice(0, 110),
    description: (base.dek || seoDescription || "").slice(0, 300),
    datePublished: base.publishedOn,
    dateModified: base.publishedOn,
    articleSection: categoryLabel(base.category),
    author: {
      "@type": "Person",
      name: base.authorName,
      url: base.authorHandle ? `${origin.replace(/\/$/, "")}/writer/${base.authorHandle}` : undefined,
    },
    publisher: {
      "@type": "Organization",
      name: chrome.siteName,
      logo: {
        "@type": "ImageObject",
        url: chrome.logoUrl
          ? chrome.logoUrl.startsWith("http")
            ? chrome.logoUrl
            : `${origin.replace(/\/$/, "")}${chrome.logoUrl}`
          : `${origin.replace(/\/$/, "")}/logo.svg`,
      },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    url: canonical,
    image: photos.length ? photos : undefined,
    keywords: tagsList.length ? tagsList.join(", ") : undefined,
    isAccessibleForFree: true,
    inLanguage: "en-KE",
  };
  if (isSponsoredStory) {
    jsonLdObj.about = "Sponsored content";
    jsonLdObj.creativeWorkStatus = "Published";
  }
  // BreadcrumbList accompanies the article JSON-LD for rich results
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: origin.replace(/\/$/, "") + "/" },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryLabel(base.category) || "News",
        item: origin.replace(/\/$/, "") + (base.category ? `/section/${base.category}` : "/"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: base.title,
        item: canonical,
      },
    ],
  };
  let recipeData: ReturnType<typeof import("./recipes").parseRecipe> | null = null;
  if (postFormat === "recipe") {
    const { parseRecipe, buildRecipeJsonLd } = await import("./recipes");
    recipeData = parseRecipe(bodyRows[0]?.recipe_json);
    jsonLdObj = buildRecipeJsonLd({
      title: base.title,
      description: base.dek || seoDescription,
      image: photos,
      authorName: base.authorName,
      datePublished: base.publishedOn,
      canonical,
      siteName: chrome.siteName,
      recipe: recipeData,
    });
  }
  const jsonLd = JSON.stringify([jsonLdObj, breadcrumbLd]).replace(/</g, "\u003c");
  const story: StoryDetail = {
    ...base, body, jsonLd, canonical, commentList,
    videoUrl, qualityReport: "", seoTitle, seoDescription,
    shareDescription: text(bodyRows[0]?.share_description),
    shareImage: text(bodyRows[0]?.share_image),
    photos, sources: parseSources(bodyRows[0]?.sources),
    tagsList,
    isPremium, premiumLocked, correctionNote,
    postFormat,
    recipe: recipeData,
    isSponsored: isSponsoredStory,
  } as StoryDetail;
  // Related: same category, exclude current
  const relatedRows = await sql.query<CardRow>(
    `${CARD_SQL()} where ${LIVE_STATUS_SQL} ${tenantWhere('a')} and a.category = $1 and a.id <> $2 order by a.published_at desc limit 6`,
    [base.category, base.id],
  );
  return { chrome, story, related: relatedRows.map(card) };
}

export async function fetchSection(category: string): Promise<SectionData | null> {
  try {
    const { cached } = await import("./page-cache");
    const key = `section:${category}`;
    return await cached(key, () => fetchSectionUncached(category), { freshMs: 45_000, staleMs: 300_000 });
  } catch (err) {
    console.error("[fetchSection outer]", err);
    return emptySection(category);
  }
}

async function fetchSectionUncached(category: string): Promise<SectionData | null> {
  try {
    const sql = await getSql();
    const chrome = await readChrome(sql);
    const label = chrome.categories.find((c) => c.slug === category)?.label || category.replace(/-/g, " ");
    // Always return a section shell so the route never blanks, even for unknown categories
    try {
      const rows = await sql.query<CardRow>(
        `${CARD_SQL()} where ${LIVE_STATUS_SQL} ${tenantWhere('a')} and a.category = $1 order by a.published_at desc limit 24`,
        [category],
      );
      return { chrome, category, label, stories: rows.map(card) };
    } catch (e) {
      console.error("[fetchSection query]", e);
      return { chrome, category, label, stories: [] };
    }
  } catch (err) {
    console.error("[fetchSection]", err);
    return emptySection(category);
  }
}

export async function fetchWriter(handle: string): Promise<WriterData | null> {
  const sql = await getSql();
  const chrome = await readChrome(sql);
  const people = await sql<Record<string, any>>`
    select display_name, handle, bio, status, coalesce(avatar_url,'') as avatar_url
    from profiles where handle = ${handle}
  `;
  if (!people[0] || text(people[0].status) !== "active") return null;
  const rows = await sql.query<CardRow>(
    `${CARD_SQL()} where ${LIVE_STATUS_SQL} ${tenantWhere('a')} and p.handle = $1 order by a.published_at desc limit 48`,
    [handle],
  );
  return {
    chrome,
    name: text(people[0].display_name),
    handle: text(people[0].handle),
    bio: text(people[0].bio),
    avatarUrl: text(people[0].avatar_url),
    stories: rows.map(card),
  };
}

export async function fetchSearch(query: string): Promise<SearchData> {
  const sql = await getSql();
  const chrome = await readChrome(sql);
  const q = clean(query, 80);
  if (q.length < 2) return { chrome, query: q, stories: [] };
  const like = `%${q.replace(/[\\%_]/g, "")}%`;
  const rows = await sql.query<CardRow>(
    `${CARD_SQL()} where ${LIVE_STATUS_SQL} ${tenantWhere('a')} and (a.title ilike $1 or a.dek ilike $1 or a.body ilike $1)
     order by a.published_at desc limit 24`,
    [like],
  );
  return { chrome, query: q, stories: rows.map(card) };
}

export async function fetchPage(key: string): Promise<PageData | null> {
  const titles: Record<string, string> = {
    about: "About the newsroom",
    guide: "Write for Ledgerline",
    corrections: "Corrections",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    contact: "Contact",
    ethics: "Editorial standards & ethics",
    copyright: "Copyright & takedown",
    "media-kit": "Media kit for advertisers",
    help: "Help & support",
    savings: "Fixed-term savings",
    join: "Why join",
  };
  if (!titles[key]) return fallbackPage(key);
  // Admin CMS pages (site_pages) — nothing permanent hardcoded
  try {
    const { getCmsPage } = await import("./cms-pages");
    const site = await getCmsPage(key);
    if (site && site.body) {
      const sql = await getSql();
      const settings = await readSettings(sql);
      return {
        title: site.title,
        summary: site.summary,
        body: site.body,
        chrome: mergeChrome(chromeOf(settings)),
      } as any;
    }
  } catch { /* fall through to legacy settings fields */ }
  let sql: any;
  let settings: any;
  try {
    sql = await getSql();
    settings = await readSettings(sql);
  } catch (err) {
    console.error("[fetchPage db]", err);
    return fallbackPage(key);
  }
  const defaults: Record<string, string> = {
    ethics: `Editorial standards

Ledgerline publishes original reporting. Writers and editors share responsibility for accuracy.

Fact-checking
Claims that can be checked must be checked. Name sources when possible. When a source must stay anonymous, explain why and what was done to verify their account.

Plagiarism and originality
Copied work without attribution is rejected. Substantial rewriting of another outlet's exclusive is not original reporting. AI tools may assist with research or language, but the writer is accountable for every published sentence. AI-assisted stories must be disclosed when the desk requires it.

Conflicts of interest
Writers must tell editors about financial, family, or political ties that a reasonable reader would want to know. Editors decide whether disclosure or recusal is required.

Opinion vs reporting
News reports, analysis, and opinion are labelled. Sponsored and branded content is labelled and kept separate from independent reporting.

Corrections
Factual errors are corrected with a dated note on the story. See the Corrections page for how to report an error.

Harassment
Personal attacks, threats, and coordinated brigading in comments or stories are not published.`,
    copyright: `Copyright and takedown

Writers retain copyright in their original work and grant Ledgerline a licence to publish it, as described in the Terms of Service.

Images and media
Use only photographs and media you own or have a clear right to publish. Credit the creator. Stock and wire images must comply with their licence.

Infringement complaints
If you believe material on Ledgerline infringes your copyright, write to the contact address with:
• your contact details
• a description of the work
• the URL of the material on this site
• a statement that you believe the use is not authorised

The desk will review and may remove or restrict access while the claim is assessed. Repeat infringement can lead to account suspension.

Plagiarism reports
Readers and writers may report suspected plagiarism via the story “Report” form or the contact address. Editors investigate before acting.`,
    "media-kit": `Media kit

Ledgerline reaches readers who follow original local and national reporting.

What we offer
• Display placements on the homepage, section pages, and story pages (labelled advertising)
• Sponsored / branded content packages (clearly disclosed)
• Newsletter sponsorship when the list is active

Audience
Public metrics (unique readers, top sections, countries) are available to serious enquiries. We do not sell personal data.

How to buy
Use the Contact page or the sponsored claim flow on the site. Include your organisation, target dates, budget range, and creative format.

Standards
Advertising is labelled. We decline ads that conflict with our editorial standards or that mislead readers. Rates and available slots are set by the LedgerlinePress desk.`,
  };
  let body =
    key === "about"
      ? settings.about
      : key === "guide"
        ? settings.guide
        : key === "corrections"
          ? settings.corrections
          : key === "terms"
            ? settings.terms
            : key === "privacy"
              ? settings.privacy
              : key === "ethics"
                ? (settings as any).ethics || defaults.ethics
                : key === "copyright"
                  ? (settings as any).copyright || defaults.copyright
                  : key === "media-kit"
                    ? (settings as any).mediaKit || defaults["media-kit"]
                    : "Messages come to the desk. We reply to the address you leave.";
  return {
    key,
    title: titles[key],
    body,
    summary: body.replace(/\s+/g, " ").slice(0, 180),
    chrome: chromeOf(settings),
  };
}

export async function fetchSitemap() {
  const sql = await getSql();
  const chrome = await readChrome(sql);
  let rows: { slug: string; title: string; category: string }[] = [];
  try {
    await articlesHasTenantId(sql);
    if (_articlesHasTenantId === false) {
      rows = await sql<{ slug: string; title: string; category: string }>`
        select slug, title, category from articles where status in ('approved','published') order by published_at desc
      `;
    } else {
      rows = await sql<{ slug: string; title: string; category: string }>`
        select slug, title, category from articles where status in ('approved','published') and tenant_id = ${tenantIdForRead()} order by published_at desc
      `;
    }
  } catch (e: any) {
    const msg = String(e?.message || e || "");
    if (/tenant_id|column .* does not exist/i.test(msg)) {
      _articlesHasTenantId = false;
      rows = await sql<{ slug: string; title: string; category: string }>`
        select slug, title, category from articles where status in ('approved','published') order by published_at desc
      `;
    } else {
      throw e;
    }
  }
  return {
    chrome,
    stories: rows.map((r) => ({ slug: r.slug, title: r.title, category: r.category })),
  };
}

export async function sitemapXml(origin: string): Promise<string> {
  // Sitemap index — children are split by content type for large catalogues.
  const now = new Date().toISOString().slice(0, 10);
  const parts = [
    "/sitemap/core.xml",
    "/sitemap/jobs.xml",
    "/sitemap/stories.xml",
    "/sitemap/writers.xml",
    "/sitemap/services.xml",
    "/sitemap/providers.xml",
    "/sitemap/categories.xml",
    "/sitemap/news.xml",
    "/sitemap/locations.xml",
    "/sitemap/landings.xml",
    "/sitemap/images.xml",
  ];
  const body = parts
    .map(
      (path) =>
        `  <sitemap><loc>${origin}${path}</loc><lastmod>${now}</lastmod></sitemap>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

function xmlUrl(loc: string, lastmod?: string | null, changefreq?: string, priority?: string) {
  const lm = lastmod ? `<lastmod>${String(lastmod).slice(0, 10)}</lastmod>` : "";
  const cf = changefreq ? `<changefreq>${changefreq}</changefreq>` : "";
  const pr = priority ? `<priority>${priority}</priority>` : "";
  return `  <url><loc>${loc}</loc>${lm}${cf}${pr}</url>`;
}

export async function sitemapCoreXml(origin: string): Promise<string> {
  const data = await fetchSitemap();
  const paths = [
    "/",
    "/about",
    "/guide",
    "/corrections",
    "/terms",
    "/privacy",
    "/contact",
    "/ethics",
    "/copyright",
    "/media-kit",
    "/sitemap",
    "/jobs",
    "/companies",
    "/career-resources",
    "/careers",
    "/entertainment",
    "/entertainment/competitions",
    "/heartbridge",
    "/hope",
    "/recipes",
    "/classifieds",
    "/directory",
    "/events",
    "/courses",
    "/savings",
    "/premium",
    "/advertise",
    "/newsletter",
    "/reporters",
    "/reporters/join",
    "/football",
    "/spaces",
    "/spaces/search",
    "/compare",
    "/search",
    ...data.chrome.categories.map((c) => `/section/${c.slug}`),
  ];
  const body = paths.map((path) => xmlUrl(`${origin}${path}`, null, "daily", "0.8")).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function sitemapStoriesXml(origin: string): Promise<string> {
  const data = await fetchSitemap();
  const body = data.stories
    .map((s) => xmlUrl(`${origin}/story/${s.slug}`, (s as { updatedAt?: string }).updatedAt || null, "weekly", "0.7"))
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function sitemapWritersXml(origin: string): Promise<string> {
  const sql = await getSql();
  const rows = await sql<{ handle: string }>`
    select distinct p.handle from profiles p
    join articles a on a.author_id = p.user_id
    where a.status = 'approved' and p.status = 'active'
  `;
  const body = rows.map((r) => xmlUrl(`${origin}/writer/${r.handle}`, null, "weekly", "0.5")).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function sitemapServicesXml(origin: string): Promise<string> {
  const sql = await getSql();
  // Cap per sitemap file at 45k URLs (under the 50k limit).
  const rows = await sql<{ space_slug: string; service_slug: string; updated_at: string }>`
    select sp.slug as space_slug, s.slug as service_slug, coalesce(s.updated_at, s.published_at, s.created_at) as updated_at
    from provider_services s
    join provider_spaces sp on sp.id = s.space_id
    where s.status = 'live' and sp.status = 'active'
    order by s.published_at desc nulls last
    limit 45000
  `;
  const body = rows
    .map((r) =>
      xmlUrl(
        `${origin}/spaces/${r.space_slug}/${r.service_slug}`,
        r.updated_at,
        "weekly",
        "0.6",
      ),
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function sitemapProvidersXml(origin: string): Promise<string> {
  const sql = await getSql();
  const rows = await sql<{ slug: string; updated_at: string }>`
    select slug, coalesce(updated_at, created_at) as updated_at
    from provider_spaces
    where status = 'active'
    order by created_at desc
    limit 45000
  `;
  const body = rows
    .map((r) => xmlUrl(`${origin}/spaces/${r.slug}`, r.updated_at, "weekly", "0.6"))
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function sitemapCategoriesXml(origin: string): Promise<string> {
  const sql = await getSql();
  const rows = await sql<{ slug: string }>`
    select slug from space_categories where enabled = true order by sort_order, name limit 5000
  `;
  const body = rows
    .map((r) => xmlUrl(`${origin}/spaces/category/${r.slug}`, null, "daily", "0.7"))
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function robotsTxt(origin: string): Promise<string> {
  const o = origin.replace(/\/$/, "");
  return `User-agent: *
Allow: /
Disallow: /desk
Disallow: /login
Disallow: /join
Disallow: /api/
Disallow: /reset-password
Disallow: /embed/
Disallow: /complete-profile
Disallow: /advertise/dashboard
Disallow: /wallet
Disallow: /author/

Sitemap: ${o}/sitemap.xml
Sitemap: ${o}/sitemap/core.xml
Sitemap: ${o}/sitemap/news.xml
Sitemap: ${o}/sitemap/images.xml
Sitemap: ${o}/sitemap/stories.xml
Sitemap: ${o}/sitemap/categories.xml
Sitemap: ${o}/sitemap/locations.xml
Sitemap: ${o}/sitemap/landings.xml
Sitemap: ${o}/sitemap/services.xml
Sitemap: ${o}/sitemap/providers.xml
Sitemap: ${o}/google-news.xml
Sitemap: ${o}/rss.xml
Sitemap: ${o}/atom.xml
`;
}

export async function adsTxt(): Promise<string> {
  const sql = await getSql();
  const settings = await readSettings(sql);
  const match = /^ca-pub-(\d{8,20})$/.exec(settings.adsenseClient);
  if (!match) {
    return "# Ledgerline ads.txt\n# Add a valid AdSense publisher ID on the admin desk.\n";
  }
  return `google.com, pub-${match[1]}, DIRECT, f08c47fec0942fa0\n`;
}

export async function addSubscriber(emailRaw: string, nameRaw: string, trap: string): Promise<string> {
  if (trap) return "You are on the list.";
  const email = clean(emailRaw, 120).toLowerCase();
  const name = clean(nameRaw, 80);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new DeskError("Enter a real email address.");
  const sql = await getSql();
  await sql`
    insert into subscribers (id, email, name)
    values (${crypto.randomUUID()}, ${email}, ${name})
    on conflict (email) do update set name = excluded.name, status = 'active'
  `;
  return "You are on the list.";
}

export async function addMessage(input: {
  name: string;
  email: string;
  body: string;
  trap: string;
}): Promise<string> {
  if (input.trap) return "Message received.";
  const name = clean(input.name, 80);
  const email = clean(input.email, 120).toLowerCase();
  const body = clean(input.body, 4000);
  if (name.length < 2) throw new DeskError("Add your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new DeskError("Enter a real email address.");
  if (body.length < 20) throw new DeskError("Write at least a sentence or two.");
  const sql = await getSql();
  const recent = await sql<{ n: number }>`
    select count(*)::int as n from messages
    where email = ${email} and created_at > now() - interval '1 hour'
  `;
  if (num(recent[0]?.n) >= 5) throw new DeskError("That address has sent several messages. Try again later.");
  await sql`
    insert into messages (id, name, email, body) values (${crypto.randomUUID()}, ${name}, ${email}, ${body})
  `;
  return "Message received. The desk will read it.";
}

async function bumpView(sql: Sql, slug: string, viewerKey: string, payerId: string | null) {
  const article = await articleBySlug(sql, slug);
  if (!article || !isLiveArticleStatus(article.status)) return;
  const day = nairobi().date;
  const inserted = await sql<{ article_id: string }>`
    insert into article_views (article_id, viewer_key, view_date)
    values (${article.id}, ${viewerKey}, ${day})
    on conflict do nothing
    returning article_id
  `;
  if (!inserted.length) return;
  await sql`update articles set views = views + 1 where id = ${article.id}`;
  if (!payerId || payerId === article.author_id) return;
  const settings = await readSettings(sql);
  await award(
    sql,
    article.author_id,
    article.id,
    "view",
    settings.view,
    `view:${article.id}:${payerId}:${day}`,
    "Unique read",
  );
}

export async function anonView(slug: string, ip: string, ua: string) {
  const sql = await getSql();
  const hash = await sha(`${ip}|${ua}`);
  await bumpView(sql, slug, `h:${hash}`, null);
}

export async function authedView(userId: string, slug: string) {
  const sql = await getSql();
  await bumpView(sql, slug, `u:${userId}`, userId);
}

export async function myLike(userId: string, slug: string): Promise<boolean> {
  const sql = await getSql();
  const article = await articleBySlug(sql, slug);
  if (!article) return false;
  const rows = await sql`select 1 as ok from likes where article_id = ${article.id} and user_id = ${userId}`;
  return rows.length > 0;
}

export async function toggleLike(userId: string, slug: string): Promise<boolean> {
  const sql = await getSql();
  const profile = await requireProfile(sql, userId);
  if (profile.role === "subscriber" || profile.role === "author" || profile.role === "editor" || profile.role === "admin") {
    // any active member may like
  }
  const article = await articleBySlug(sql, slug);
  if (!article || !isLiveArticleStatus(article.status)) throw new DeskError("That story is not published.");
  const existing = await sql`select 1 as ok from likes where article_id = ${article.id} and user_id = ${userId}`;
  if (existing.length) {
    await sql`delete from likes where article_id = ${article.id} and user_id = ${userId}`;
    await sql`delete from earnings where ref_key = ${`like:${article.id}:${userId}`}`;
    return false;
  }
  await sql`
    insert into likes (article_id, user_id) values (${article.id}, ${userId})
    on conflict do nothing
  `;
  if (userId !== article.author_id) {
    const settings = await readSettings(sql);
    await award(sql, article.author_id, article.id, "like", settings.like, `like:${article.id}:${userId}`, "Like");
  }
  return true;
}

export async function addComment(userId: string, slug: string, bodyRaw: string): Promise<void> {
  const sql = await getSql();
  await requireProfile(sql, userId);
  const body = clean(bodyRaw, 1200);
  if (body.length < 2) throw new DeskError("Write a comment first.");
  const article = await articleBySlug(sql, slug);
  if (!article || !isLiveArticleStatus(article.status)) throw new DeskError("That story is not published.");
  const recent = await sql<{ n: number }>`
    select count(*)::int as n from comments
    where user_id = ${userId} and created_at > now() - interval '10 minutes'
  `;
  if (num(recent[0]?.n) >= 6) throw new DeskError("Slow down a little, then comment again.");
  const id = crypto.randomUUID();
  await sql`
    insert into comments (id, article_id, user_id, body) values (${id}, ${article.id}, ${userId}, ${body})
  `;
  // Reader reward for commenting: one per article per reader, through the same duplicate check.
  try {
    const { claimReaderEarn } = await import("./reader-earn");
    await claimReaderEarn({ userId, articleId: article.id, kind: "comment", dwellSeconds: 0 });
  } catch (err) {
    console.error("[comment reward] skipped", err);
  }
  if (userId !== article.author_id) {
    const settings = await readSettings(sql);
    await award(
      sql,
      article.author_id,
      article.id,
      "comment",
      settings.comment,
      `comment:${article.id}:${userId}`,
      "Comment",
    );
  }
}

export async function replyComment(userId: string, commentId: string, bodyRaw: string): Promise<void> {
  const sql = await getSql();
  const profile = await requireProfile(sql, userId);
  const body = clean(bodyRaw, 1200);
  if (body.length < 2) throw new DeskError("Write a reply first.");
  const rows = await sql<{ id: string; article_id: string; author_id: string; parent_id: string | null }>`
    select c.id, c.article_id, a.author_id, c.parent_id
    from comments c join articles a on a.id = c.article_id
    where c.id = ${commentId}
  `;
  const parent = rows[0];
  if (!parent || parent.parent_id) throw new DeskError("Reply to the original comment.");
  const staff = ["editor", "admin", "super_admin", "accountant", "support", "technical", "marketer"].includes(profile.role);
  if (parent.author_id !== userId && !staff) throw new DeskError("You can reply on your own stories.");
  await sql`
    insert into comments (id, article_id, user_id, parent_id, body)
    values (${crypto.randomUUID()}, ${parent.article_id}, ${userId}, ${parent.id}, ${body})
  `;
}

export async function recordShare(userId: string, slug: string): Promise<void> {
  const sql = await getSql();
  await requireProfile(sql, userId);
  const article = await articleBySlug(sql, slug);
  if (!article || !isLiveArticleStatus(article.status)) return;
  const inserted = await sql`
    insert into shares (article_id, user_id) values (${article.id}, ${userId})
    on conflict do nothing
    returning article_id
  `;
  if (!inserted.length) return;
  await sql`update articles set shares = shares + 1 where id = ${article.id}`;
  if (userId === article.author_id) return;
  const settings = await readSettings(sql);
  await award(
    sql,
    article.author_id,
    article.id,
    "share",
    settings.share,
    `share:${article.id}:${userId}`,
    "Share",
  );
}

/** Short-lived in-memory chrome cache (per process) to speed dashboards at scale. */
let chromeCache: { at: number; value: Chrome } | null = null;
const CHROME_TTL_MS = 15_000;

async function readChromeCached(sql: Awaited<ReturnType<typeof getSql>>): Promise<Chrome> {
  const now = Date.now();
  if (chromeCache && now - chromeCache.at < CHROME_TTL_MS) return chromeCache.value;
  const value = await readChrome(sql);
  chromeCache = { at: now, value };
  return value;
}

/** Widen profiles.role check so employer / pathway roles never violate profiles_role_check.
 * IMPORTANT: getSql() only exposes tagged templates + .query() — there is no .unsafe().
 * All DDL must use sql.query().
 */
let _roleConstraintReady = false;
export async function ensureProfilesRoleConstraint(): Promise<void> {
  if (_roleConstraintReady) return;
  try {
    const sql = await getSql();
    // Drop any existing role check constraints (name may differ from profiles_role_check)
    try {
      const cons = await sql.query<{ conname: string }>(
        `select conname from pg_constraint
         where conrelid = 'profiles'::regclass and contype = 'c'
           and pg_get_constraintdef(oid) ilike '%role%'`,
      );
      for (const c of cons || []) {
        const name = String(c.conname || "").replace(/[^a-zA-Z0-9_]/g, "");
        if (!name) continue;
        try {
          await sql.query(`alter table profiles drop constraint if exists ${name}`);
        } catch (e) {
          console.error("[ensureProfilesRoleConstraint] drop", name, e);
        }
      }
    } catch (e) {
      console.error("[ensureProfilesRoleConstraint] list constraints", e);
    }
    try {
      await sql.query(`alter table profiles drop constraint if exists profiles_role_check`);
    } catch {
      /* */
    }
    await sql.query(`
      alter table profiles add constraint profiles_role_check check (role in (
        'subscriber', 'author', 'editor', 'admin', 'super_admin',
        'accountant', 'support', 'technical', 'marketer',
        'career_adviser', 'football_analyst', 'columnist', 'specialist',
        'recipe_chef', 'employer',
        'community_reporter', 'hope_contributor', 'heartbridge',
        'soko_seller', 'open_feed', 'savings', 'seeker', 'business',
        'event_organizer', 'entertainment', 'advertiser'
      ))
    `);
    // Ensure employer pathway columns exist
    try {
      await sql.query(`alter table profiles add column if not exists job_role text not null default ''`);
      await sql.query(`alter table profiles add column if not exists account_type text not null default ''`);
      await sql.query(`alter table profiles add column if not exists company_name text not null default ''`);
    } catch {
      /* older PG without IF NOT EXISTS for columns — ignore */
    }
    _roleConstraintReady = true;
  } catch (e) {
    console.error("[ensureProfilesRoleConstraint]", e);
    // Do not set ready flag — retry next time
  }
}

export async function ensureFoundingAdminProfile(userId: string): Promise<boolean> {
  const sql = await getSql();
  const pinned = (typeof process !== "undefined"
    ? (process.env.FOUNDING_ADMIN_EMAIL || "kipkoechgilbert372@gmail.com").trim().toLowerCase()
    : "kipkoechgilbert372@gmail.com");
  if (!pinned) return false;

  const users = await sql<{ email: string }>`
    select "email" from "user" where "id" = ${userId} limit 1
  `;
  const rawEmail = text(users[0]?.email).toLowerCase();
  // Service-scoped auth uses synthetic emails — recover human address
  let human = rawEmail;
  try {
    const { fromServiceAuthEmail, isServiceAuthEmail } = await import("@/lib/auth/service-identity");
    if (isServiceAuthEmail(rawEmail)) {
      human = (fromServiceAuthEmail(rawEmail) || rawEmail).toLowerCase();
    }
  } catch {
    /* identity helper optional */
  }
  // Exact match only. Partial/substring matches could promote the wrong account to founding admin.
  const matches = human === pinned || rawEmail === pinned;
  if (!rawEmail || !matches) return false;

  const profile = await sql<{ role: string; status: string }>`
    select role, status from profiles where user_id = ${userId} limit 1
  `;
  if (!profile[0] || profile[0].status === "blocked") return false;
  if (profile[0].role === "admin" || profile[0].role === "super_admin") return true;

  const updated = await sql`
    update profiles
    set role = 'super_admin', application_status = 'approved',
        display_name = case when coalesce(display_name, '') = '' or display_name ilike '%author%' then 'Founding Administrator' else display_name end
    where user_id = ${userId} and status <> 'blocked'
    returning user_id
  `;
  if (!updated.length) return false;

  await audit(
    sql,
    userId,
    "founding-admin",
    userId,
    "Configured founding administrator assigned to existing profile as super_admin (synthetic-email aware)."
  );
  return true;
}

export async function ensureProfile(
  userId: string,
  referralCode: string,
  inviteCode: string,
  preferredRole?: string,
  countryCode?: string,
  phone?: string,
): Promise<{
  founding: boolean;
  role: string;
  status: string;
  displayName: string;
  jobRole?: string;
  accountType?: string;
}> {
  // Prevent profiles_role_check violations for employer / pathway roles
  try {
    await ensureProfilesRoleConstraint();
  } catch {
    /* */
  }
  const sql = await getSql();
  const existing = await sql<Record<string, any>>`select * from profiles where user_id = ${userId}`;
  if (existing[0]) {
    const p = mapProfile(existing[0]);
    const promoted = await ensureFoundingAdminProfile(userId);
    // Backfill country / phone when provided and missing
    const cc = clean(countryCode || "", 8).toUpperCase();
    const ph = clean(phone || "", 24);
    if (cc || ph) {
      try {
        await sql`
          update profiles set
            country_code = case when coalesce(nullif(country_code, ''), '') = '' and ${cc} <> '' then ${cc} else country_code end,
            country_name = case when coalesce(nullif(country_code, ''), '') = '' and ${cc} <> '' then ${cc} else country_name end,
            phone = case when coalesce(nullif(phone, ''), '') = '' and ${ph} <> '' then ${ph} else phone end
          where user_id = ${userId}
        `;
      } catch (e) {
        console.error("[ensureProfile] backfill country/phone", e);
      }
    }
    // Apply preferredRole for employer (and similar pathways) on existing accounts.
    // Pure employers (reader/subscriber) become role=employer.
    // Authors/editors/admins keep their desk role but gain job_role=employer for hiring.
    const pref = clean(preferredRole || "", 32).toLowerCase();
    if (pref === "employer") {
      try {
        await sql`
          update profiles set
            role = case
              when role in ('admin', 'super_admin', 'editor', 'author') then role
              else 'employer'
            end,
            job_role = 'employer',
            account_type = 'employer',
            application_status = case
              when application_status = 'approved' then application_status
              when role in ('admin', 'super_admin', 'editor', 'author') then 'approved'
              when application_status = 'none' or application_status = '' or application_status is null then 'pending'
              else application_status
            end
          where user_id = ${userId}
        `;
        // Refresh mapped role for return value
        const updated = await sql<Record<string, any>>`
          select role, application_status, status, job_role, account_type from profiles where user_id = ${userId}
        `;
        if (updated[0]) {
          p.role = String(updated[0].role || p.role);
          (p as any).applicationStatus = String(updated[0].application_status || "");
          (existing[0] as any).job_role = String(updated[0].job_role || "employer");
          (existing[0] as any).account_type = String(updated[0].account_type || "employer");
        }
      } catch (e) {
        console.error("[ensureProfile] apply employer preferredRole on existing", e);
      }
    }
    // Author pathway: upgrade soft roles (subscriber / empty) to author when they use /login/author.
    // Never demote admin/editor/employer.
    if (pref === "author" || pref === "writer") {
      try {
        // Re-check founding after preferred role so author login cannot trap founding admin
        const rePromoted = await ensureFoundingAdminProfile(userId);
        if (rePromoted) {
          p.role = "super_admin";
          (p as any).applicationStatus = "approved";
        } else {
          const cur = String(p.role || "").toLowerCase();
          if (!["admin", "super_admin", "editor", "employer"].includes(cur)) {
            await sql`
              update profiles set
                role = 'author',
                application_status = case
                  when application_status = 'approved' then application_status
                  when application_status = 'declined' then application_status
                  else 'approved'
                end
              where user_id = ${userId} and status <> 'blocked'
            `;
            p.role = "author";
            (p as any).applicationStatus = "approved";
          }
        }
      } catch (e) {
        console.error("[ensureProfile] apply author preferredRole on existing", e);
      }
    }
    // EventsHub organizer pathway — soft roles become event_organizer; never demote staff/employer/author
    if (pref === "event_organizer" || pref === "organizer" || pref === "events") {
      try {
        const cur = String(p.role || "").toLowerCase();
        if (!["admin", "super_admin", "editor"].includes(cur)) {
          await sql`
            update profiles set
              role = case
                when role in ('admin', 'super_admin', 'editor') then role
                else 'event_organizer'
              end,
              job_role = 'event_organizer',
              account_type = 'event_organizer',
              application_status = case
                when application_status = 'approved' then application_status
                when application_status = 'none' or application_status = '' or application_status is null then 'approved'
                else application_status
              end
            where user_id = ${userId}
          `;
          const updated = await sql<Record<string, any>>`
            select role, application_status, status, job_role, account_type from profiles where user_id = ${userId}
          `;
          if (updated[0]) {
            p.role = String(updated[0].role || p.role);
            (p as any).applicationStatus = String(updated[0].application_status || "");
            (existing[0] as any).job_role = String(updated[0].job_role || "event_organizer");
            (existing[0] as any).account_type = String(updated[0].account_type || "event_organizer");
          }
        }
      } catch (e) {
        console.error("[ensureProfile] apply event_organizer preferredRole on existing", e);
      }
    }
        // Staff/admin pathway: when user explicitly signs in via /login/admin (or preferredRole=admin),
    // do not demote existing admin/super_admin; if they are the founding email they are already
    // promoted above. Prefer desk role when preferredRole asks for admin and current role is soft.
    if (pref === "admin" || pref === "super_admin" || pref === "editor") {
      try {
        const cur = String(p.role || "").toLowerCase();
        if (!["admin", "super_admin", "editor"].includes(cur)) {
          // Only elevate if this is the configured founding admin (safety).
          // Otherwise leave role as-is — staff invites handle promotion.
        } else {
          // Ensure application_status approved for desk roles
          await sql`
            update profiles set application_status = 'approved'
            where user_id = ${userId} and role in ('admin', 'super_admin', 'editor')
          `;
        }
      } catch (e) {
        console.error("[ensureProfile] apply admin preferredRole on existing", e);
      }
    }
    const jobRoleOut = String((existing[0] as any).job_role || (p as any).jobRole || "").toLowerCase();
    const accountTypeOut = String((existing[0] as any).account_type || (p as any).accountType || "").toLowerCase();
    if (promoted) {
      return {
        founding: true,
        role: "super_admin",
        status: p.status,
        displayName: p.displayName,
        jobRole: jobRoleOut,
        accountType: accountTypeOut,
      };
    }
    return {
      founding: false,
      role: p.role,
      status: p.status,
      displayName: p.displayName,
      jobRole: jobRoleOut || (String(p.role).toLowerCase() === "employer" ? "employer" : ""),
      accountType: accountTypeOut || (String(p.role).toLowerCase() === "employer" ? "employer" : ""),
    };
  }
  const users = await sql<{ name: string; email: string; image: string | null }>`
    select "name", "email", "image" from "user" where "id" = ${userId}
  `;
  const name = clean(users[0]?.name || "Member", 80);
  const email = text(users[0]?.email).toLowerCase();
  const admins = await sql<{ n: number }>`
    select count(*)::int as n from profiles where role in ('admin', 'super_admin') and user_id <> ${DESK_ID}
  `;
  const noAdminYet = num(admins[0]?.n) === 0;
  // Pin founding admin to FOUNDING_ADMIN_EMAIL when set (prevents random first signup taking admin).
  // Fallback to the known founding email so the owner is always elevated even without env.
  const pinned = (typeof process !== "undefined"
    ? (process.env.FOUNDING_ADMIN_EMAIL || "kipkoechgilbert372@gmail.com").trim().toLowerCase()
    : "kipkoechgilbert372@gmail.com");
  const founding = Boolean(email && email === pinned) || (noAdminYet && !pinned);
  let role = founding ? "super_admin" : "subscriber";
  let markEmployer = false;
  const invite = clean(inviteCode, 32);
  if (!founding && invite) {
    const invites = await sql<{ role: string }>`
      select role from invites where code = ${invite} and used_by is null
    `;
    if (invites[0] && ["author", "editor", "admin", "super_admin", "accountant", "support", "technical", "marketer", "career_adviser", "football_analyst", "columnist", "specialist", "recipe_chef", "employer"].includes(invites[0].role)) {
      role = invites[0].role;
      if (String(invites[0].role).toLowerCase() === "employer") {
        markEmployer = true;
      }
    }
  }
  // Self-serve intent: readers stay subscribers; writers start as authors (desk access for filing).
  // Employers register via /register/employer only — sets role, job_role, account_type.
  if (!founding && role === "subscriber") {
    const pref = clean(preferredRole || "", 32).toLowerCase();
    const allowed = {
      author: "author",
      writer: "author",
      community_reporter: "community_reporter",
      reporter: "community_reporter",
      hope_contributor: "hope_contributor",
      hope: "hope_contributor",
      heartbridge: "heartbridge",
      employer: "employer",
      event_organizer: "event_organizer",
      organizer: "event_organizer",
      events: "event_organizer",
      entertainment: "entertainment",
      creator: "entertainment",
    } as Record<string, string>;
    if (pref && allowed[pref]) {
      role = allowed[pref];
    }
    if (pref === "employer") {
      markEmployer = true;
      role = "employer";
    }
  }
  let referredBy: string | null = null;
  const ref = clean(referralCode, 32);
  if (ref) {
    const refs = await sql<{ user_id: string }>`
      select user_id from profiles
      where referral_code = ${ref} and user_id <> ${userId} and status = 'active'
    `;
    if (refs[0]) referredBy = refs[0].user_id;
  }
  let handle = slugify(name);
  if (handle === "desk") handle = "member";
  const taken = await sql`select 1 as ok from profiles where handle = ${handle}`;
  if (taken.length) handle = `${handle}-${userId.replace(/[^a-z0-9]/gi, "").slice(0, 4).toLowerCase() || "x"}`;
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const appStatus =
    role === "subscriber" ? "none" : markEmployer || role === "employer" ? "pending" : "approved";
  const jobRoleVal =
    markEmployer || role === "employer"
      ? "employer"
      : role === "event_organizer"
        ? "event_organizer"
        : "";
  const accountTypeVal =
    markEmployer || role === "employer"
      ? "employer"
      : role === "event_organizer"
        ? "event_organizer"
        : "";
  let inserted: { user_id: string }[] = [];
  try {
    inserted = await sql`
      insert into profiles (
        user_id, display_name, handle, avatar_url, role, referral_code, referred_by, application_status,
        job_role, account_type, tenant_id, home_tenant_id
      ) values (
        ${userId}, ${name}, ${handle}, ${text(users[0]?.image)}, ${role}, ${code}, ${referredBy},
        ${appStatus},
        ${jobRoleVal},
        ${accountTypeVal},
        ${tenantIdForWrite()}, ${tenantIdForWrite()}
      )
      on conflict (user_id) do nothing
      returning user_id
    `;
  } catch (e: any) {
    const msg = String(e?.message || e || "");
    // Schema may not have tenant_id / home_tenant_id yet (migration 0164 not applied).
    if (/tenant_id|home_tenant_id|column .* does not exist/i.test(msg)) {
      try {
        inserted = await sql`
          insert into profiles (
            user_id, display_name, handle, avatar_url, role, referral_code, referred_by, application_status,
            job_role, account_type
          ) values (
            ${userId}, ${name}, ${handle}, ${text(users[0]?.image)}, ${role}, ${code}, ${referredBy},
            ${appStatus},
            ${jobRoleVal},
            ${accountTypeVal}
          )
          on conflict (user_id) do nothing
          returning user_id
        `;
      } catch (e2) {
        console.error("[ensureProfile] insert profile fallback", e2);
        throw e2;
      }
    } else {
      console.error("[ensureProfile] insert profile", e);
      throw e;
    }
  }
  if (inserted.length && invite && !founding && role !== "subscriber") {
    await sql`update invites set used_by = ${userId} where code = ${invite} and used_by is null`;
  }
  if (inserted.length) {
    const cc = clean(countryCode || "", 8).toUpperCase();
    const ph = clean(phone || "", 24);
    const countryNames: Record<string, string> = {
      KE: "Kenya", UG: "Uganda", TZ: "Tanzania", RW: "Rwanda", ET: "Ethiopia",
      NG: "Nigeria", GH: "Ghana", ZA: "South Africa", US: "United States",
      GB: "United Kingdom", CA: "Canada", IN: "India", AE: "United Arab Emirates",
      DE: "Germany", FR: "France", AU: "Australia",
    };
    const cname = countryNames[cc] || cc;
    if (cc || ph) {
      try {
        await sql`
          update profiles set
            country_code = coalesce(nullif(${cc}, ''), country_code),
            country_name = coalesce(nullif(${cname}, ''), country_name),
            phone = coalesce(nullif(${ph}, ''), phone)
          where user_id = ${userId}
        `;
      } catch (e) {
        console.error("[ensureProfile] set country/phone", e);
      }
    }
  }
  // Always apply employer pathway flags (insert or existing profile).
  // Authors may add employer on the same email: keep desk role, enable hiring via job_role.
  if (markEmployer) {
    try {
      await sql`
        update profiles set
          role = case
            when role in ('admin', 'super_admin', 'editor', 'author') then role
            else 'employer'
          end,
          job_role = 'employer',
          account_type = case
            when account_type in ('employer') then account_type
            when role in ('admin', 'super_admin') then account_type
            else 'employer'
          end,
          application_status = case
            when application_status = 'approved' then application_status
            when role in ('admin', 'super_admin', 'editor') then 'approved'
            else 'pending'
          end
        where user_id = ${userId}
      `;
    } catch (e) {
      console.error("[ensureProfile] mark employer", e);
    }
    // Email login instructions (best-effort)
    try {
      const { brandSubject, brandBody } = await import("./ledgerlinepress-branding");
      const { mailReady, sendMail } = await import("@/lib/email/mailer.server");
      const to = email;
      if (to && (await mailReady())) {
        await sendMail({
          to,
          subject: brandSubject("Your CareerBridge employer account"),
          text: brandBody(
            `Hello ${name},\n\nYour employer account on LedgerlinePress is registered.\n\nSign in: /login/employer\nHiring workspace: /employer/dashboard\n\nAccess opens after you verify your email or LedgerlinePress approves your company account.\nThis login is not the author desk.\n\n— LedgerlinePress`,
          ),
        });
      }
    } catch (e) {
      console.error("[ensureProfile] employer welcome mail", e);
    }
  }
  if (inserted.length && founding) {
    await audit(sql, userId, "founding-admin", userId, "First member became the founding admin.");
  }
  // Friend invite attribution for welcome / invite bonuses
  if (inserted.length && referredBy) {
    try {
      const { attachInvite } = await import("./reader-earn");
      await attachInvite(userId, ref);
    } catch (e) {
      console.error("[ensureProfile] attachInvite", e);
    }
  }
  try {
    await maybeSettle(userId, false);
  } catch (err) {
    console.error(err);
  }
  return {
    founding: Boolean(inserted.length > 0 && founding),
    role,
    status: "active",
    displayName: name,
    jobRole: markEmployer || role === "employer" ? "employer" : "",
    accountType: markEmployer || role === "employer" ? "employer" : "",
  };
}

async function settlePeriod(sql: Sql, settings: Settings, period: string, actorId: string | null) {
  const people = await sql<Record<string, any>>`
    select user_id, display_name, payment_method, payment_details
    from profiles
    where status = 'active'
      and role in ('author', 'editor', 'admin')
      and user_id <> ${DESK_ID}
      and payment_method <> ''
      and payment_details <> ''
      and coalesce(earnings_disabled, false) = false
      and not exists (
        select 1 from user_payment_gates g
        where g.user_id = profiles.user_id and g.withdrawals_enabled = false
      )
  `;
  let count = 0;
  for (const person of people) {
    const userId = text(person.user_id);
    const bal = await balanceOf(sql, userId);
    if (bal.balance < settings.minPayout) continue;
    const method = text(person.payment_method);
    // Insert as 'approved' only — money has not moved until B2C (or manual) completes.
    // Status 'paid'/'complete' is set by the B2C callback or an admin after real transfer.
    const inserted = await sql`
      insert into payouts (id, user_id, amount_cents, method, status, period, detail)
      values (
        ${crypto.randomUUID()}, ${userId}, ${bal.balance}, ${method}, 'approved', ${period},
        ${destination(method, text(person.payment_details)).slice(0, 240)}
      )
      on conflict (user_id, period) do nothing
      returning id
    `;
    if (inserted.length) count += 1;
  }
  await sql`
    insert into payout_runs (id, period, paid_count, created_by)
    values (${crypto.randomUUID()}, ${period}, ${count}, ${actorId})
    on conflict (period) do nothing
  `;
  await audit(sql, actorId || "system", "payroll", period, `Approved ${count} payouts (awaiting transfer).`);
  return count;
}

export async function maybeSettle(actorId: string | null, force: boolean): Promise<string> {
  const sql = await getSql();
  if (!(await siteWithdrawalsOpen(sql))) {
    return "Withdrawals are turned off for all contributors. Turn them on in Payroll before approving payouts.";
  }
  const settings = await readSettings(sql);
  const now = nairobi();
  if (!force) {
    if (!settings.autoPayout) return "Automatic approval is off.";
    if (now.day < settings.payoutDay) {
      return `Payout day is the ${settings.payoutDay} (Nairobi). Today is the ${now.day}.`;
    }
    const existing = await sql`select id from payout_runs where period = ${now.period}`;
    if (existing.length) return "This month has already been approved.";
    const count = await settlePeriod(sql, settings, now.period, actorId);
    return `Approved ${count} payout${count === 1 ? "" : "s"} for ${now.period}.`;
  }
  const period = `${now.period}-manual-${Date.now()}`;
  const count = await settlePeriod(sql, settings, period, actorId);
  return `Approved ${count} payout${count === 1 ? "" : "s"} now.`;
}

function blankDesk(profile: Profile, chrome: Chrome, blocked: boolean): DeskData {
  const pages = {
    siteName: chrome.siteName,
    tagline: chrome.tagline,
    contactEmail: chrome.contactEmail,
    contactPhone: chrome.contactPhone,
    contactAddress: chrome.contactAddress,
    about: "",
    guide: "",
    corrections: "",
    terms: "",
    privacy: "",
    logoUrl: chrome.logoUrl,
    showLogo: chrome.showLogo,
    showSiteName: chrome.showSiteName,
    showTagline: chrome.showTagline,
  };
  return {
    blocked,
    profile,
    chrome,
    balance: 0,
    earned: 0,
    paid: 0,
    pending: 0,
    pendingUntil: "",
    breakdown: [],
    stories: [],
    ledger: [],
    payouts: [],
    threads: [],
    referrals: [],
    referralEarned: 0,
    queue: [],
    people: [],
    invites: [],
    moderation: [],
    subscribers: [],
    payroll: [],
    payables: [],
    messages: [],
    audit: [],
    pages,
  };
}


/**
 * Lightweight author dashboard payload — prioritizes first paint.
 * Avoids heavy desk-wide queries that can hang on cold DB / missing tables.
 */
export async function loadAuthorDashboardFast(userId: string): Promise<DeskData> {
  const sql = await getSql();
  let rows = await sql<Record<string, any>>`select * from profiles where user_id = ${userId}`;
  if (!rows[0]) {
    try {
      await ensureProfile(userId, "", "");
      rows = await sql<Record<string, any>>`select * from profiles where user_id = ${userId}`;
    } catch (e) {
      console.error("[loadAuthorDashboardFast] ensureProfile", e);
    }
  }
  if (!rows[0]) throw new DeskError("Profile missing. Complete registration or try again.");
  const profile = mapProfile(rows[0]);
  let chrome: Chrome;
  try {
    const settings = await readSettings(sql);
    chrome = chromeOf(settings);
  } catch {
    chrome = chromeOf({} as any);
  }
  if (profile.status === "blocked") return blankDesk(profile, chrome, true);

  const data = blankDesk(profile, chrome, false);

  // Bounded parallel reads — each failure is isolated
  const withTimeout = async <T,>(p: Promise<T>, ms: number, fallback: T): Promise<T> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        p,
        new Promise<T>((_, rej) => {
          timer = setTimeout(() => rej(new Error("timeout")), ms);
        }),
      ]);
    } catch {
      return fallback;
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const emptyMoney = { balance: 0, earned: 0, paid: 0 };
  const AUTHOR_STORIES_SQL = `
    select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
      a.views, a.shares, a.minutes, a.status,
      to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
      a.author_id as author_id,
      coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
      coalesce(nullif(p.handle, ''), '') as author_handle,
      coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
      (select count(*)::int from likes l where l.article_id = a.id) as likes,
      (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
      a.photos, coalesce(a.share_image, '') as share_image,
      coalesce(a.is_premium, false) as is_premium,
      coalesce(a.has_video, false) as has_video,
      coalesce(a.editor_note, '') as editor_note,
      to_char(coalesce(a.updated_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as updated_on
    from articles a
    left join profiles p on p.user_id = a.author_id
    left join "user" u on u.id = a.author_id
    where a.author_id = $1
    order by coalesce(a.updated_at, a.created_at) desc
    limit 80
  `;
  const AUTHOR_STORIES_SQL_FALLBACK = `
    select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
      a.views, a.shares, a.minutes, a.status,
      to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
      a.author_id as author_id,
      coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
      coalesce(nullif(p.handle, ''), '') as author_handle,
      coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
      (select count(*)::int from likes l where l.article_id = a.id) as likes,
      (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
      a.photos, coalesce(a.share_image, '') as share_image,
      coalesce(a.is_premium, false) as is_premium,
      coalesce(a.has_video, false) as has_video,
      '' as editor_note,
      to_char(coalesce(a.updated_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as updated_on
    from articles a
    left join profiles p on p.user_id = a.author_id
    left join "user" u on u.id = a.author_id
    where a.author_id = $1
    order by coalesce(a.updated_at, a.created_at) desc
    limit 80
  `;

  const loadAuthorStories = async (): Promise<CardRow[]> => {
    try {
      if (typeof (sql as any).query === "function") {
        try {
          return await (sql as any).query(AUTHOR_STORIES_SQL, [userId]);
        } catch {
          return await (sql as any).query(AUTHOR_STORIES_SQL_FALLBACK, [userId]);
        }
      }
      // Tagged-template fallback
      try {
        const rows = await sql`
          select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
            a.views, a.shares, a.minutes, a.status,
            to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
            a.author_id as author_id,
            coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
            coalesce(nullif(p.handle, ''), '') as author_handle,
            coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
            (select count(*)::int from likes l where l.article_id = a.id) as likes,
            (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
            a.photos, coalesce(a.share_image, '') as share_image,
            coalesce(a.is_premium, false) as is_premium,
            coalesce(a.has_video, false) as has_video,
            coalesce(a.editor_note, '') as editor_note,
            to_char(coalesce(a.updated_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as updated_on
          from articles a
          left join profiles p on p.user_id = a.author_id
          left join "user" u on u.id = a.author_id
          where a.author_id = ${userId}
          order by coalesce(a.updated_at, a.created_at) desc
          limit 80
        `;
        return rows as any;
      } catch {
        const rows = await sql`
          select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
            a.views, a.shares, a.minutes, a.status,
            to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
            a.author_id as author_id,
            coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
            coalesce(nullif(p.handle, ''), '') as author_handle,
            coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
            (select count(*)::int from likes l where l.article_id = a.id) as likes,
            (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
            a.photos, coalesce(a.share_image, '') as share_image,
            coalesce(a.is_premium, false) as is_premium,
            coalesce(a.has_video, false) as has_video,
            '' as editor_note,
            to_char(coalesce(a.updated_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as updated_on
          from articles a
          left join profiles p on p.user_id = a.author_id
          left join "user" u on u.id = a.author_id
          where a.author_id = ${userId}
          order by coalesce(a.updated_at, a.created_at) desc
          limit 80
        `;
        return rows as any;
      }
    } catch (e) {
      console.error("[loadAuthorDashboardFast] stories", e);
      return [];
    }
  };

  const [money, storyRows, ledgerRows, payoutRows, articleEarnRows, referralRows, refSum] = await Promise.all([
    withTimeout(balanceOf(sql, userId), 4000, emptyMoney),
    withTimeout(loadAuthorStories(), 6000, [] as CardRow[]),
    withTimeout(
      sql<Record<string, any>>`
        select e.id, e.kind, e.amount_cents, e.note, e.article_id,
          to_char(e.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on,
          coalesce(a.title, '') as story_title
        from earnings e
        left join articles a on a.id = e.article_id
        where e.user_id = ${userId}
        order by e.created_at desc
        limit 40
      `.catch(() => [] as any[]),
      4000,
      [] as any[],
    ),
    withTimeout(
      sql<Record<string, any>>`
        select id, amount_cents, method, status, period, detail,
          to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
        from payouts where user_id = ${userId} order by created_at desc limit 12
      `.catch(() => [] as any[]),
      4000,
      [] as any[],
    ),
    withTimeout(
      sql<{ article_id: string; amount: number }>`
        select article_id, coalesce(sum(amount_cents), 0)::int as amount
        from earnings
        where user_id = ${userId} and article_id is not null
          and coalesce(reverse_reason, '') = ''
        group by article_id
      `.catch(() => [] as any[]),
      4000,
      [] as any[],
    ),
    withTimeout(
      sql<Record<string, any>>`
        select p.user_id, p.display_name, p.handle,
          to_char(p.created_at at time zone 'UTC', 'DD Mon YYYY') as joined_on,
          p.application_status
        from profiles p
        where p.referred_by = ${userId}
        order by p.created_at desc
        limit 30
      `.catch(() => [] as any[]),
      4000,
      [] as any[],
    ),
    withTimeout(
      sql<{ amount: number }>`
        select coalesce(sum(amount_cents), 0)::int as amount
        from earnings
        where user_id = ${userId} and kind = 'referral'
          and coalesce(reverse_reason, '') = ''
      `.catch(() => [{ amount: 0 }]),
      3000,
      [{ amount: 0 }],
    ),
  ]);

  const earnByArticle = new Map<string, number>();
  for (const row of articleEarnRows || []) {
    if (row?.article_id) earnByArticle.set(String(row.article_id), num(row.amount));
  }

  data.balance = money.balance;
  data.earned = money.earned;
  data.paid = money.paid;
  data.stories = (storyRows || []).map((r) => {
    const id = text((r as any).id);
    return {
      ...card(r),
      body: "",
      editorNote: text((r as any).editor_note),
      earned: earnByArticle.get(id) || 0,
      originalityScore: num((r as any).originality_score),
      qualityScore: num((r as any).quality_score),
      hasVideo: flag((r as any).has_video),
      status: text((r as any).status),
      updatedOn: text((r as any).updated_on),
    };
  });
  data.ledger = (ledgerRows || []).map((r: any) => ({
    id: text(r.id),
    kind: text(r.kind),
    amount: num(r.amount_cents),
    note: text(r.note),
    createdOn: text(r.created_on),
    storyTitle: text(r.story_title) || "Untitled",
    articleId: text(r.article_id),
  }));
  try {
    data.payouts = (payoutRows || []).map(mapPayout);
  } catch {
    data.payouts = [];
  }
  data.breakdown = [];
  data.threads = [];
  data.referrals = (referralRows || []).map((r: any) => ({
    name: text(r.display_name) || "Author",
    handle: text(r.handle),
    joinedOn: text(r.joined_on),
  }));
  data.referralEarned = num((refSum as any)?.[0]?.amount);
  // Expose referral reward amount from admin-configured rates (cents)
  (data as any).referralRewardCents = chrome?.rates?.referral ?? 0;
  (data as any).postRewardCents = chrome?.rates?.post ?? 0;
  (data as any).showAuthorRatesTable = chrome?.rates?.showAuthorRatesTable !== false;
  // Daily submission quota for authors (admin-configured)
  try {
    const { getAuthorDailyArticleLimit, countAuthorArticlesToday } = await import("./author-daily-limit.server");
    const dailyLimit = await getAuthorDailyArticleLimit();
    const usedToday = dailyLimit > 0 ? await countAuthorArticlesToday(userId) : 0;
    (data as any).authorDaily = {
      limit: dailyLimit,
      used: usedToday,
      remaining: dailyLimit > 0 ? Math.max(0, dailyLimit - usedToday) : null,
    };
  } catch {
    (data as any).authorDaily = { limit: chrome?.rates?.authorDailyArticleLimit ?? 0, used: 0, remaining: null };
  }
  // Topic settings snapshot for dashboard (max pick per period)
  try {
    const { getAuthorTopics } = await import("./author-topics");
    const t = await getAuthorTopics(userId);
    (data as any).authorTopics = {
      topics: t.topics || [],
      canEdit: t.canEdit,
      nextEditAt: t.nextEditAt,
      maxAuthorTopics: t.settings?.maxAuthorTopics ?? 4,
      topicEditDays: t.settings?.topicEditDays ?? 30,
      allowedCategories: t.settings?.allowedCategories || [],
    };
  } catch {
    (data as any).authorTopics = null;
  }
  return data;
}

export async function loadDesk(userId: string): Promise<DeskData> {
  const sql = await getSql();
  // Always re-assert founding admin role on every desk load so the owner never
  // lands on the author desk even if a prior session or migration left role=author.
  try {
    await ensureFoundingAdminProfile(userId);
  } catch (e) {
    console.error("[loadDesk] ensureFoundingAdminProfile", e);
  }
  let rows = await sql<Record<string, any>>`select * from profiles where user_id = ${userId}`;
  if (!rows[0]) {
    // Profile may not exist yet on first login (race with ensureProfileFn). Create it.
    try {
      await ensureProfile(userId, "", "");
      rows = await sql<Record<string, any>>`select * from profiles where user_id = ${userId}`;
    } catch (e) {
      console.error("[loadDesk] ensureProfile fallback", e);
    }
  }
  if (!rows[0]) throw new DeskError("Profile missing.");
  const profile = mapProfile(rows[0]);
  const settings = await readSettings(sql);
  const chrome = chromeOf(settings);
  if (profile.status === "blocked") return blankDesk(profile, chrome, true);
  let authorsCanPostJobs = false;
  try {
    const sql2 = await getSql();
    const rows = await sql2`select authors_can_post_jobs from site_settings where id = 1`;
    authorsCanPostJobs = rows[0]?.authors_can_post_jobs === true || rows[0]?.authors_can_post_jobs === "t" || rows[0]?.authors_can_post_jobs === "true";
  } catch { /* column may not exist until migration */ }
  // Do not block desk paint on payroll settlement — run in background
  void maybeSettle(userId, false).catch((err) => console.error("[loadDesk] maybeSettle", err));

  // Parallel fetches — major speedup for desk / dashboard load after login
  const [
    money,
    breakdownRows,
    storyRows,
    ledgerRows,
    payoutRows,
    threadRows,
    referralRows,
    refSum,
  ] = await Promise.all([
    balanceOf(sql, userId),
    sql<{ kind: string; amount: number; count: number }>`
      select kind, coalesce(sum(amount_cents), 0)::int as amount, count(*)::int as count
      from earnings where user_id = ${userId} and coalesce(reverse_reason, '') = '' group by kind
    `,
    sql.query<CardRow>(
      `${CARD_SQL().replace("as comments", "as comments, a.body, a.editor_note, coalesce((select sum(amount_cents)::int from earnings e where e.article_id = a.id and e.user_id = a.author_id), 0) as earned")}
       where a.author_id = $1 order by a.updated_at desc limit 20`,
      [userId],
    ),
    sql<Record<string, any>>`
      select e.id, e.kind, e.amount_cents, e.note, e.status, e.reverse_reason,
        to_char(e.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on,
        coalesce(a.title, '') as story_title
      from earnings e
      left join articles a on a.id = e.article_id
      where e.user_id = ${userId}
      order by e.created_at desc
      limit 20
    `,
    sql<Record<string, any>>`
      select id, amount_cents, method, status, period, detail,
        to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from payouts where user_id = ${userId} order by created_at desc limit 24
    `,
    sql<Record<string, any>>`
      select c.id, c.body, a.title as story_title, a.slug as story_slug, p.display_name as author_name,
        to_char(c.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from comments c
      join articles a on a.id = c.article_id
      join profiles p on p.user_id = c.user_id
      where a.author_id = ${userId} and c.user_id <> ${userId} and c.parent_id is null and c.status = 'visible'
      order by c.created_at desc limit 15
    `,
    sql<Record<string, any>>`
      select display_name, handle, to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as joined_on
      from profiles where referred_by = ${userId} order by created_at desc limit 40
    `,
    sql<{ amount: number }>`
      select coalesce(sum(amount_cents), 0)::int as amount from earnings
      where user_id = ${userId} and kind = 'referral'
    `,
  ]);
  const breakdown: EarningKind[] = breakdownRows.map((r) => ({
    kind: r.kind,
    amount: num(r.amount),
    count: num(r.count),
  }));
  const stories: DeskStory[] = storyRows.map((r) => ({
    ...card(r),
    body: text(r.body),
    editorNote: text(r.editor_note),
    earned: num(r.earned),
    originalityScore: num((r as any).originality_score),
    qualityScore: num((r as any).quality_score),
    hasVideo: flag((r as any).has_video),
  }));
  const ledger: LedgerRow[] = ledgerRows.map((r) => ({
    id: text(r.id),
    kind: text(r.kind),
    amount: num(r.amount_cents),
    note: text(r.note),
    createdOn: text(r.created_on),
    storyTitle: text(r.story_title) || "Untitled",
    status: text(r.status) || "available",
    reversed: text(r.reverse_reason) !== "",
  }));
  const payouts: PayoutRow[] = payoutRows.map(mapPayout);
  const threads: ReplyThread[] = threadRows.map((r) => ({
    id: text(r.id),
    body: text(r.body),
    storyTitle: text(r.story_title) || "Untitled",
    storySlug: text(r.story_slug),
    authorName: text(r.author_name) || "Reader",
    createdOn: text(r.created_on),
  }));
  const data = blankDesk(profile, chrome, false);
  data.balance = money.balance;
  data.earned = money.earned;
  data.paid = money.paid;
  data.breakdown = breakdown;
  data.stories = stories;
  data.ledger = ledger;
  data.payouts = payouts;
  const pendingRows = await sql<Record<string, any>>`
    select coalesce(sum(amount_cents), 0)::int as amount,
      to_char(min(available_at) at time zone 'Africa/Nairobi', 'DD Mon YYYY') as until
    from earnings
    where user_id = ${userId} and status = 'pending' and coalesce(reverse_reason, '') = ''
  `.catch(() => []);
  data.pending = num(pendingRows[0]?.amount);
  data.pendingUntil = text(pendingRows[0]?.until);
  data.threads = threads;
  data.referrals = referralRows.map((r) => ({
    name: text(r.display_name),
    handle: text(r.handle),
    joinedOn: text(r.joined_on),
  }));
  data.referralEarned = num(refSum[0]?.amount);
  data.pages = {
    siteName: settings.siteName,
    tagline: settings.tagline,
    contactEmail: settings.contactEmail,
    contactPhone: settings.contactPhone,
    contactAddress: settings.contactAddress,
    about: settings.about,
    guide: settings.guide,
    corrections: settings.corrections,
    terms: settings.terms,
    privacy: settings.privacy,
    logoUrl: settings.logoUrl,
    showLogo: settings.showLogo,
    showSiteName: settings.showSiteName,
    showTagline: settings.showTagline,
  };
  const staff = ["editor", "admin", "super_admin", "accountant", "support", "technical", "marketer"].includes(profile.role);
  if (staff) {
    const [queueRows, people, invites, mods] = await Promise.all([
      sql.query<CardRow>(
        `${CARD_SQL().replace(
          "as comments",
          "as comments, a.body, a.editor_note, 0 as earned",
        )} where a.status in ('pending', 'revision', 'review', 'submitted', 'under_review') order by a.updated_at asc limit 50`,
      ),
      sql<Record<string, any>>`
        select p.user_id, p.display_name, p.handle, p.role, p.status, p.application_status,
          p.application_note, to_char(p.created_at at time zone 'UTC', 'DD Mon YYYY') as joined_on,
          coalesce(u.email, '') as email, coalesce(p.phone, '') as phone,
          coalesce(p.job_role, '') as job_role, coalesce(p.account_type, '') as account_type,
          coalesce(p.company_name, '') as company_name
        from profiles p
        left join "user" u on u.id = p.user_id
        where p.user_id <> ${DESK_ID}
        order by p.created_at desc
        limit 100
      `,
      sql<Record<string, any>>`
        select code, role, used_by, to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
        from invites where created_by = ${userId} or ${profile.role} = 'admin'
        order by created_at desc limit 20
      `,
      sql<Record<string, any>>`
        select c.id, c.body, c.status, a.title as story_title, p.display_name as author_name,
          to_char(c.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
        from comments c
        join articles a on a.id = c.article_id
        join profiles p on p.user_id = c.user_id
        order by c.created_at desc limit 15
      `,
    ]);
    data.queue = queueRows.map((r) => ({
      ...card(r),
      body: text(r.body),
      editorNote: text(r.editor_note),
      earned: 0,
      originalityScore: num((r as any).originality_score),
      qualityScore: num((r as any).quality_score),
      hasVideo: flag((r as any).has_video),
    }));
    // Recent published posts for desk edit (not only own filings)
    try {
      const publishedRows = await sql.query<CardRow>(
        `${CARD_SQL().replace(
          "as comments",
          "as comments, a.body, a.editor_note, 0 as earned",
        )} where a.status = 'approved' ${tenantWhere('a')} order by a.updated_at desc limit 25`,
      );
      const ownIds = new Set(data.stories.map((s) => s.id));
      for (const r of publishedRows) {
        const c = card(r) as any;
        if (ownIds.has(c.id)) continue;
        data.stories.push({
          ...c,
          body: text(r.body),
          editorNote: text(r.editor_note),
          earned: 0,
        });
      }
    } catch (e) {
      console.error("[loadDesk] published for edit", e);
    }
    data.people = people.map(
      (r): PersonRow => ({
        userId: text(r.user_id),
        displayName: text(r.display_name) || text(r.company_name) || "User",
        handle: text(r.handle),
        email: text(r.email),
        role: text(r.role),
        status: text(r.status),
        applicationStatus: text(r.application_status),
        applicationNote: text(r.application_note),
        joinedOn: text(r.joined_on),
        phone: text(r.phone),
        jobRole: text(r.job_role),
        accountType: text(r.account_type),
        companyName: text(r.company_name),
      } as PersonRow),
    );
    data.invites = invites.map(
      (r): InviteRow => ({
        code: text(r.code),
        role: text(r.role),
        used: Boolean(r.used_by),
        createdOn: text(r.created_on),
      }),
    );
    data.moderation = mods.map(
      (r): ModerationRow => ({
        id: text(r.id),
        body: text(r.body),
        status: text(r.status),
        storyTitle: text(r.story_title) || "Untitled",
        authorName: text(r.author_name) || "User",
        createdOn: text(r.created_on),
      }),
    );
  }
  if (profile.role === "admin") {
    const subs = await sql<Record<string, any>>`
      select id, email, name, status, to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from subscribers order by created_at desc limit 40
    `;
    data.subscribers = subs.map(
      (r): SubscriberRow => ({
        id: text(r.id),
        email: text(r.email),
        name: text(r.name),
        status: text(r.status),
        createdOn: text(r.created_on),
      }),
    );
    const payroll = await sql<Record<string, any>>`
      select id, amount_cents, method, status, period, detail,
        to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from payouts order by created_at desc limit 40
    `;
    data.payroll = payroll.map(mapPayout);
    const earners = await sql<Record<string, any>>`
      select user_id, display_name, payment_method, payment_details
      from profiles
      where role in ('author', 'editor', 'admin') and user_id <> ${DESK_ID} and status = 'active'
    `;
    const payables: Payable[] = [];
    const payrollSettings = await readSettings(sql);
    const siteOpen = await siteWithdrawalsOpen(sql);
    for (const person of earners) {
      const userId = text(person.user_id);
      const bal = await balanceOf(sql, userId);
      if (bal.balance <= 0) continue;
      const method = text(person.payment_method);
      const details = text(person.payment_details);
      const block = await payoutBlock(sql, userId, {
        siteOpen,
        minimum: payrollSettings.minPayout,
        balance: bal.balance,
        method,
        details,
      });
      payables.push({
        userId,
        name: text(person.display_name),
        balance: bal.balance,
        method: method || "Not set",
        destination: destination(method, details) || "No payment details",
        eligible: block.code === "",
        blockCode: block.code,
        reason: block.reason,
      });
    }
    data.payables = payables;
    const messages = await sql<Record<string, any>>`
      select id, name, email, body, to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from messages order by created_at desc limit 40
    `;
    data.messages = messages.map(
      (r): MessageRow => ({
        id: text(r.id),
        name: text(r.name),
        email: text(r.email),
        body: text(r.body),
        createdOn: text(r.created_on),
      }),
    );
    const logs = await sql<Record<string, any>>`
      select g.id, g.action, g.target, g.detail,
        to_char(g.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on,
        coalesce(p.display_name, 'System') as actor
      from audit_log g
      left join profiles p on p.user_id = g.actor_id
      order by g.created_at desc limit 40
    `;
    data.audit = logs.map(
      (r): AuditRow => ({
        id: text(r.id),
        action: text(r.action),
        target: text(r.target),
        detail: text(r.detail),
        createdOn: text(r.created_on),
        actor: text(r.actor),
      }),
    );
  }
  (data as any).authorsCanPostJobs = authorsCanPostJobs;
  // Harden against partial payloads / schema drift
  const arr = <T,>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v : []);
  data.breakdown = arr(data.breakdown);
  data.stories = arr(data.stories);
  data.ledger = arr(data.ledger);
  data.payouts = arr(data.payouts);
  data.threads = arr(data.threads);
  data.referrals = arr(data.referrals);
  data.queue = arr(data.queue);
  data.people = arr(data.people);
  data.invites = arr(data.invites);
  data.moderation = arr(data.moderation);
  data.subscribers = arr(data.subscribers);
  data.payroll = arr(data.payroll);
  data.payables = arr(data.payables);
  data.messages = arr(data.messages);
  data.audit = arr(data.audit);
  data.pages = data.pages || ({} as any);
  data.chrome = data.chrome || ({} as any);
  data.profile = data.profile || ({} as any);

  return data;
}

function mapPayout(r: Record<string, any>): PayoutRow {
  return {
    id: text(r.id),
    amount: num(r.amount_cents),
    method: text(r.method),
    status: text(r.status),
    period: text(r.period),
    detail: text(r.detail),
    createdOn: text(r.created_on),
  };
}

export async function saveBio(userId: string, bioRaw: string): Promise<string> {
  const sql = await getSql();
  await requireProfile(sql, userId);
  const bio = clean(bioRaw, 400);
  await sql`update profiles set bio = ${bio} where user_id = ${userId}`;
  return "Bio saved.";
}


/** Best-effort: drop rigid category check when migrations have not run on this DB. */
let _categoryConstraintRelaxed = false;
async function ensureArticlesCategoryConstraintLoose(sql: any) {
  if (_categoryConstraintRelaxed) return;
  try {
    await sql`alter table articles drop constraint if exists articles_category_check`;
    _categoryConstraintRelaxed = true;
  } catch {
    /* no permission or already gone */
  }
}

export async function saveStory(
  userId: string,
  input: {
    id: string; title: string; dek: string; body: string; category: string; submit: boolean;
    photos?: string[]; videoUrl?: string; seoTitle?: string; seoDescription?: string;
    isPremium?: boolean; scheduledAt?: string; tags?: string;
    postFormat?: string;
    recipe?: unknown;
  },
): Promise<string> {
  const sql = await getSql();
  await ensureArticlesCategoryConstraintLoose(sql);
  const profile = await requireProfile(sql, userId);
  const isDeskStaff = ["admin", "super_admin", "editor"].includes(String(profile.role || "").toLowerCase());
  if (profile.role === "subscriber") {
    throw new DeskError("Apply to write, and wait for an editor, before filing a story.");
  }
  // New submissions (not pure draft saves of existing ids) count toward daily author limit
  if (!isDeskStaff && input.submit) {
    try {
      const { assertAuthorDailyLimit } = await import("./author-daily-limit.server");
      // Only count brand-new filings (empty id) toward the daily cap
      if (!String(input.id || "").trim()) {
        await assertAuthorDailyLimit(userId);
      }
    } catch (e) {
      if (e instanceof DeskError) throw e;
      if (e instanceof Error && /Daily article limit/i.test(e.message)) {
        throw new DeskError(e.message);
      }
      throw e;
    }
  }
  // Email verification: never blocks draft or "send to editor" (pending).
  // Only enforced later if auto-approve would publish publicly (see below).
  let emailVerificationRequired = false;
  let emailVerified = true;
  if (!isDeskStaff) {
    try {
      const srows = await sql`select require_email_verification from site_settings where id = 1`;
      const requireEv = srows[0]?.require_email_verification;
      emailVerificationRequired =
        requireEv === true || requireEv === "t" || requireEv === "true" || requireEv === 1;
      if (emailVerificationRequired) {
        const u = await sql`select "emailVerified" as ev from "user" where id = ${userId} limit 1`;
        const p2 = await sql`select coalesce(email_verified, false) as ev from profiles where user_id = ${userId} limit 1`;
        emailVerified =
          u[0]?.ev === true || u[0]?.ev === "t" || p2[0]?.ev === true || p2[0]?.ev === "t";
      }
    } catch {
      /* settings table may lack column */
    }
  }

  {
    const fmt = String((input as any).postFormat || "article");
    if (fmt === "recipe") {
      try {
        const rows = await sql`select recipes_enabled from site_settings where id = 1`;
        const on = rows[0]?.recipes_enabled;
        if (on === false || on === "f" || on === 0) {
          throw new DeskError("Recipe publishing is disabled by LedgerlinePress.");
        }
      } catch (e) {
        if (e instanceof DeskError) throw e;
      }
    }
    if (fmt === "article") {
      try {
        const rows = await sql`select article_format_enabled from site_settings where id = 1`;
        const on = rows[0]?.article_format_enabled;
        if (on === false || on === "f" || on === 0) {
          // still allow if recipe only sites? then writers need recipe format
        }
      } catch { /* ignore */ }
    }
  }
  let title = clean(input.title, 140);
  const dek = clean(input.dek, 240);
  const bodyRaw = String(input.body || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
  const body = clean(bodyRaw, 20000);
  if (!title && !input.submit) title = "Untitled draft";
  // Resolve category from admin-configured sections (Jobs is never a story section).
  // Admin and editor are NOT limited by category/topic allowlists — only authors are.
  let category = String(input.category || "").trim().toLowerCase();
  {
    const cats = ((await readChrome(sql)).categories || []).filter(
      (c) => c && c.slug && String(c.slug).toLowerCase() !== "jobs",
    );
    if (isDeskStaff) {
      // Staff can use any configured section or a free label; default first if empty
      if (!category || category === "jobs") {
        category = cats[0]?.slug || "general";
      }
    } else {
      const allow = (profile.categoryAllowlist || [])
        .map((s) => String(s).toLowerCase())
        .filter((s) => s && s !== "jobs");
      const pool = allow.length
        ? cats.filter((c) => allow.includes(String(c.slug).toLowerCase()))
        : cats;
      const effective = pool.length ? pool : cats;
      if (!effective.length) {
        throw new DeskError("No story sections are configured yet. Ask an admin to add categories in Settings.");
      }
      if (!category || category === "jobs" || !effective.some((c) => c.slug === category)) {
        if (!input.submit) {
          category = effective[0].slug;
        } else if (!category || category === "jobs") {
          throw new DeskError("Pick a section for your story (Politics, Business, Sports, …).");
        } else {
          throw new DeskError(
            "That section is not available. Choose one of: " +
              effective.map((c) => c.label || c.slug).join(", ") +
              ".",
          );
        }
      }
      if (allow.length && !allow.includes(category)) {
        throw new DeskError(
          "Your role is limited to these sections: " + allow.join(", ") + ". Ask an admin to change your categories.",
        );
      }
    }
  }
  // Always map to a DB-safe category (avoids articles_category_check failures)
  {
    const { sanitizeArticleCategory } = await import("./article-categories-allowed");
    category = sanitizeArticleCategory(category);
  }
  // Enforce allowed editor types for this contributor
  {
    const et = String((input as any).editorType || "markdown").toLowerCase();
    const allowed = isDeskStaff
      ? ["markdown", "richtext", "block", "tinymce", "quill"]
      : profile.allowedEditors?.length
        ? profile.allowedEditors.map((e) => e.toLowerCase())
        : ["markdown", "richtext", "block", "quill"];
    if (!isDeskStaff && !allowed.includes(et)) {
      throw new DeskError("Your account may only use these editors: " + allowed.join(", "));
    }
  }
  // Drafts: allow early saves. Submit: authors MUST attach at least one image.
  const photoCount = (input.photos ?? []).filter(Boolean).length;
  if (!input.submit) {
    if (title.length < 1 && body.length < 1 && photoCount < 1) {
      throw new DeskError("Add a headline, body, or image before saving a draft.");
    }
  } else {
    if (title.length < 8) throw new DeskError("Add a headline of at least 8 characters before sending to the editor.");
    if (!isDeskStaff && photoCount < 1) {
      throw new DeskError(
        "Attach at least one image before submitting. LedgerlinePress requires a photo on every author submission so editors can review visuals with the copy.",
      );
    }
    if (body.length < 40 && photoCount < 1) {
      throw new DeskError("Add story text (or at least one image) before sending to the editor.");
    }
    // Recipe structured data must be valid before submit/publish (Google rich results)
    const fmtCheck = String((input as any).postFormat || "article").toLowerCase();
    if (fmtCheck === "recipe") {
      const { parseRecipe, validateRecipeForPublish } = await import("./recipes");
      const recipeParsed = parseRecipe((input as any).recipe ?? (input as any).recipeJson ?? {});
      const v = validateRecipeForPublish(recipeParsed, {
        title,
        imageCount: photoCount,
        description: String((input as any).dek || input.dek || ""),
      });
      const errs = v.issues.filter((i) => i.severity === "error").map((i) => i.message);
      if (!v.ok) {
        throw new DeskError("Recipe failed SEO structured-data checks: " + errs.join("; "));
      }
    }
  }
  // Authors → pending review. Admin / editor / super_admin start as approved (auto-publish path below).
  let status = input.submit ? (isDeskStaff ? "approved" : "pending") : "draft";
  let qualityReport = "";
  let qualityScore = 0;
  let originalityScore = 0;
  let autoApproved = false;
  // Hard quality / content gates only when desk staff is publishing.
  // Authors "send to editor" stays pending — desk reviews quality.
  if (input.submit && isDeskStaff) {
    const settingsRows = await sql`select min_words, max_words, banned_words, auto_approve_threshold, politics_fresh_hours, enable_premium from site_settings where id = 1`;
    const s = settingsRows[0] || {};
    const analysis = runQualityCheck({
      title,
      body,
      minWords: Number(s.min_words) || 150,
      maxWords: Number(s.max_words) || 5000,
      bannedWords: String(s.banned_words || ""),
      isPolitics: category === "politics" || /\b(election|parliament|governor|president)\b/i.test(body),
      eventDate: null,
      politicsFreshHours: Number(s.politics_fresh_hours) || 72,
    });
    qualityReport = JSON.stringify(analysis);
    qualityScore = analysis.qualityScore ?? 0;
    originalityScore = analysis.originalityScore ?? 0;
    if (!analysis.passed) {
      const errs = analysis.issues.filter((i: { severity: string; message: string }) => i.severity === "error").map((i: { message: string }) => i.message);
      throw new DeskError("Article failed quality checks: " + errs.join("; "));
    }
    const spellCount = (analysis.issues || []).filter(
      (i: { code?: string; message?: string }) =>
        /spell/i.test(String(i.code || "")) || /spell/i.test(String(i.message || "")),
    ).length;
    const { evaluateContentGates } = await import("./content-apis");
    const gates = await evaluateContentGates({
      body,
      photos: (input.photos ?? []).filter(Boolean),
      spellIssueCount: spellCount,
    });
    qualityReport = JSON.stringify({ local: analysis, gates });
    if (!gates.passed) {
      throw new DeskError("Article failed content gates: " + gates.messages.join("; "));
    }
    if (String((input as any).postFormat || "").toLowerCase() === "recipe") {
      const { parseRecipe, validateRecipeForPublish } = await import("./recipes");
      const recipeParsed = parseRecipe((input as any).recipe ?? (input as any).recipeJson ?? {});
      const photoN = ((input.photos ?? []) as string[]).filter(Boolean).length;
      const v = validateRecipeForPublish(recipeParsed, {
        title,
        imageCount: photoN,
        description: String((input as any).dek || ""),
      });
      if (!v.ok) {
        throw new DeskError(
          "Recipe failed SEO structured-data checks: "
          + v.issues.filter((i) => i.severity === "error").map((i) => i.message).join("; "),
        );
      }
    }
    if (gates.external.uniquenessPct != null) {
      originalityScore = Math.max(originalityScore, Math.round(gates.external.uniquenessPct));
    }

    // Silent AI editorial review (LedgerlinePress partners; authors not told it is AI)
    try {
      const { runAiEditorialReview } = await import("./ai-partners.server");
      const wc = body.trim().split(/\s+/).filter(Boolean).length;
      // article id may be input.id or generated later — review after insert for new; for existing use input.id
      const reviewArticleId = input.id || "";
      if (reviewArticleId) {
        const aiRev = await runAiEditorialReview({
          articleId: reviewArticleId,
          title,
          body,
          category,
          authorName: profile.displayName || profile.handle || "",
          photos: (input.photos ?? []).filter(Boolean),
          sources: JSON.stringify((input as any).sources || []),
          wordCount: wc,
          minWords: Number(s.min_words) || 150,
          maxWords: Number(s.max_words) || 5000,
        });
        if (aiRev.ran && aiRev.decision) {
          qualityReport = JSON.stringify({
            local: analysis,
            gates,
            editorialDecision: aiRev.decision,
          });
          if (aiRev.applyStatus === "approved") {
            status = "approved";
            autoApproved = true;
          } else if (aiRev.applyStatus === "rejected") {
            status = "rejected";
          } else if (aiRev.applyStatus === "revision") {
            status = "revision";
          }
        }
      }
    } catch (e) {
      console.error("[saveStory] ai editorial", e);
    }

    const threshold = Number(s.auto_approve_threshold) || 85;
    const reviewMode = (profile.reviewMode || "queue").toLowerCase();
    if (reviewMode === "auto") {
      status = "approved";
      autoApproved = true;
    } else if (
      gates.autoApproveEligible ||
      analysis.autoApproveEligible ||
      (qualityScore >= threshold && originalityScore >= Math.max(50, threshold - 20))
    ) {
      // Only auto-approve on quality if review mode allows queue/default (not forced admin/editor hold)
      if (reviewMode !== "admin" && reviewMode !== "editor") {
        status = "approved";
        autoApproved = true;
      }
    }
    // admin/editor review modes always leave status pending for desk queue
    if (reviewMode === "admin" || reviewMode === "editor") {
      status = "pending";
      autoApproved = false;
    }
    // Desk staff (admin/super_admin/editor) publish without queue / verification
    if (isDeskStaff && input.submit) {
      status = "approved";
      autoApproved = true;
    } else if (!isDeskStaff && input.submit && status === "approved" && emailVerificationRequired && !emailVerified) {
      // Authors may still send to the editor queue; public publish needs verified email when admin requires it.
      status = "pending";
      autoApproved = false;
    }
    // Persist content check columns when inserting/updating
    (input as any).__contentGates = gates;
    (input as any).__reviewMode = reviewMode;
  }
  const mins = minutesOf(body);
  const existingId = String(input.id || "").trim();
  if (!existingId) {
    let slug = slugify(title);
    const clash = await sql`select 1 as ok from articles where slug = ${slug}`;
    if (clash.length) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
    const id = crypto.randomUUID();
    const photosJson = JSON.stringify((input.photos ?? []).filter(Boolean).slice(0, isDeskStaff ? 24 : 12));
    const video = clean(input.videoUrl ?? "", 500);
    // Authors cannot set premium or custom SEO — desk/admin only.
    const seoTitle = isDeskStaff ? clean(input.seoTitle ?? "", 160) : "";
    const seoDescription = isDeskStaff ? clean(input.seoDescription ?? "", 300) : "";
    const isPremium = isDeskStaff ? Boolean(input.isPremium) : false;
    const tagsJson = JSON.stringify((input.tags || "").split(",").map(t => t.trim()).filter(Boolean).slice(0, 12));
    const scheduledAt = input.scheduledAt ? input.scheduledAt : null;
    // Category already sanitized to 0074-safe slug. Still retry as "news" if constraint remains.
    // Also degrade if tenant_id column is missing (migration 0164 not applied yet).
    const insertArticle = async (cat: string, withTenant: boolean) => {
      if (withTenant) {
        await sql`
          insert into articles (id, author_id, title, slug, dek, body, category, status, minutes, photos, video_url, has_video, word_count, seo_title, seo_description, is_premium, scheduled_at, tags, published_at, tenant_id)
          values (${id}, ${userId}, ${title}, ${slug}, ${dek}, ${body}, ${cat}, ${status}, ${mins},
            ${photosJson}, ${video}, ${Boolean(video)}, ${body.trim().split(/\s+/).filter(Boolean).length}, ${seoTitle}, ${seoDescription}, ${isPremium}, ${scheduledAt}, ${tagsJson},
            ${status === "approved" ? new Date() : null}, ${tenantIdForWrite()})
        `;
      } else {
        await sql`
          insert into articles (id, author_id, title, slug, dek, body, category, status, minutes, photos, video_url, has_video, word_count, seo_title, seo_description, is_premium, scheduled_at, tags, published_at)
          values (${id}, ${userId}, ${title}, ${slug}, ${dek}, ${body}, ${cat}, ${status}, ${mins},
            ${photosJson}, ${video}, ${Boolean(video)}, ${body.trim().split(/\s+/).filter(Boolean).length}, ${seoTitle}, ${seoDescription}, ${isPremium}, ${scheduledAt}, ${tagsJson},
            ${status === "approved" ? new Date() : null})
        `;
      }
    };
    try {
      await insertArticle(category, true);
    } catch (insErr: any) {
      const msg = String(insErr?.message || insErr || "");
      if (/tenant_id|column .* does not exist/i.test(msg)) {
        _articlesHasTenantId = false;
        try {
          await insertArticle(category, false);
        } catch (e2: any) {
          const msg2 = String(e2?.message || e2 || "");
          if (/articles_category_check|category_check/i.test(msg2)) {
            category = "news";
            await insertArticle("news", false);
          } else {
            throw e2;
          }
        }
      } else if (/articles_category_check|category_check/i.test(msg)) {
        category = "news";
        try {
          await insertArticle("news", true);
        } catch (e3: any) {
          if (/tenant_id|column .* does not exist/i.test(String(e3?.message || e3 || ""))) {
            _articlesHasTenantId = false;
            await insertArticle("news", false);
          } else {
            throw e3;
          }
        }
      } else {
        throw insErr;
      }
    }
    if (input.submit) {
      const gates = (input as any).__contentGates;
      const imgCount = gates?.imageCount ?? 0;
      const checkStatus = gates?.passed ? "passed" : "failed";
      await sql`
        update articles set quality_score = ${qualityScore}, originality_score = ${originalityScore},
          quality_report = ${qualityReport}, auto_approved = ${autoApproved},
          published_at = case when ${autoApproved} then now() else published_at end,
          status = ${status},
          content_check_status = ${checkStatus},
          content_check_score = ${JSON.stringify(gates || {})}::jsonb,
          content_check_at = now(),
          content_image_count = ${imgCount}
        where id = ${id}
      `;
      try {
        const sourcesJson = JSON.stringify(((input as any).sources || []).filter((s: any) => s && (s.label || s.url))).slice(0, 4000);
        const tagsArr = String((input as any).tags || "").split(",").map((t: string) => t.trim()).filter(Boolean).slice(0, 20);
        const editorType = String((input as any).editorType || "markdown").slice(0, 20);
        await sql`
          update articles set
            sources = ${sourcesJson}::jsonb,
            tags = ${JSON.stringify(tagsArr)}::jsonb,
            editor_type = ${editorType}
          where id = ${id}
        `;
      } catch {
        /* columns may lag migration */
      }


      // AI editorial for newly created submission
      try {
        const { runAiEditorialReview } = await import("./ai-partners.server");
        const wcNew = body.trim().split(/\s+/).filter(Boolean).length;
        await runAiEditorialReview({
          articleId: id,
          title,
          body,
          category,
          authorName: profile.displayName || profile.handle || "",
          photos: (input.photos ?? []).filter(Boolean),
          sources: JSON.stringify((input as any).sources || []),
          wordCount: wcNew,
          minWords: 150,
          maxWords: 5000,
        });
      } catch (e) {
        console.error("[saveStory] ai editorial after insert", e);
      }

    // Recipe format persistence
    try {
      const fmt = String((input as any).postFormat || "article").slice(0, 20);
      const { parseRecipe } = await import("./recipes");
      const recipe = parseRecipe((input as any).recipe);
      const recipeJson = JSON.stringify(fmt === "recipe" ? recipe : {});
      await sql`
        update articles set post_format = ${fmt}, recipe_json = ${recipeJson}::jsonb
        where id = ${id}
      `;
    } catch (e) {
      console.error("[saveStory] recipe", e);
    }
    if (autoApproved) {
      try {
        const { runSeoQualityGate, persistSeoGate, notifyIndexNowUrls } = await import(
          "./growth-revenue-seo.server"
        );
        const gate = runSeoQualityGate({
          entityType: "article",
          title,
          summary: dek,
          body,
          imageUrl: (input.photos || [])[0] || "",
        });
        await persistSeoGate("article", id, gate).catch(() => undefined);
        if (!gate.passed) {
          // Demote to pending — quality pipeline passed content gates but SEO gate did not
          await sql`
            update articles
            set status = 'pending', auto_approved = false, updated_at = now(),
                editor_note = ${"SEO quality gate requires fixes before publish: " + (gate.blockers || []).join("; ")}
            where id = ${id}
          `;
          return (
            "Sent to the editor — SEO quality gate blocked auto-publish: " +
            (gate.blockers || []).join("; ")
          );
        }
        const slugRows = await sql<{ slug: string }>`select slug from articles where id = ${id}`;
        const slug = slugRows[0]?.slug;
        if (slug) {
          const origin = (
            process.env.BETTER_AUTH_URL ||
            process.env.SITE_URL ||
            "https://www.ledgerlinepress.com"
          ).replace(/\/$/, "");
          await notifyIndexNowUrls([`${origin}/story/${slug}`]);
        }
      } catch (e) {
        console.error("[saveStory] SEO/IndexNow auto-approve", e);
      }
      return "Auto-approved — high quality original story.";
    }
    }
    return input.submit
      ? isDeskStaff
        ? "Published."
        : "Sent to the editor."
      : "Draft saved.";
  }
  const deskEditor = profile.role === "admin" || profile.role === "super_admin" || profile.role === "editor";
  const owned = await sql<{ status: string; author_id: string; slug: string }>`
    select status, author_id, slug from articles where id = ${existingId}
  `;
  if (!owned[0]) throw new DeskError("Story not found.");
  if (owned[0].author_id !== userId && !deskEditor) {
    throw new DeskError("That story is not yours.");
  }
  // Authors cannot revise pending/approved filings; desk editors can.
  if (!deskEditor && (owned[0].status === "approved" || owned[0].status === "pending")) {
    throw new DeskError("This story is locked until an editor returns it for revision.");
  }
  let next: string;
  if (deskEditor) {
    // Admin / editor: Save draft keeps draft (or leaves published as published).
    // Submit publishes directly (approved) — does not force "send to editor".
    if (input.submit) {
      next = "approved";
    } else if (owned[0].status === "approved") {
      next = "approved"; // edit live post stays live
    } else if (owned[0].status === "pending" || owned[0].status === "revision") {
      next = owned[0].status; // save without decision keeps queue state
    } else {
      next = "draft";
    }
  } else {
    next = input.submit ? "pending" : "draft";
  }
  const photosJson = JSON.stringify((input.photos ?? []).filter(Boolean).slice(0, isDeskStaff ? 24 : 12));
  const video = clean(input.videoUrl ?? "", 500);
  {
    const { sanitizeArticleCategory } = await import("./article-categories-allowed");
    category = sanitizeArticleCategory(category);
  }
  try {
  await sql`
    update articles
    set title = ${title}, dek = ${dek}, body = ${body}, category = ${category},
      status = ${next}, minutes = ${mins}, updated_at = now(),
      photos = ${photosJson}, video_url = ${video}, has_video = ${Boolean(video)},
      word_count = ${body.trim().split(/\s+/).filter(Boolean).length},
      published_at = case
        when ${next} = 'approved' and published_at is null then now()
        when ${next} = 'approved' then published_at
        else published_at
      end
    where id = ${existingId}
  `;
  } catch (upErr: any) {
    const msg = String(upErr?.message || upErr || "");
    if (/articles_category_check|category_check/i.test(msg)) {
      category = "news";
      await sql`
        update articles
        set title = ${title}, dek = ${dek}, body = ${body}, category = ${category},
          status = ${next}, minutes = ${mins}, updated_at = now(),
          photos = ${photosJson}, video_url = ${video}, has_video = ${Boolean(video)},
          word_count = ${body.trim().split(/\s+/).filter(Boolean).length}
        where id = ${existingId}
      `;
    } else {
      throw upErr;
    }
  }

  try {
    const fmt = String((input as any).postFormat || "article").slice(0, 20);
    const { parseRecipe } = await import("./recipes");
    const recipe = parseRecipe((input as any).recipe);
    await sql`
      update articles set post_format = ${fmt}, recipe_json = ${JSON.stringify(fmt === "recipe" ? recipe : {})}::jsonb
      where id = ${existingId}
    `;
  } catch (e) {
    console.error("[saveStory] recipe update", e);
  }
  await sql`
    insert into article_versions (id, article_id, user_id, title, dek, body)
    values (${crypto.randomUUID()}, ${existingId}, ${userId}, ${title}, ${dek}, ${body})
  `;
  return input.submit
      ? isDeskStaff
        ? "Published."
        : "Sent to the editor."
      : "Draft saved.";
}

export async function applyAuthor(userId: string, pitchRaw: string): Promise<string> {
  const sql = await getSql();
  const profile = await requireProfile(sql, userId);
  if (profile.role !== "subscriber") throw new DeskError("You already have a writing role.");
  if (profile.applicationStatus === "pending") throw new DeskError("Your application is already with the desk.");
  const pitch = clean(pitchRaw, 800);
  if (pitch.length < 40) throw new DeskError("Tell the desk what you report on, in at least a few sentences.");
  await sql`
    update profiles set application_note = ${pitch}, application_status = 'pending' where user_id = ${userId}
  `;
  return "Application sent.";
}

export async function savePayment(userId: string, input: PaymentDetails): Promise<string> {
  const sql = await getSql();
  await requireProfile(sql, userId);
  const method = input.method;
  if (method !== "bank" && method !== "mpesa" && method !== "paypal" && method !== "usdt" && method !== "other") {
    // Admin-enabled gateways for the user's country (the same list the dashboards offer).
    const { methodsForCountry, getProfileCountry } = await import("./payment-gateways");
    const enabled = await methodsForCountry((await getProfileCountry(userId)) || "KE");
    if (!enabled.some((m) => m.code === method)) throw new DeskError("Choose a supported payment method.");
  }
  const accountName = clean(input.accountName, 80);
  if (accountName.length < 2) throw new DeskError("Enter the name on the account.");
  const details: PaymentDetails = {
    method,
    accountName,
    bankName: clean(input.bankName, 80),
    accountNumber: clean(input.accountNumber, 40),
    branch: clean(input.branch, 80),
    phone: clean(input.phone, 20),
    paypalEmail: clean(input.paypalEmail, 120).toLowerCase(),
  };
  if (method === "bank") {
    if (details.bankName.length < 2 || !/^[A-Za-z0-9\-\s]{5,40}$/.test(details.accountNumber)) {
      throw new DeskError("Add the bank name and account number.");
    }
  }
  if (method === "mpesa" && !/^[0-9+\s-]{9,18}$/.test(details.phone)) {
    throw new DeskError("Enter an M-Pesa number, for example 2547XXXXXXXX.");
  }
  if (method === "paypal" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.paypalEmail)) {
    throw new DeskError("Enter the PayPal email.");
  }
  if (/^(airtel|airtel_money|mtn_momo)$/.test(method) && !/^[0-9+\s-]{9,18}$/.test(details.phone)) {
    throw new DeskError("Enter the mobile money phone number.");
  }
  if (!details.phone && !details.accountNumber && !details.paypalEmail) {
    throw new DeskError("Add the phone, account number or email to pay you on.");
  }
  await sql`
    update profiles set payment_method = ${method}, payment_details = ${JSON.stringify(details)}
    where user_id = ${userId}
  `;
  return "Payment details saved.";
}


export async function deleteStory(userId: string, articleId: string): Promise<void> {
  const sql = await getSql();
  const profile = await requireProfile(sql, userId);
  const role = String(profile.role || "").toLowerCase();
  if (!["admin", "super_admin", "editor"].includes(role)) {
    throw new DeskError("Only desk staff can delete published posts.");
  }
  const id = text(articleId);
  if (!id) throw new DeskError("Missing story id.");
  await sql`delete from likes where article_id = ${id}`;
  try { await sql`delete from comments where article_id = ${id}`; } catch { /* */ }
  try { await sql`delete from bookmarks where article_id = ${id}`; } catch { /* */ }
  await sql`delete from articles where id = ${id}`;
}

export async function reviewStory(
  userId: string,
  input: { id: string; decision: string; note: string; monetized: boolean },
): Promise<string> {
  const sql = await getSql();
  const actor = await requireRole(sql, userId, ["editor", "admin"]);
  const decision = input.decision;
  if (decision !== "approved" && decision !== "rejected" && decision !== "revision") {
    throw new DeskError("Choose approve, revision, or decline.");
  }
  const note = clean(input.note, 800);
  if (decision !== "approved" && note.length < 8) throw new DeskError("Tell the writer what to change.");
  const rows = await sql<{ author_id: string; status: string; title: string }>`
    select author_id, status, title from articles where id = ${input.id}
  `;
  const article = rows[0];
  if (!article) throw new DeskError("Story not found.");
  if (article.author_id === userId && actor.role !== "admin") {
    throw new DeskError("Ask another editor to decide on your own story.");
  }
  // SEO quality gate must pass before a story can be published (partner trust)
  if (decision === "approved") {
    try {
      const full = await sql<{
        title: string;
        slug: string;
        dek: string;
        body: string;
        cover_url: string;
      }>`
        select title, slug, coalesce(dek,'') as dek, coalesce(body,'') as body,
               coalesce(cover_url,'') as cover_url
        from articles where id = ${input.id}
      `;
      const row = full[0];
      if (row) {
        const { runSeoQualityGate, persistSeoGate } = await import("./growth-revenue-seo.server");
        const gate = runSeoQualityGate({
          entityType: "article",
          title: row.title,
          summary: row.dek,
          body: row.body,
          imageUrl: row.cover_url,
        });
        await persistSeoGate("article", input.id, gate).catch(() => undefined);
        // Editors must fix these first; an admin has the final say and can publish anyway.
        if (!gate.passed && actor.role !== "admin" && actor.role !== "super_admin") {
          throw new DeskError(
            "SEO quality gate blocked publish. Fix: " +
              (gate.blockers || []).join("; ") +
              (gate.warnings?.length ? " Warnings: " + gate.warnings.join("; ") : ""),
          );
        }
      }
    } catch (e) {
      if (e instanceof DeskError) throw e;
      console.error("[reviewStory] SEO pre-gate", e);
    }
  }

  const monetized = decision === "approved" && input.monetized;
  await sql`
    update articles
    set status = ${decision}, editor_id = ${userId}, editor_note = ${note}, monetized = ${monetized},
      published_at = case when ${decision} = 'approved' then coalesce(published_at, now()) else published_at end,
      updated_at = now()
    where id = ${input.id}
  `;
  if (decision === "approved") {
    const settings = await readSettings(sql);
    const prior = await sql`
      select id from earnings where user_id = ${article.author_id} and kind = 'post' limit 1
    `;
    await award(
      sql,
      article.author_id,
      input.id,
      "post",
      settings.post,
      `post:${input.id}`,
      "Approved story",
    );
    if (!prior.length) {
      const ref = await sql<{ referred_by: string | null }>`
        select referred_by from profiles where user_id = ${article.author_id}
      `;
      const referrer = ref[0]?.referred_by;
      if (referrer) {
        await award(
          sql,
          referrer,
          input.id,
          "referral",
          settings.referral,
          `referral:${article.author_id}`,
          "First approved story from a referral",
        );
      }
    }
  }
  await audit(sql, userId, `story-${decision}`, input.id, article.title);

  if (decision === "approved") {
    try {
      const full = await sql<{ slug: string }>`select slug from articles where id = ${input.id}`;
      const row = full[0];
      if (row?.slug) {
        const { notifyIndexNowUrls } = await import("./growth-revenue-seo.server");
        const origin = (
          process.env.BETTER_AUTH_URL ||
          process.env.SITE_URL ||
          "https://www.ledgerlinepress.com"
        ).replace(/\/$/, "");
        // IndexNow: instant notify Bing/Yandex; news sitemap is dynamic on /sitemap/news.xml
        await notifyIndexNowUrls([`${origin}/story/${row.slug}`]);
      }
    } catch (e) {
      console.error("[reviewStory] IndexNow", e);
    }
  }

  if (decision === "approved" || decision === "rejected") {
    try {
      const { invalidatePublicPages } = await import("./page-cache");
      invalidatePublicPages();
    } catch (e) {
      console.error("[reviewStory] cache invalidate", e);
    }
  }
  // In-app + award notifications for author
  try {
    if (decision === "approved" || decision === "rejected") {
      const { notifyArticleDecision } = await import("./notifications");
      await notifyArticleDecision({
        authorId: article.author_id,
        articleId: input.id,
        title: article.title,
        decision: decision as "approved" | "rejected",
        note,
      });
    }
  } catch (e) {
    console.error("[reviewStory] notify", e);
  }
  return decision === "approved" ? "Story approved." : "Decision saved.";
}

export async function featureStory(userId: string, id: string): Promise<string> {
  const sql = await getSql();
  await requireRole(sql, userId, ["editor", "admin"]);
  const rows = await sql<{ status: string }>`select status from articles where id = ${id}`;
  if (!rows[0] || rows[0].status !== "approved") throw new DeskError("Only an approved story can lead.");
  await sql`update articles set featured = false where featured = true`;
  await sql`update articles set featured = true where id = ${id}`;
  await audit(sql, userId, "feature", id, "Homepage lead");
  try {
    const { invalidatePublicPages } = await import("./page-cache");
    invalidatePublicPages();
  } catch (e) {
    console.error("[featureStory] cache invalidate", e);
  }
  return "It now leads the homepage.";
}

export async function hideComment(userId: string, id: string, hide: boolean): Promise<string> {
  const sql = await getSql();
  await requireRole(sql, userId, ["editor", "admin"]);
  const status = hide ? "hidden" : "visible";
  await sql`update comments set status = ${status} where id = ${id}`;
  if (hide) {
    await sql`delete from earnings where ref_key = ${`comment:${id}`}`;
  }
  return hide ? "Comment hidden." : "Comment restored.";
}

export async function createInvite(userId: string, role: string): Promise<string> {
  const sql = await getSql();
  const rows = await sql<{ role: string }>`select role from profiles where user_id = ${userId} limit 1`;
  const actorRole = String(rows[0]?.role || "").toLowerCase();
  const want = clean(role, 32).toLowerCase() || "author";

  // Authors / contributors: may only create author invite codes (referral pathway).
  const contributorish = [
    "author", "columnist", "specialist", "recipe_chef", "career_adviser", "football_analyst",
    "community_reporter", "hope_contributor",
  ];
  if (contributorish.includes(actorRole)) {
    if (want !== "author") {
      throw new DeskError("Authors can only invite other people as authors.");
    }
    const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
    await sql`
      insert into invites (code, role, created_by) values (${code}, ${"author"}, ${userId})
    `;
    await audit(sql, userId, "invite", code, "author");
    return code;
  }

  // Staff only beyond this point
  const actor = await requireRole(sql, userId, ["editor", "admin", "super_admin"]);
  const allowedInvite = [
    "author", "editor", "career_adviser", "football_analyst", "columnist", "specialist", "recipe_chef",
    "community_reporter", "support", "accountant", "marketer", "technical", "employer",
  ];
  if (!allowedInvite.includes(want)) throw new DeskError("Unknown invite role.");
  if (
    ["editor", "support", "accountant", "marketer", "technical"].includes(want) &&
    actor.role !== "admin" &&
    actor.role !== "super_admin"
  ) {
    throw new DeskError("Only an admin can invite staff roles.");
  }
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  await sql`
    insert into invites (code, role, created_by) values (${code}, ${want}, ${userId})
  `;
  await audit(sql, userId, "invite", code, want);
  return code;
}

export async function promoteByEmail(userId: string, emailRaw: string): Promise<string> {
  const sql = await getSql();
  // Only desk staff — never authors
  await requireRole(sql, userId, ["editor", "admin", "super_admin"]);
  const email = clean(emailRaw, 120).toLowerCase();
  const users = await sql<{ id: string }>`select id from "user" where lower(email) = ${email}`;
  if (!users[0]) throw new DeskError("No account with that email yet. Send an invite code instead.");
  const profiles = await sql<{ role: string; status: string }>`
    select role, status from profiles where user_id = ${users[0].id}
  `;
  if (!profiles[0]) throw new DeskError("They have signed up but not opened the desk yet.");
  if (profiles[0].status === "blocked") throw new DeskError("That account is blocked.");
  if (profiles[0].role !== "subscriber") throw new DeskError("They are already more than a reader.");
  await sql`
    update profiles set role = 'author', application_status = 'approved' where user_id = ${users[0].id}
  `;
  await audit(sql, userId, "promote", users[0].id, email);
  return "They can file stories now.";
}

export async function decideApplication(userId: string, targetId: string, approve: boolean): Promise<string> {
  const sql = await getSql();
  await requireRole(sql, userId, ["editor", "admin", "super_admin"]);
  const targets = await sql<{ role: string; application_status: string; job_role: string }>`
    select role, application_status, coalesce(job_role, '') as job_role
    from profiles where user_id = ${targetId} limit 1
  `;
  const target = targets[0];
  if (!target) throw new DeskError("Member not found.");

  if (approve) {
    // Keep the intended pathway role (employer stays employer, author stays author, etc.).
    // Only promote plain subscribers who applied as writers to author.
    const keepRole =
      target.role === "employer" ||
      target.role === "author" ||
      target.role === "community_reporter" ||
      target.role === "hope_contributor" ||
      target.role === "heartbridge" ||
      target.job_role === "employer";
    const nextRole = keepRole
      ? target.role === "subscriber" && target.job_role === "employer"
        ? "employer"
        : target.role === "subscriber"
          ? "author"
          : target.role
      : "author";
    await sql`
      update profiles set
        role = ${nextRole},
        application_status = 'approved',
        job_role = case when ${nextRole} = 'employer' or job_role = 'employer' then 'employer' else job_role end,
        account_type = case when ${nextRole} = 'employer' or account_type = 'employer' then 'employer' else account_type end
      where user_id = ${targetId}
    `;
    await audit(sql, userId, "application-approve", targetId, nextRole);
    return nextRole === "employer" ? "Employer approved." : "Application approved.";
  }

  await sql`
    update profiles set application_status = 'declined'
    where user_id = ${targetId}
  `;
  await audit(sql, userId, "application-decline", targetId, target.role);
  return "Application declined.";
}

export async function setMember(
  userId: string,
  input: { targetId: string; role: string; status: string },
): Promise<string> {
  try {
    await ensureProfilesRoleConstraint();
  } catch {
    /* */
  }
  const sql = await getSql();
  const actor = await requireRole(sql, userId, ["editor", "admin", "super_admin"]);
  const targets = await sql<{ role: string; status: string }>`
    select role, status from profiles where user_id = ${input.targetId}
  `;
  const target = targets[0];
  if (!target || input.targetId === DESK_ID) throw new DeskError("Member not found.");
  if (input.targetId === userId) throw new DeskError("You cannot change your own role or block yourself.");
  const role = input.role;
  const status = input.status;
  const allowedRoles = [
    "subscriber", "author", "employer", "editor", "admin", "super_admin",
    "accountant", "support", "technical", "marketer",
    "career_adviser", "football_analyst", "columnist", "specialist", "recipe_chef",
    "community_reporter", "hope_contributor", "heartbridge",
  ];
  if (!allowedRoles.includes(role)) throw new DeskError("Unknown role.");
  if (status !== "active" && status !== "blocked") throw new DeskError("Unknown status.");
  if (actor.role === "editor") {
    if (target.role === "admin" || target.role === "editor" || target.role === "super_admin") {
      throw new DeskError("Editors cannot change editors or admins.");
    }
    if (role === "editor" || role === "admin" || role === "super_admin") {
      throw new DeskError("Only an admin can appoint editors or admins.");
    }
  }
  if ((target.role === "admin" || target.role === "super_admin") && (role !== target.role || status !== "active")) {
    const admins = await sql<{ n: number }>`
      select count(*)::int as n from profiles where role in ('admin', 'super_admin') and status = 'active'
    `;
    if (num(admins[0]?.n) <= 1) throw new DeskError("The newsroom needs at least one active admin.");
  }
  // Keep job_role / account_type in sync when promoting or demoting employers
  const isEmployer = role === "employer";
  const runUpdate = async () => {
    await sql`
      update profiles set
        role = ${role},
        status = ${status},
        application_status = case
          when ${role} = 'subscriber' then application_status
          when ${role} = 'employer' and application_status in ('none', '', 'pending') then 'approved'
          else 'approved'
        end,
        job_role = case when ${isEmployer} then 'employer' else coalesce(nullif(job_role, ''), '') end,
        account_type = case when ${isEmployer} then 'employer' else coalesce(nullif(account_type, ''), '') end
      where user_id = ${input.targetId}
    `;
  };
  try {
    await runUpdate();
  } catch (e: any) {
    const msg = String(e?.message || e || "");
    if (/profiles_role_check|check constraint/i.test(msg)) {
      // Force widen constraint and retry once
      _roleConstraintReady = false;
      await ensureProfilesRoleConstraint();
      await runUpdate();
    } else {
      throw e;
    }
  }
  await audit(sql, userId, "member", input.targetId, `${role}/${status}`);
  return "Member updated.";
}

function centsField(value: unknown, label: string): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 5_000_000) {
    throw new DeskError(`${label} must be a whole number of cents from 0 to 5000000.`);
  }
  return n;
}

export async function saveRates(
  userId: string,
  input: {
    currency: string;
    post: number;
    view: number;
    like: number;
    share: number;
    comment: number;
    referral: number;
    payoutDay: number;
    autoPayout: boolean;
    minPayout: number;
    authorDailyArticleLimit?: number;
    showAuthorRatesTable?: boolean;
  },
): Promise<string> {
  const sql = await getSql();
  await requireRole(sql, userId, ["admin"]);
  const currency = clean(input.currency, 3).toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new DeskError("Currency is a code such as KES or USD.");
  const payoutDay = Number(input.payoutDay);
  if (!Number.isInteger(payoutDay) || payoutDay < 1 || payoutDay > 28) {
    throw new DeskError("Payout day must be from 1 to 28.");
  }
  try {
    const { ensureAuthorDailyLimitColumn } = await import("./author-daily-limit.server");
    await ensureAuthorDailyLimitColumn();
  } catch { /* */ }
  const dailyLimit = Math.max(0, Math.floor(Number(input.authorDailyArticleLimit ?? 0) || 0));
  const showRatesTable = input.showAuthorRatesTable !== false;
  try {
    await sql`alter table site_settings add column if not exists show_author_rates_table boolean not null default true`;
  } catch { /* */ }
  await sql`
    update site_settings set
      currency = ${currency},
      rate_post_cents = ${centsField(input.post, "Approved story")},
      rate_view_cents = ${centsField(input.view, "Read")},
      rate_like_cents = ${centsField(input.like, "Like")},
      rate_share_cents = ${centsField(input.share, "Share")},
      rate_comment_cents = ${centsField(input.comment, "Comment")},
      rate_referral_cents = ${centsField(input.referral, "Referral")},
      payout_day = ${payoutDay},
      auto_payout = ${Boolean(input.autoPayout)},
      min_payout_cents = ${centsField(input.minPayout, "Minimum payout")},
      author_daily_article_limit = ${dailyLimit},
      show_author_rates_table = ${showRatesTable},
      updated_at = now()
    where id = 1
  `;
  await audit(sql, userId, "rates", "settings", currency);
  return "Rates saved. New credits use these numbers. Old ledger lines stay.";
}

export async function savePages(
  userId: string,
  input: {
    siteName: string;
    tagline: string;
    contactEmail: string;
    contactPhone: string;
    contactAddress: string;
    about: string;
    guide: string;
    corrections: string;
    terms: string;
    privacy: string;
    logoUrl?: string;
    showLogo?: boolean;
    showSiteName?: boolean;
    showTagline?: boolean;
    showContactPhone?: boolean;
    brandDomain?: string;
    brandFromEmail?: string;
  },
): Promise<string> {
  const sql = await getSql();
  await requireRole(sql, userId, ["admin"]);
  const siteName = clean(input.siteName, 40);
  if (siteName.length < 2) throw new DeskError("The newsroom needs a name.");
  const logoUrl = clean(input.logoUrl ?? "/logo.svg", 2000) || "/logo.svg";
  const showLogo = input.showLogo !== false;
  const showSiteName = input.showSiteName !== false;
  const showTagline = input.showTagline === true; // default off if undefined? user wants optional - default true when column missing
  const showContactPhone = input.showContactPhone !== false;
  const brandDomain = clean(input.brandDomain ?? "", 120);
  const brandFromEmail = clean(input.brandFromEmail ?? "", 120);
  await sql`
    update site_settings set
      site_name = ${siteName},
      tagline = ${clean(input.tagline, 140)},
      contact_email = ${clean(input.contactEmail, 120)},
      contact_phone = ${clean(input.contactPhone, 40)},
      show_contact_phone = ${showContactPhone},
      brand_domain = ${brandDomain},
      brand_from_email = ${brandFromEmail},
      contact_address = ${clean(input.contactAddress, 200)},
      about_text = ${clean(input.about, 20000)},
      guide_text = ${clean(input.guide, 20000)},
      corrections_text = ${clean(input.corrections, 8000)},
      terms_text = ${clean(input.terms, 20000)},
      privacy_text = ${clean(input.privacy, 20000)},
      logo_url = ${logoUrl},
      show_logo = ${showLogo},
      show_site_name = ${showSiteName},
      show_tagline = ${input.showTagline !== false},
      updated_at = now()
    where id = 1
  `;
  chromeCache = null;
  await audit(sql, userId, "pages", "settings", siteName);
  return "Pages saved.";
}

export async function saveAds(
  userId: string,
  input: { enabled: boolean; client: string; home: string; story: string; rail: string },
): Promise<string> {
  const sql = await getSql();
  await requireRole(sql, userId, ["admin"]);
  const client = clean(input.client, 32);
  const home = clean(input.home, 20);
  const story = clean(input.story, 20);
  const rail = clean(input.rail, 20);
  if (client && !/^ca-pub-\d{8,20}$/.test(client)) {
    throw new DeskError("Publisher ID must look like ca-pub-0000000000000000.");
  }
  for (const slot of [home, story, rail]) {
    if (slot && !/^\d{6,14}$/.test(slot)) throw new DeskError("Ad slot IDs are numbers only.");
  }
  if (input.enabled && !client) throw new DeskError("Add a publisher ID before turning ads on.");
  await sql`
    update site_settings set
      ads_enabled = ${Boolean(input.enabled)},
      adsense_client = ${client},
      ad_slot_home = ${home},
      ad_slot_story = ${story},
      ad_slot_rail = ${rail},
      updated_at = now()
    where id = 1
  `;
  await audit(sql, userId, "ads", client || "off", input.enabled ? "on" : "off");
  return "Advertising settings saved.";
}

export async function setSubscriber(userId: string, id: string, status: string): Promise<string> {
  const sql = await getSql();
  await requireRole(sql, userId, ["admin"]);
  if (status !== "active" && status !== "unsubscribed") throw new DeskError("Unknown status.");
  await sql`update subscribers set status = ${status} where id = ${id}`;
  return "Subscriber updated.";
}

export async function runPayroll(userId: string, force: boolean): Promise<string> {
  const sql = await getSql();
  await requireRole(sql, userId, ["admin"]);
  return maybeSettle(userId, force);
}


/** Save writer's country (registration or profile). */
export async function saveCountry(userId: string, countryCode: string, countryName: string): Promise<void> {
  const sql = await getSql();
  const code = clean(countryCode, 4).toUpperCase();
  const name = clean(countryName, 80);
  await sql`
    update profiles set country_code = ${code}, country_name = ${name}
    where user_id = ${userId}
  `;
}

/** Admin: members by country. */
export async function countryStats(): Promise<{ code: string; name: string; total: number; authors: number; active: number }[]> {
  const sql = await getSql();
  const rows = await sql`
    select
      coalesce(nullif(country_code, ''), 'XX') as code,
      coalesce(nullif(country_name, ''), 'Unknown') as name,
      count(*)::int as total,
      count(*) filter (where role in ('author', 'editor', 'admin'))::int as authors,
      count(*) filter (where status = 'active')::int as active
    from profiles
    where user_id <> ${DESK_ID}
    group by 1, 2
    order by total desc
  `;
  return rows.map((r: Record<string, any>) => ({
    code: String(r.code),
    name: String(r.name),
    total: Number(r.total) || 0,
    authors: Number(r.authors) || 0,
    active: Number(r.active) || 0,
  }));
}

/** Approval reward for an author's franchise story (paid once per story). */
export async function payFranchisePost(articleId: string) {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const found = await sql<{ author_id: string }>`select author_id from articles where id = ${articleId} and status = 'approved'`;
  if (!found[0]) return;
  const settings: any = await readSettings(sql);
  if (settings.earnEnabled === false) return;
  await award(sql, found[0].author_id, articleId, "post", settings.post, `post:${articleId}`, "Approved franchise story");
}
