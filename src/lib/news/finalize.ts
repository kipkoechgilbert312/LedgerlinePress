/**
 * Final platform features: registration geo, polls, rooms, security, traffic, cleanup, legal pages.
 * Copy avoids get-rich-quick claims; frames activity as transparent participation metrics.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { createNotification } from "./reader";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function clean(s: string, max: number) {
  return s.trim().replace(/\s+/g, " ").slice(0, max);
}

async function requireAdmin(sql: any, userId: string) {
  const rows = await sql`select role from profiles where user_id = ${userId}`;
  if (!rows[0] || !["admin", "super_admin"].includes(text(rows[0].role))) throw new Error("Admins only.");
}

// ── Registration scope ─────────────────────────────────────────────

export async function getRegistrationScope() {
  const sql = await getSql();
  try {
    const rows = await sql`
      select registration_scope, registration_countries, block_all_users from site_settings where id = 1
    `;
    const r = rows[0] || {};
    return {
      scope: text(r.registration_scope) || "worldwide",
      countries: text(r.registration_countries)
        .split(/[\s,]+/)
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean),
      blockAllUsers: flag(r.block_all_users),
    };
  } catch {
    return { scope: "worldwide", countries: [] as string[], blockAllUsers: false };
  }
}

export async function saveRegistrationScope(
  adminId: string,
  input: { scope: string; countries: string[]; blockAllUsers?: boolean },
) {
  const sql = await getSql();
  await requireAdmin(sql, adminId);
  const scope = ["worldwide", "kenya_only", "custom"].includes(input.scope) ? input.scope : "worldwide";
  await sql`
    update site_settings set
      registration_scope = ${scope},
      registration_countries = ${input.countries.map((c) => c.toUpperCase().slice(0, 2)).join(",")},
      block_all_users = ${Boolean(input.blockAllUsers)},
      updated_at = now()
    where id = 1
  `;
  return "Registration scope saved.";
}

export async function assertRegistrationAllowed(countryCode: string) {
  const cfg = await getRegistrationScope();
  if (cfg.blockAllUsers) throw new Error("Registration is temporarily closed.");
  const cc = (countryCode || "").toUpperCase().slice(0, 2);
  if (cfg.scope === "worldwide") return true;
  if (cfg.scope === "kenya_only" && cc !== "KE") {
    throw new Error("Registration is currently limited to Kenya. Contact support if you need access.");
  }
  if (cfg.scope === "custom" && cfg.countries.length && !cfg.countries.includes(cc)) {
    throw new Error("Registration is not open for your country at this time.");
  }
  return true;
}

// ── Polls ──────────────────────────────────────────────────────────

export async function createPoll(adminId: string, input: {
  question: string;
  options: { label: string; imageUrl?: string }[];
  articleId?: string;
  socialPostId?: string;
  allowChange?: boolean;
}) {
  const sql = await getSql();
  await requireAdmin(sql, adminId);
  const settings = await sql`select polls_enabled from site_settings where id = 1`;
  if (settings[0] && flag(settings[0].polls_enabled) === false) throw new Error("Polls are disabled.");
  if (!input.options || input.options.length < 2) throw new Error("Need at least two options.");
  const id = crypto.randomUUID();
  await sql`
    insert into polls (id, article_id, social_post_id, question, allow_change, created_by)
    values (
      ${id}, ${input.articleId || null}, ${input.socialPostId || null},
      ${clean(input.question, 300)}, ${input.allowChange !== false}, ${adminId}
    )
  `;
  let i = 0;
  for (const o of input.options.slice(0, 8)) {
    await sql`
      insert into poll_options (id, poll_id, label, image_url, sort_order)
      values (${crypto.randomUUID()}, ${id}, ${clean(o.label, 120)}, ${clean(o.imageUrl || "", 500)}, ${i++})
    `;
  }
  return id;
}

export async function getPoll(pollId: string, userId?: string) {
  const sql = await getSql();
  const polls = await sql`select * from polls where id = ${pollId} and status <> 'hidden'`;
  if (!polls[0]) return null;
  const options = await sql`
    select id, label, image_url, votes, sort_order from poll_options
    where poll_id = ${pollId} order by sort_order
  `;
  let myVote: string | null = null;
  if (userId) {
    const v = await sql`select option_id from poll_votes where poll_id = ${pollId} and user_id = ${userId}`;
    myVote = v[0] ? text(v[0].option_id) : null;
  }
  const total = options.reduce((s: number, o: any) => s + num(o.votes), 0);
  return {
    id: text(polls[0].id),
    question: text(polls[0].question),
    status: text(polls[0].status),
    allowChange: flag(polls[0].allow_change),
    totalVotes: total,
    myVote,
    options: options.map((o: any) => ({
      id: text(o.id),
      label: text(o.label),
      imageUrl: text(o.image_url),
      votes: num(o.votes),
      pct: total ? Math.round((num(o.votes) / total) * 100) : 0,
    })),
  };
}

export async function votePoll(userId: string, pollId: string, optionId: string) {
  const sql = await getSql();
  const poll = await sql`select * from polls where id = ${pollId}`;
  if (!poll[0] || text(poll[0].status) !== "open") throw new Error("Poll is closed.");
  const opt = await sql`select id from poll_options where id = ${optionId} and poll_id = ${pollId}`;
  if (!opt[0]) throw new Error("Invalid option.");
  const existing = await sql`select option_id from poll_votes where poll_id = ${pollId} and user_id = ${userId}`;
  if (existing[0]) {
    if (!flag(poll[0].allow_change)) throw new Error("You already voted.");
    const prev = text(existing[0].option_id);
    if (prev === optionId) return getPoll(pollId, userId);
    await sql`update poll_options set votes = greatest(0, votes - 1) where id = ${prev}`;
    await sql`update poll_options set votes = votes + 1 where id = ${optionId}`;
    await sql`
      update poll_votes set option_id = ${optionId}, updated_at = now()
      where poll_id = ${pollId} and user_id = ${userId}
    `;
  } else {
    await sql`
      insert into poll_votes (poll_id, user_id, option_id) values (${pollId}, ${userId}, ${optionId})
    `;
    await sql`update poll_options set votes = votes + 1 where id = ${optionId}`;
  }
  return getPoll(pollId, userId);
}

// ── Rooms (chat + football) ────────────────────────────────────────

export async function ensureDefaultRooms() {
  const sql = await getSql();
  const kinds = [
    {
      kind: "chat",
      title: "Community chat",
      description:
        "A moderated discussion space for news, public affairs, and community topics. Conversations are logged for safety. Adult content is not allowed.",
      benefits:
        "Join topic threads, follow breaking discussions, and connect with other readers. Access may be free or subscription-based as set by the publisher.",
    },
    {
      kind: "football",
      title: "Football updates",
      description:
        "Match talk, scores discussion, and fan commentary. Users may share predictions and public notices about services where allowed. This is not a betting operator.",
      benefits:
        "Follow football conversation in one place, post updates, and discover community notices. Premium access and period are set by the publisher when enabled.",
    },
  ];
  for (const k of kinds) {
    const exists = await sql`select id from rooms where kind = ${k.kind} limit 1`;
    if (!exists[0]) {
      await sql`
        insert into rooms (id, kind, title, description, benefits, paid, price_cents, period_days, enabled)
        values (
          ${crypto.randomUUID()}, ${k.kind}, ${k.title}, ${k.description}, ${k.benefits},
          false, 0, 30, true
        )
      `;
    }
  }
}

export async function getRoom(kind: "chat" | "football", userId?: string) {
  await ensureDefaultRooms();
  const sql = await getSql();
  const rows = await sql`select * from rooms where kind = ${kind} and enabled = true limit 1`;
  if (!rows[0]) return null;
  const r = rows[0];
  let subscribed = false;
  if (userId) {
    const sub = await sql`
      select 1 from room_subscriptions
      where room_id = ${text(r.id)} and user_id = ${userId} and status = 'active'
        and (expires_at is null or expires_at > now())
      limit 1
    `;
    subscribed = Boolean(sub[0]);
  }
  const topics = await sql`
    select id, title from room_topics where room_id = ${text(r.id)} order by sort_order
  `;
  const canAccess = !flag(r.paid) || subscribed;
  let messages: any[] = [];
  if (canAccess) {
    const msgs = await sql`
      select m.id, m.body, m.image_url, m.created_at, m.topic_id, p.display_name, p.handle
      from room_messages m
      join profiles p on p.user_id = m.user_id
      where m.room_id = ${text(r.id)} and m.status = 'visible'
      order by m.created_at desc limit 80
    `;
    messages = msgs.map((m: any) => ({
      id: text(m.id),
      body: text(m.body),
      imageUrl: text(m.image_url),
      createdAt: String(m.created_at),
      topicId: text(m.topic_id),
      authorName: text(m.display_name),
      authorHandle: text(m.handle),
    })).reverse();
  }
  // Room-level + global site setting for comments
  let commentsEnabled = r.comments_enabled == null ? true : flag(r.comments_enabled);
  try {
    const ss = await sql`select football_room_comments_enabled from site_settings limit 1`;
    if (kind === "football" && ss[0] && ss[0].football_room_comments_enabled != null) {
      if (!flag(ss[0].football_room_comments_enabled)) commentsEnabled = false;
    }
  } catch {
    /* column may not exist until migrate */
  }

  return {
    id: text(r.id),
    kind: text(r.kind),
    title: text(r.title),
    description: text(r.description),
    benefits: text(r.benefits),
    paid: flag(r.paid),
    priceCents: num(r.price_cents),
    periodDays: num(r.period_days),
    subscribed,
    canAccess,
    commentsEnabled,
    commentsNote: text(r.comments_note),
    topics: topics.map((t: any) => ({ id: text(t.id), title: text(t.title) })),
    messages: commentsEnabled ? messages : [],
  };
}

export async function postRoomMessage(userId: string, roomId: string, body: string, imageUrl = "", topicId?: string) {
  const sql = await getSql();
  const room = await sql`select * from rooms where id = ${roomId}`;
  if (!room[0] || !flag(room[0].enabled)) throw new Error("Room unavailable.");
  const commentsOn = room[0].comments_enabled == null ? true : flag(room[0].comments_enabled);
  if (!commentsOn) throw new Error("Comments are disabled for this room.");
  try {
    if (text(room[0].kind) === "football") {
      const ss = await sql`select football_room_comments_enabled from site_settings limit 1`;
      if (ss[0] && ss[0].football_room_comments_enabled != null && !flag(ss[0].football_room_comments_enabled)) {
        throw new Error("Comments are disabled for the football room.");
      }
    }
  } catch (e) {
    if (e instanceof Error && e.message.includes("disabled")) throw e;
  }
  if (flag(room[0].paid)) {
    const sub = await sql`
      select 1 from room_subscriptions
      where room_id = ${roomId} and user_id = ${userId} and status = 'active'
        and (expires_at is null or expires_at > now()) limit 1
    `;
    if (!sub[0]) throw new Error("Subscription required for this room.");
  }
  const b = clean(body, 2000);
  if (!b && !imageUrl) throw new Error("Write a message.");
  // light NSFW text filter
  if (/\b(porn|xxx|nude|sex tape)\b/i.test(b)) throw new Error("That content is not allowed.");
  const id = crypto.randomUUID();
  await sql`
    insert into room_messages (id, room_id, topic_id, user_id, body, image_url)
    values (${id}, ${roomId}, ${topicId || null}, ${userId}, ${b}, ${clean(imageUrl, 500)})
  `;
  return id;
}

export async function subscribeRoom(userId: string, roomId: string) {
  const sql = await getSql();
  const room = await sql`select * from rooms where id = ${roomId}`;
  if (!room[0]) throw new Error("Room not found.");
  const days = Math.max(1, num(room[0].period_days) || 30);
  const id = crypto.randomUUID();
  await sql`
    insert into room_subscriptions (id, room_id, user_id, status, starts_at, expires_at)
    values (
      ${id}, ${roomId}, ${userId}, 'active', now(),
      ${flag(room[0].paid) ? null : null}
    )
    on conflict (room_id, user_id) do update set status = 'active', starts_at = now()
  `;
  // set expiry when paid
  if (flag(room[0].paid)) {
    await sql`
      update room_subscriptions set expires_at = now() + (${days} || ' days')::interval
      where room_id = ${roomId} and user_id = ${userId}
    `;
  } else {
    await sql`update room_subscriptions set expires_at = null where room_id = ${roomId} and user_id = ${userId}`;
  }
  return "Access granted.";
}

export async function clearRoomMessages(adminId: string, roomId: string) {
  const sql = await getSql();
  await requireAdmin(sql, adminId);
  await sql`update room_messages set status = 'deleted' where room_id = ${roomId}`;
  return "Chat cleared.";
}

export async function addRoomTopic(adminId: string, roomId: string, title: string) {
  const sql = await getSql();
  await requireAdmin(sql, adminId);
  await sql`
    insert into room_topics (id, room_id, title, sort_order)
    values (${crypto.randomUUID()}, ${roomId}, ${clean(title, 80)}, 0)
  `;
  return "Topic added.";
}

export async function saveRoomSettings(
  adminId: string,
  kind: "chat" | "football",
  input: {
    title: string;
    description: string;
    benefits: string;
    paid: boolean;
    priceCents: number;
    periodDays: number;
    enabled: boolean;
    commentsEnabled?: boolean;
    commentsNote?: string;
  },
) {
  const sql = await getSql();
  await requireAdmin(sql, adminId);
  await ensureDefaultRooms();
  await sql`
    update rooms set
      title = ${clean(input.title, 120)},
      description = ${clean(input.description, 2000)},
      benefits = ${clean(input.benefits, 2000)},
      paid = ${Boolean(input.paid)},
      price_cents = ${Math.max(0, num(input.priceCents))},
      period_days = ${Math.max(1, num(input.periodDays) || 30)},
      enabled = ${Boolean(input.enabled)},
      comments_enabled = ${input.commentsEnabled !== false},
      comments_note = ${clean(input.commentsNote || "", 300)}
    where kind = ${kind}
  `;
  // Mirror football room comments into global site setting for admin convenience
  if (kind === "football" && input.commentsEnabled !== undefined) {
    try {
      await sql`
        update site_settings set football_room_comments_enabled = ${Boolean(input.commentsEnabled)}
      `;
    } catch {
      /* ignore if column missing */
    }
  }
  return "Room settings saved.";
}

// ── Traffic + device security ──────────────────────────────────────

export async function recordTraffic(input: {
  path: string;
  ip?: string;
  country?: string;
  userId?: string;
}) {
  const sql = await getSql();
  const ipHash = input.ip
    ? Buffer.from(input.ip).toString("base64").slice(0, 24)
    : "";
  try {
    await sql`
      insert into traffic_samples (id, path, ip_hash, country_code, user_id)
      values (
        ${crypto.randomUUID()}, ${clean(input.path || "/", 200)}, ${ipHash},
        ${clean(input.country || "", 2)}, ${input.userId || null}
      )
    `;
  } catch {
    /* */
  }
  // Threshold alert
  try {
    const cfg = await sql`select traffic_alert_enabled, traffic_alert_threshold from site_settings where id = 1`;
    if (cfg[0] && flag(cfg[0].traffic_alert_enabled)) {
      const th = num(cfg[0].traffic_alert_threshold) || 10000;
      const count = await sql`
        select count(*)::int as c from traffic_samples where created_at > now() - interval '24 hours'
      `;
      if (num(count[0]?.c) >= th && num(count[0]?.c) % Math.max(100, Math.floor(th / 10)) === 0) {
        const admins = await sql`select user_id from profiles where role in ('admin','super_admin') limit 5`;
        for (const a of admins) {
          await createNotification(
            text(a.user_id),
            "traffic",
            "Traffic volume notice",
            `About ${num(count[0]?.c)} hits in 24h. Consider reviewing VPS/hosting capacity if the trend continues.`,
            "/desk",
          );
        }
      }
    }
  } catch {
    /* */
  }
}

export async function adminTrafficSummary(adminId: string) {
  const sql = await getSql();
  await requireAdmin(sql, adminId);
  const day = await sql`select count(*)::int as c from traffic_samples where created_at > now() - interval '24 hours'`;
  const byCountry = await sql`
    select coalesce(nullif(country_code,''), '??') as cc, count(*)::int as c
    from traffic_samples where created_at > now() - interval '7 days'
    group by 1 order by c desc limit 20
  `;
  const users = await sql`
    select p.user_id, p.display_name, p.handle, p.country_code, p.created_at,
      (select ip_address from login_devices d where d.user_id = p.user_id order by last_seen_at desc limit 1) as last_ip,
      (select country_code from login_devices d where d.user_id = p.user_id order by last_seen_at desc limit 1) as last_geo
    from profiles p
    where p.user_id <> 'desk'
    order by p.created_at desc limit 50
  `;
  return {
    hits24h: num(day[0]?.c),
    byCountry: byCountry.map((r: any) => ({ country: text(r.cc), hits: num(r.c) })),
    recentUsers: users.map((u: any) => ({
      userId: text(u.user_id),
      name: text(u.display_name),
      handle: text(u.handle),
      country: text(u.country_code),
      lastIp: text(u.last_ip),
      lastGeo: text(u.last_geo),
      createdAt: String(u.created_at),
    })),
  };
}

export async function registerDevice(userId: string, input: {
  userAgent: string;
  ip?: string;
  country?: string;
}) {
  const sql = await getSql();
  const cfg = await sql`select device_verify_enabled from site_settings where id = 1`;
  const verifyOn = cfg[0] == null || flag(cfg[0].device_verify_enabled);
  const hash = Buffer.from(`${input.userAgent}|${input.ip || ""}`).toString("base64").slice(0, 48);
  const existing = await sql`
    select * from login_devices where user_id = ${userId} and device_hash = ${hash}
  `;
  if (existing[0]) {
    await sql`update login_devices set last_seen_at = now(), ip_address = ${clean(input.ip || "", 64)} where id = ${text(existing[0].id)}`;
    return { trusted: flag(existing[0].trusted), needsVerification: false };
  }
  // new device
  const id = crypto.randomUUID();
  await sql`
    insert into login_devices (id, user_id, device_hash, user_agent, ip_address, country_code, trusted)
    values (
      ${id}, ${userId}, ${hash}, ${clean(input.userAgent, 300)}, ${clean(input.ip || "", 64)},
      ${clean(input.country || "", 2)}, false
    )
  `;
  if (!verifyOn) return { trusted: false, needsVerification: false };
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await sql`
    insert into device_verifications (id, user_id, device_hash, code, expires_at)
    values (${crypto.randomUUID()}, ${userId}, ${hash}, ${code}, now() + interval '30 minutes')
  `;
  await createNotification(
    userId,
    "security",
    "New device or location sign-in",
    `We noticed a sign-in from a new device or location. Your verification code is ${code}. If this was not you, change your password immediately.`,
    "/earn",
  );
  return { trusted: false, needsVerification: true, codeHint: "sent_in_notification" };
}

export async function verifyDevice(userId: string, code: string) {
  const sql = await getSql();
  const rows = await sql`
    select * from device_verifications
    where user_id = ${userId} and code = ${clean(code, 12)} and used_at is null and expires_at > now()
    order by created_at desc limit 1
  `;
  if (!rows[0]) throw new Error("Invalid or expired code.");
  await sql`update device_verifications set used_at = now() where id = ${text(rows[0].id)}`;
  await sql`
    update login_devices set trusted = true, last_seen_at = now()
    where user_id = ${userId} and device_hash = ${text(rows[0].device_hash)}
  `;
  return "Device verified.";
}

// ── Maintenance cleanup ────────────────────────────────────────────

export async function runCleanup(adminId?: string) {
  const sql = await getSql();
  if (adminId) await requireAdmin(sql, adminId);
  // Safe deletes only
  await sql`delete from traffic_samples where created_at < now() - interval '30 days'`;
  await sql`delete from device_verifications where expires_at < now() - interval '7 days'`;
  await sql`delete from room_messages where status = 'deleted' and created_at < now() - interval '14 days'`;
  return "Temporary data cleaned (traffic samples >30d, expired codes, deleted chats). Core content untouched.";
}

// ── Legal / info pages ─────────────────────────────────────────────

const LEGAL: Record<string, { title: string; summary: string; body: string }> = {
  about: {
    title: "About Ledgerline",
    summary: "An independent digital newsroom publishing public-interest journalism and community conversation.",
    body: `## Who we are

Ledgerline is a digital news publication. We publish reporting, analysis, and community discussion on public affairs, sports, business, culture, and everyday life. Our aim is accurate, readable coverage—not sensationalism.

We operate like other independent news platforms: editors review stories, readers follow topics they care about, and registered members can participate in features the publisher enables (comments, community posts, moderated rooms, and contributor programmes).

## What you will find here

- **News and features** written by staff and independent contributors, with clear bylines where applicable.
- **Community spaces** (when enabled) for discussion, polls, and topic rooms—moderated against abuse and illegal content.
- **Transparent participation tools** for registered members. Any activity-based credit or payment is calculated from published rates set by the publisher (for example, verified engagement on eligible items). Rates can change; nothing here guarantees income.

## How participation works (when enabled)

Some features may credit registered members for specific, measurable actions—such as verified reading of eligible articles, approved community posts, or other activities listed in your account dashboard.

**Important:** Credits depend on rules the publisher sets (eligibility, frequency limits, quality checks, and minimum thresholds). They are not a salary, not an investment product, and not a promise of profit. Always treat any balance as provisional until a payout is approved under the site’s payment policy.

## Editorial standards

We aim to correct significant errors promptly, label opinion clearly, and refuse illegal or deceptive content. Advertising, when present, is labelled. Premium or paid rooms are described before you subscribe.

## Contact

Use the Contact page for press, corrections, or account questions. For legal notices, see Terms and Privacy.`,
  },
  privacy: {
    title: "Privacy Policy",
    summary: "How Ledgerline collects, uses, and protects personal data.",
    body: `## Overview

This policy explains what data Ledgerline processes when you visit or register. By using the site you acknowledge this policy. We update it when practices change; the date of the latest revision will appear on this page when published in production.

## Data we may collect

- **Account data**: name, email, password hash, optional profile details, country preference, and payment destination details you submit for withdrawals.
- **Usage data**: pages viewed, device type, approximate location (country/region from IP or network signals), IP address (stored hashed or truncated where feasible), and security events such as new-device sign-ins.
- **Content you post**: comments, community posts, messages in rooms, poll votes, and support tickets.
- **Technical logs**: error logs and traffic samples used to keep the service reliable and safe.

## Why we process data

- Provide news, accounts, and features you request.
- Secure accounts (including unusual location or device checks).
- Moderate abuse, fraud, and illegal content.
- Process payouts or subscriptions you request, including tax records where required by law.
- Measure aggregate traffic so we can plan capacity (for example, hosting limits).

## Legal bases (where GDPR/similar rules apply)

Performance of a contract (your account), legitimate interests (security, analytics, moderation), and consent where required (certain cookies or marketing).

## Sharing

We do not sell personal data. We may share data with processors who host the site, send email, or process payments—only as needed to operate the service—and when required by law.

## Retention

Account data is kept while your account is active. Logs and traffic samples are rotated (for example, temporary samples may be deleted after about 30 days). Deleted chat messages may be purged on a schedule. You may request account deletion; approval may require admin review to prevent abuse.

## Security

We use industry-standard practices including password hashing, access controls for staff tools, and parameterised database queries. No online service is perfectly secure; use a unique password and enable any verification steps we offer.

## Your choices

Update profile and payment details in your account. Request correction or deletion via Contact or the account deletion request flow. Disable marketing emails where offered.

## Children

The service is not directed at children under 16 (or higher age required in your country).

## Contact

Privacy questions: use the Contact page with subject “Privacy”.`,
  },
  terms: {
    title: "Terms of Use",
    summary: "Rules for using Ledgerline, including content, payments, and liability limits.",
    body: `## Agreement

By accessing Ledgerline you agree to these Terms and our Privacy Policy. If you do not agree, do not use the site.

## The service

Ledgerline publishes news and related features. We may change, suspend, or discontinue features. Community rooms, polls, and contributor tools are optional and may be free or paid as stated on each page.

## Accounts

You must provide accurate registration information. You are responsible for activity under your account. We may require email verification, device verification when a new location or device is detected, or identity checks before payouts. We may suspend or terminate accounts that violate these Terms or the law.

## Acceptable use

You may not:

- Post illegal content, including child sexual abuse material, non-consensual intimate imagery, or content that facilitates crime.
- Post pornography or graphic sexual content in community spaces.
- Harass, dox, or threaten others; run scams or phishing; spam; or manipulate engagement metrics.
- Attempt to hack, scrape abusively, inject malicious code, or probe for vulnerabilities.
- Impersonate others or misrepresent affiliation with Ledgerline.

We may remove content, ban accounts, and cooperate with law enforcement.

## User content licence

You keep ownership of content you post. You grant Ledgerline a non-exclusive licence to host, display, and moderate it in connection with the service.

## Contributor credits and payouts

Where the publisher enables activity-based credits:

- Credits are calculated from published rules (eligible actions, caps, quality filters).
- Balances may be adjusted for errors, fraud, or policy breaches.
- Payouts require a valid payment method, minimum thresholds, and may deduct tax if configured.
- **Ledgerline does not guarantee earnings.** Nothing on this site is financial advice or an investment offer.

## Third-party dealings

Users may discuss services or predictions (for example in sports rooms). **Ledgerline is not a party to private transactions between users** and is **not liable for scams, failed deals, or losses** arising from user-to-user contact. Report abuse to moderators.

## Advertising

Ads may appear where the publisher enables them. Ad partners have their own policies. We do not promise approval by any advertising network.

## Disclaimers

Content is provided “as is”. We strive for accuracy but do not warrant completeness. Opinion pieces reflect authors’ views.

## Limitation of liability

To the fullest extent permitted by law, Ledgerline and its operators are not liable for indirect, incidental, or consequential damages, or for lost profits, data, or goodwill arising from use of the site or reliance on user-generated content.

## Indemnity

You agree to indemnify Ledgerline against claims arising from your content or misuse of the service.

## Governing law

Unless mandatory local law says otherwise, disputes are handled under the laws of the publisher’s primary place of business, without preventing consumer protections that cannot be waived.

## Changes

We may update these Terms. Continued use after posting changes constitutes acceptance.

## Contact

Legal notices: Contact page, subject “Legal”.`,
  },
  ethics: {
    title: "Ethics & community guidelines",
    summary: "How we moderate content and treat sources, readers, and advertisers.",
    body: `## Editorial ethics

- Distinguish news from opinion.
- Seek correction of significant errors.
- Avoid plagiarism; attribute clearly.
- Do not invent sources or fabricate events.

## Community guidelines

Be civil. No hate speech targeting protected characteristics. No scams. No pornography. No coordinated inauthentic behaviour. Moderators may hide or remove posts and restrict accounts.

## Advertising ethics

Ads are labelled. Editorial content is not for sale as covert advertising. Sponsored rooms or posts will be disclosed when used.`,
  },
  copyright: {
    title: "Copyright",
    summary: "Ownership of Ledgerline content and how to request takedowns.",
    body: `## Ownership

Unless otherwise noted, site design and staff-produced articles are owned by the publisher or licensed to it. User posts remain the user’s property, licensed to us as described in the Terms.

## Fair use / quotation

Short quotations with attribution may be allowed under applicable law. Wholesale copying is not.

## Notice of infringement

Send a detailed notice via Contact including the URL, description of the work, and your contact details. We may remove or disable access to disputed material while reviewing.`,
  },
};

export async function seedLegalPages() {
  const sql = await getSql();
  for (const [slug, page] of Object.entries(LEGAL)) {
    await sql`
      insert into site_pages (slug, title, summary, body_md, updated_at)
      values (${slug}, ${page.title}, ${page.summary}, ${page.body}, now())
      on conflict (slug) do update set
        title = excluded.title,
        summary = excluded.summary,
        body_md = excluded.body_md,
        updated_at = now()
    `;
  }
  return "Legal pages seeded.";
}

export async function getSitePage(slug: string) {
  const sql = await getSql();
  try {
    await seedLegalPages();
  } catch {
    /* */
  }
  const rows = await sql`select * from site_pages where slug = ${slug}`;
  if (rows[0]) {
    return {
      title: text(rows[0].title),
      summary: text(rows[0].summary),
      body: text(rows[0].body_md),
      slug,
    };
  }
  const fallback = LEGAL[slug];
  if (!fallback) return null;
  return { title: fallback.title, summary: fallback.summary, body: fallback.body, slug };
}

// ── Server fns ─────────────────────────────────────────────────────

export const registrationScopeFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await getRegistrationScope();
  } catch (e) {
    console.error("[registrationScopeFn]", e);
    return { scope: "worldwide", countries: [] as string[], blockAllUsers: false };
  }
});

export const saveRegistrationScopeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return saveRegistrationScope(context.userId, data);
  });

export const createPollFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return createPoll(context.userId, data);
  });

export const getPollFn = createServerFn({ method: "GET" })
  .inputValidator((d: { pollId: string; userId?: string }) => d)
  .handler(async ({ data }) => getPoll(data.pollId, data.userId));

export const votePollFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { pollId: string; optionId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return votePoll(context.userId, data.pollId, data.optionId);
  });

export const getRoomFn = createServerFn({ method: "GET" })
  .inputValidator((d: { kind: "chat" | "football" }) => d)
  .handler(async ({ data }) => getRoom(data.kind));

export const postRoomMessageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { roomId: string; body: string; imageUrl?: string; topicId?: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return postRoomMessage(context.userId, data.roomId, data.body, data.imageUrl, data.topicId);
  });

export const subscribeRoomFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { roomId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return subscribeRoom(context.userId, data.roomId);
  });

export const clearRoomMessagesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { roomId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return clearRoomMessages(context.userId, data.roomId);
  });

export const addRoomTopicFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { roomId: string; title: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return addRoomTopic(context.userId, data.roomId, data.title);
  });

export const saveRoomSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return saveRoomSettings(context.userId, data.kind, data);
  });

export const adminTrafficFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return adminTrafficSummary(context.userId);
  });

export const runCleanupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return runCleanup(context.userId);
  });

export const verifyDeviceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { code: string }) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return verifyDevice(context.userId, data.code);
  });

export const seedLegalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    const sql = await getSql();
    await requireAdmin(sql, context.userId);
    return seedLegalPages();
  });

export const getSitePageFn = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => d)
  .handler(async ({ data }) => getSitePage(data.slug));
