import { createServerOnlyFn } from "@tanstack/react-start";
/**
 * Paid-view protection: dwell time, unique visitor, IP caps, VPN/AdBlock/JS checks.
 */
import { getSql } from "@/lib/db";
import { cpmForCountry } from "./settings-extra";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }
function flag(v: unknown) { return v === true || v === "t" || v === "true" || v === 1; }

export type PaidViewInput = {
  readerId: string;
  articleId: string;
  visitorKey: string;
  ip: string;
  country?: string;
  dwellSeconds: number;
  jsEnabled: boolean;
  cookiesEnabled: boolean;
  adblockDetected: boolean;
  isProxy?: boolean;
  recaptchaToken?: string;
};

async function registerPaidViewImpl(input: PaidViewInput): Promise<{ ok: boolean; message: string; amountCents?: number }> {
  const sql = await getSql();
  const settings = await sql`
    select paid_view_min_seconds, paid_view_max_per_ip, paid_view_require_js,
      paid_view_block_vpn, paid_view_block_adblock, recaptcha_secret_key, recaptcha_min_score,
      recaptcha_on_view, cpm_enabled
    from site_settings where id = 1
  `;
  const s = settings[0] || {};
  const minSec = num(s.paid_view_min_seconds) || 15;
  const maxPerIp = num(s.paid_view_max_per_ip) || 3;

  const art = await sql`select id, author_id, status from articles where id = ${input.articleId}`;
  if (!art[0] || text(art[0].status) !== "approved") {
    return { ok: false, message: "Article not payable." };
  }
  const authorId = text(art[0].author_id);
  if (await (await import("./self-earn.server")).isAuthorReading(input.readerId, authorId)) {
    return { ok: false, message: "Reads of your own story are not paid." };
  }

  // Author earnings disabled?
  const author = await sql`select earnings_disabled, status from profiles where user_id = ${authorId}`;
  if (author[0] && (flag(author[0].earnings_disabled) || text(author[0].status) === "blocked")) {
    await logView(sql, input, authorId, 0, "author_earnings_disabled");
    return { ok: false, message: "Earnings disabled for this author." };
  }

  if (input.dwellSeconds < minSec) {
    await logView(sql, input, authorId, 0, "dwell_too_short");
    return { ok: false, message: `Read at least ${minSec}s for a paid view.` };
  }
  if (flag(s.paid_view_require_js) && !input.jsEnabled) {
    await logView(sql, input, authorId, 0, "no_js");
    return { ok: false, message: "JavaScript required." };
  }
  if (!input.cookiesEnabled) {
    await logView(sql, input, authorId, 0, "no_cookies");
    return { ok: false, message: "Cookies required." };
  }
  if (flag(s.paid_view_block_adblock) && input.adblockDetected) {
    await logView(sql, input, authorId, 0, "adblock");
    return { ok: false, message: "Disable ad blocker for this view to count." };
  }
  if (flag(s.paid_view_block_vpn) && input.isProxy) {
    await logView(sql, input, authorId, 0, "vpn_proxy");
    return { ok: false, message: "Proxy/VPN views are excluded." };
  }

  // Unique visitor per article per 24h
  const uniq = await sql`
    select 1 as ok from paid_view_log
    where article_id = ${input.articleId} and visitor_key = ${input.visitorKey}
      and blocked_reason = '' and created_at > now() - interval '24 hours'
    limit 1
  `;
  if (uniq[0]) {
    await logView(sql, input, authorId, 0, "duplicate_visitor");
    return { ok: false, message: "Already counted for this visitor today." };
  }

  // Max paid views per IP per 24h
  const ipCount = await sql`
    select count(*)::int as n from paid_view_log
    where ip = ${input.ip} and blocked_reason = '' and created_at > now() - interval '24 hours'
  `;
  if (num(ipCount[0]?.n) >= maxPerIp) {
    await logView(sql, input, authorId, 0, "ip_cap");
    return { ok: false, message: "IP daily paid-view limit reached." };
  }

  // Optional reCAPTCHA v3
  if (flag(s.recaptcha_on_view) && text(s.recaptcha_secret_key)) {
    const score = await verifyRecaptcha(text(s.recaptcha_secret_key), input.recaptchaToken || "");
    const minScore = Number(s.recaptcha_min_score) || 0.5;
    if (score < minScore) {
      await logView(sql, input, authorId, 0, "recaptcha_low");
      return { ok: false, message: "Failed bot check." };
    }
  }

  // Amount from country CPM (per 1000 views → 1 view = cpm/1000)
  const cpm = await cpmForCountry(input.country || "");
  const amountCents = cpm > 0 ? Math.max(0, Math.floor(cpm / 1000)) : 0;
  // If CPM disabled, fall back to existing view rate later via store credit
  const finalAmount = amountCents;

  await logView(sql, input, authorId, finalAmount, "");
  if (finalAmount > 0) {
    const ref = `pv-${input.articleId}-${input.visitorKey}-${new Date().toISOString().slice(0, 10)}`;
    await sql`
      insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
      values (
        ${crypto.randomUUID()}, ${authorId}, ${input.articleId}, 'view', ${finalAmount}, ${ref},
        ${'Paid view'}, 'pending', now() + interval '24 hours'
      )
      on conflict (ref_key) do nothing
    `;
  }
  return { ok: true, message: "Paid view recorded.", amountCents: finalAmount };
}

async function logView(sql: any, input: PaidViewInput, authorId: string, amount: number, blocked: string) {
  await sql`
    insert into paid_view_log (id, article_id, author_id, visitor_key, ip, country, dwell_seconds, amount_cents, blocked_reason)
    values (
      ${crypto.randomUUID()}, ${input.articleId}, ${authorId}, ${input.visitorKey.slice(0, 64)},
      ${input.ip.slice(0, 60)}, ${(input.country || "").slice(0, 8)}, ${input.dwellSeconds},
      ${amount}, ${blocked.slice(0, 40)}
    )
  `;
}

async function verifyRecaptcha(secret: string, token: string): Promise<number> {
  if (!token) return 0;
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `secret=${encodeURIComponent(secret)}&response=${encodeURIComponent(token)}`,
    });
    const data = (await res.json()) as { success?: boolean; score?: number };
    if (!data.success) return 0;
    return typeof data.score === "number" ? data.score : 0.9;
  } catch {
    return 0;
  }
}

/** Simple proxy heuristic from headers / IP patterns (not a paid VPN API) */
/** Prefer Cloudflare edge IP when present, else first X-Forwarded-For hop. */
export function clientIpFromHeaders(headers: Record<string, string | undefined>): string {
  const cf = (headers["cf-connecting-ip"] || "").trim();
  if (cf) return cf.slice(0, 60);
  const xff = headers["x-forwarded-for"] || "";
  return (xff.split(",")[0] || "").trim().slice(0, 60) || "local";
}

export function looksLikeProxy(headers: Record<string, string | undefined>): boolean {
  const via = (headers["via"] || headers["forwarded"] || "").toLowerCase();
  if (via.includes("proxy") || via.includes("tor")) return true;
  const xff = headers["x-forwarded-for"] || "";
  // Behind Cloudflare a long XFF chain is normal; only flag extreme length
  if (xff.split(",").length > 6) return true;
  return false;
}

export const registerPaidView = createServerOnlyFn(registerPaidViewImpl);
