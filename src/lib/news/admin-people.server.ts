/**
 * Admin People suite (server side).
 *
 * Every people list is filtered and paged on the server with a cursor, so the directory stays
 * fast at very large member counts. Every function checks the caller's role itself, and reads the
 * caller id from `context.userId` (the value `createLocalFn` provides).
 */
import { createLocalFn } from "@/lib/local-fn.server";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { DEFAULT_CATEGORIES } from "@/lib/news/categories";
import { CONTRIBUTOR_ROLE_IDS } from "@/lib/news/staff";
import { canUseInAppMessaging } from "@/lib/news/messaging-access";
import { buildSenderLabel } from "@/lib/news/user-admin.server";
import { getTopicEditorSettings } from "@/lib/news/author-topics";

// ─── Database helpers ────────────────────────────────────────────────────────

async function q<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  const db = await getDb();
  const r: any = await db.query(text, params);
  return (r?.rows ?? r ?? []) as T[];
}

async function q1<T = any>(text: string, params: unknown[] = []): Promise<T | null> {
  return (await q<T>(text, params))[0] ?? null;
}

// ─── Roles ───────────────────────────────────────────────────────────────────

/** Every role that can open the desk's People area. */
const STAFF = ["super_admin", "admin", "editor", "support", "technical", "accountant", "marketer"];
/** Roles that may message members and broadcast. */
const SENDERS = ["super_admin", "admin", "editor"];
/** Roles that may manage the topic catalogue and contributor settings. */
const MANAGERS = ["super_admin", "admin", "editor"];
/** Every role value the profiles table accepts (kept in step with its check constraint). */
const ALL_ROLES = [
  "subscriber", "author", "editor", "admin", "super_admin", "accountant", "support", "technical",
  "marketer", "career_adviser", "football_analyst", "columnist", "specialist", "recipe_chef",
  "employer", "community_reporter", "hope_contributor", "heartbridge", "soko_seller", "open_feed",
  "savings", "seeker", "business",
];
const CONTRIB = [...(CONTRIBUTOR_ROLE_IDS as readonly string[])];

const MAX_PAGE = 100;
const MAX_SEND = 5000;
const CONFIRM_AT = 25;

function uidOf(ctx: any): string {
  return String(ctx?.userId || "");
}

async function roleOf(userId: string): Promise<string> {
  const row = await q1<{ role: string }>(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return String(row?.role || "");
}

async function requireStaff(userId: string, allowed: string[] = STAFF): Promise<string> {
  if (!userId) throw new Error("Sign in required.");
  const role = await roleOf(userId);
  if (!allowed.includes(role)) throw new Error("Staff access required.");
  return role;
}

const quoted = (list: string[]) => list.map((r) => `'${r}'`).join(",");

// ─── People directory ────────────────────────────────────────────────────────

export type PeopleFilter = {
  segment?: string;
  role?: string;
  approval?: string;
  q?: string;
  joinedFrom?: string;
  joinedTo?: string;
};

const SEGMENTS = ["all", "new", "authors", "employers", "readers", "contributors", "staff", "pending", "banned", "referred"];
const APPROVALS = ["pending", "approved", "declined", "none"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Builds the WHERE clauses for a people filter. All user input goes through numbered parameters. */
function buildWhere(f: PeopleFilter, params: unknown[]): string[] {
  const ph = (v: unknown) => {
    params.push(v);
    return "$" + params.length;
  };
  const c: string[] = [];
  const seg = SEGMENTS.includes(String(f.segment || "")) ? String(f.segment) : "all";
  switch (seg) {
    case "new":
      c.push("p.created_at > now() - interval '7 days'");
      break;
    case "authors":
      c.push("p.role = 'author'");
      break;
    case "employers":
      c.push("(p.role = 'employer' or p.account_type = 'employer')");
      break;
    case "readers":
      c.push("(p.role = 'subscriber' or p.account_type = 'reader')");
      break;
    case "contributors":
      c.push(`p.role in (${quoted(CONTRIB)})`);
      break;
    case "staff":
      c.push(`p.role in (${quoted(STAFF)})`);
      break;
    case "pending":
      c.push("p.application_status = 'pending'");
      break;
    case "banned":
      c.push("coalesce(p.banned, false) = true");
      break;
    case "referred":
      c.push("coalesce(p.referred_by, '') <> ''");
      break;
    default:
      break;
  }
  if (f.role && ALL_ROLES.includes(f.role)) c.push(`p.role = ${ph(f.role)}`);
  if (f.approval && APPROVALS.includes(f.approval) && f.approval !== "none") {
    c.push(`p.application_status = ${ph(f.approval)}`);
  } else if (f.approval === "none") {
    c.push("p.application_status = 'none'");
  }
  const term = String(f.q || "").trim().slice(0, 120).toLowerCase();
  if (term) {
    // Prefix matching keeps the indexes in use; a full substring scan would not scale.
    const pref = `${term}%`;
    const digits = term.replace(/\D/g, "");
    const parts = [
      `lower(coalesce(u.email, '')) like ${ph(pref)}`,
      `lower(p.handle) like ${ph(pref)}`,
      `lower(p.display_name) like ${ph(pref)}`,
      `p.user_id = ${ph(term)}`,
    ];
    if (digits.length >= 3) {
      parts.push(`regexp_replace(coalesce(p.phone, ''), '\\D', '', 'g') like ${ph(digits + "%")}`);
    }
    c.push(`(${parts.join(" or ")})`);
  }
  if (f.joinedFrom && DATE_RE.test(f.joinedFrom)) c.push(`p.created_at >= ${ph(f.joinedFrom)}::date`);
  if (f.joinedTo && DATE_RE.test(f.joinedTo)) c.push(`p.created_at < (${ph(f.joinedTo)}::date + interval '1 day')`);
  return c;
}

const PERSON_COLS = `p.user_id, p.handle, p.display_name, p.role, p.account_type, p.status,
  p.application_status, coalesce(p.banned, false) as banned, p.phone, p.country_name, p.company_name,
  p.job_role, p.referred_by, coalesce(p.referral_signups, 0) as referral_signups,
  coalesce(p.referral_conversions, 0) as referral_conversions, coalesce(p.admin_verified, false) as admin_verified,
  coalesce(p.ledgerline_verified, false) as ledgerline_verified, p.created_at, coalesce(u.email, '') as email,
  coalesce(p.specialty_label, '') as specialty_label, coalesce(p.category_allowlist, '[]'::jsonb) as category_allowlist,
  coalesce(p.allowed_editors, '[]'::jsonb) as allowed_editors, coalesce(p.review_mode, 'queue') as review_mode,
  coalesce(p.can_appear_front, true) as can_appear_front, coalesce(p.earnings_disabled, false) as earnings_disabled,
  coalesce(p.staff_title, '') as staff_title, coalesce(p.staff_duties, '') as staff_duties,
  coalesce(p.staff_department, '') as staff_department`;

const parseList = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.map(String);
  try {
    const j = JSON.parse(String(v || "[]"));
    return Array.isArray(j) ? j.map(String) : [];
  } catch {
    return [];
  }
};

const FROM_PEOPLE = `from profiles p left join "user" u on u.id = p.user_id`;

function mapPerson(r: any) {
  return {
    userId: String(r.user_id),
    handle: String(r.handle || ""),
    displayName: String(r.display_name || ""),
    email: String(r.email || ""),
    phone: String(r.phone || ""),
    role: String(r.role || ""),
    accountType: String(r.account_type || ""),
    status: String(r.status || ""),
    approval: String(r.application_status || "none"),
    banned: Boolean(r.banned),
    country: String(r.country_name || ""),
    company: String(r.company_name || ""),
    jobRole: String(r.job_role || ""),
    referredBy: String(r.referred_by || ""),
    referralSignups: Number(r.referral_signups || 0),
    referralConversions: Number(r.referral_conversions || 0),
    adminVerified: Boolean(r.admin_verified),
    ledgerlineVerified: Boolean(r.ledgerline_verified),
    joinedAt: r.created_at ? new Date(r.created_at).toISOString() : "",
    specialtyLabel: String(r.specialty_label || ""),
    categoryAllowlist: parseList(r.category_allowlist),
    allowedEditors: parseList(r.allowed_editors),
    reviewMode: String(r.review_mode || "queue"),
    canAppearFront: Boolean(r.can_appear_front),
    earningsDisabled: Boolean(r.earnings_disabled),
    staffTitle: String(r.staff_title || ""),
    staffDuties: String(r.staff_duties || ""),
    staffDepartment: String(r.staff_department || ""),
  };
}

function cursorOf(row: any): string {
  return `${new Date(row.created_at).toISOString()}|${String(row.user_id)}`;
}

function parseCursor(raw: string): [string, string] | null {
  const [iso, id] = String(raw || "").split("|");
  if (!iso || !id || id.length > 128 || Number.isNaN(Date.parse(iso))) return null;
  return [iso, id];
}

function clampLimit(n: unknown, fallback = 50): number {
  const v = Math.floor(Number(n) || fallback);
  return Math.min(MAX_PAGE, Math.max(10, v));
}

/** Pages through members with filters. The cursor is the (created_at, user_id) of the last row. */
export const peopleListFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { filter?: PeopleFilter; cursor?: string; limit?: number; sort?: string } = {}) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(uidOf(context));
    const params: unknown[] = [];
    const clauses = buildWhere(data?.filter || {}, params);
    const desc = data?.sort !== "oldest";
    const cur = data?.cursor ? parseCursor(data.cursor) : null;
    if (cur) {
      params.push(cur[0]);
      const a = "$" + params.length;
      params.push(cur[1]);
      const b = "$" + params.length;
      clauses.push(`(p.created_at, p.user_id) ${desc ? "<" : ">"} (${a}::timestamptz, ${b})`);
    }
    const limit = clampLimit(data?.limit);
    params.push(limit + 1);
    const dir = desc ? "desc" : "asc";
    const rows = await q(
      `select ${PERSON_COLS} ${FROM_PEOPLE}
       ${clauses.length ? "where " + clauses.join(" and ") : ""}
       order by p.created_at ${dir}, p.user_id ${dir}
       limit $${params.length}`,
      params,
    );
    const page = rows.slice(0, limit);
    return {
      people: page.map(mapPerson),
      nextCursor: rows.length > limit && page.length ? cursorOf(page[page.length - 1]) : null,
    };
  });

/** Short typeahead results for choosing recipients (email, phone, handle or name). */
export const peopleSearchFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { q: string; role?: string; limit?: number }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(uidOf(context));
    const term = String(data?.q || "").trim();
    if (term.length < 2) return { people: [] };
    const params: unknown[] = [];
    const clauses = buildWhere({ q: term, role: data?.role }, params);
    params.push(Math.min(30, Math.max(5, Number(data?.limit) || 20)));
    const rows = await q(
      `select p.user_id, p.handle, p.display_name, p.role, p.account_type, p.phone, coalesce(u.email, '') as email
       ${FROM_PEOPLE}
       where ${[...clauses, "coalesce(p.banned, false) = false"].join(" and ")}
       order by p.display_name asc
       limit $${params.length}`,
      params,
    );
    return {
      people: rows.map((r: any) => ({
        userId: String(r.user_id),
        displayName: String(r.display_name || r.handle || "Member"),
        handle: String(r.handle || ""),
        email: String(r.email || ""),
        phone: String(r.phone || ""),
        role: String(r.role || ""),
        accountType: String(r.account_type || ""),
      })),
    };
  });

// ─── Overview counters ───────────────────────────────────────────────────────

let overviewCache: { at: number; data: any } | null = null;

/** Headline counters for the People area. Cached for 30 seconds so large tables stay cheap. */
export const peopleOverviewFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(uidOf(context));
    if (overviewCache && Date.now() - overviewCache.at < 30_000) return overviewCache.data;
    const r: any =
      (await q1(
        `select
           count(*) as members,
           count(*) filter (where coalesce(banned, false)) as banned,
           count(*) filter (where created_at > now() - interval '1 day') as new_today,
           count(*) filter (where created_at > now() - interval '7 days') as new_7d,
           count(*) filter (where created_at > now() - interval '30 days') as new_30d,
           count(*) filter (where created_at > now() - interval '7 days' and role = 'author') as new_authors_7d,
           count(*) filter (where created_at > now() - interval '7 days'
                              and (role = 'employer' or account_type = 'employer')) as new_employers_7d,
           count(*) filter (where created_at > now() - interval '7 days'
                              and (role = 'subscriber' or account_type = 'reader')) as new_readers_7d,
           count(*) filter (where application_status = 'pending') as pending_total,
           count(*) filter (where application_status = 'pending' and role = 'author') as pending_authors,
           count(*) filter (where application_status = 'pending'
                              and (role = 'employer' or account_type = 'employer')) as pending_employers,
           count(*) filter (where role in (${quoted(CONTRIB)})) as contributors,
           count(*) filter (where role in (${quoted(STAFF)})) as staff
         from profiles`,
      )) || {};
    const data = {
      totals: {
        members: Number(r.members || 0),
        banned: Number(r.banned || 0),
        contributors: Number(r.contributors || 0),
        staff: Number(r.staff || 0),
      },
      joined: {
        today: Number(r.new_today || 0),
        days7: Number(r.new_7d || 0),
        days30: Number(r.new_30d || 0),
        authors7: Number(r.new_authors_7d || 0),
        employers7: Number(r.new_employers_7d || 0),
        readers7: Number(r.new_readers_7d || 0),
      },
      pending: {
        total: Number(r.pending_total || 0),
        authors: Number(r.pending_authors || 0),
        employers: Number(r.pending_employers || 0),
      },
      generatedAt: new Date().toISOString(),
    };
    overviewCache = { at: Date.now(), data };
    return data;
  });

// ─── Messaging ───────────────────────────────────────────────────────────────

/** Who the caller is and what they may do in messaging, decided on the server. */
export const peopleMessagingContextFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const uid = uidOf(context);
    if (!uid) throw new Error("Sign in required.");
    const role = await roleOf(uid);
    return {
      role,
      isStaff: STAFF.includes(role),
      canBroadcast: SENDERS.includes(role),
      canMessageAdmin: canUseInAppMessaging(role),
      maxRecipients: MAX_SEND,
    };
  });

/** Resolves an audience filter to member ids, excluding banned accounts and the sender. */
async function resolveAudience(f: PeopleFilter, excludeId: string, max: number): Promise<string[]> {
  const params: unknown[] = [];
  const clauses = buildWhere(f, params);
  clauses.push("coalesce(p.banned, false) = false");
  params.push(excludeId);
  clauses.push(`p.user_id <> $${params.length}`);
  params.push(max);
  const rows = await q(
    `select p.user_id ${FROM_PEOPLE} where ${clauses.join(" and ")}
     order by p.created_at desc limit $${params.length}`,
    params,
  );
  return rows.map((r: any) => String(r.user_id));
}

/** Counts the members an audience would reach (capped, so the preview stays cheap). */
export const peopleAudienceCountFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { filter: PeopleFilter }) => d)
  .handler(async ({ data, context }) => {
    const uid = uidOf(context);
    await requireStaff(uid, SENDERS);
    const ids = await resolveAudience(data?.filter || {}, uid, MAX_SEND + 1);
    return { count: Math.min(ids.length, MAX_SEND), capped: ids.length > MAX_SEND, max: MAX_SEND };
  });

type SendInput = {
  mode: "individual" | "audience";
  recipientIds?: string[];
  filter?: PeopleFilter;
  subject?: string;
  body: string;
  channel: "message" | "notification" | "both";
  confirmed?: boolean;
};

/**
 * Staff send a message, a notification, or both, to one member, a chosen set, or an audience.
 * Each recipient gets their own in-app thread so replies stay private to the pair.
 */
export const sendPeopleMessageFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: SendInput) => d)
  .handler(async ({ data, context }) => {
    const actorId = uidOf(context);
    await requireStaff(actorId, SENDERS);

    const body = String(data?.body || "").trim();
    if (!body) throw new Error("Write a message first.");
    if (body.length > 5000) throw new Error("Keep the message under 5,000 characters.");
    const subject = String(data?.subject || "").trim().slice(0, 160);
    const channel = data?.channel === "notification" || data?.channel === "both" ? data.channel : "message";

    let recipients: string[];
    let audienceLabel: string;
    if (data?.mode === "individual") {
      const ids = [...new Set((data.recipientIds || []).map(String))].filter(Boolean).slice(0, 50);
      if (!ids.length) throw new Error("Choose at least one recipient.");
      const found = await q(`select user_id from profiles where user_id = any($1::text[])`, [ids]);
      recipients = found.map((r: any) => String(r.user_id)).filter((id) => id !== actorId);
      audienceLabel = recipients.length === 1 ? "individual" : "selected";
    } else {
      const f = data?.filter || {};
      recipients = await resolveAudience(f, actorId, MAX_SEND + 1);
      if (recipients.length > MAX_SEND) {
        throw new Error(
          `This audience has more than ${MAX_SEND.toLocaleString()} members. Narrow it with a filter (for example joined date or approval) and send in batches.`,
        );
      }
      audienceLabel = SEGMENTS.includes(String(f.segment || "")) ? String(f.segment) : "all";
    }
    if (!recipients.length) throw new Error("No recipients matched. Check the audience and try again.");
    if (recipients.length > CONFIRM_AT && !data?.confirmed) {
      return { ok: false, needsConfirm: true, count: recipients.length };
    }

    const sender = await q1<any>(
      `select p.role, p.display_name, coalesce(p.public_email, '') as public_email, coalesce(u.email, '') as email
       ${FROM_PEOPLE} where p.user_id = $1`,
      [actorId],
    );
    const label = buildSenderLabel({
      role: sender?.role,
      display_name: sender?.display_name,
      public_email: sender?.public_email,
      email: sender?.email,
    });

    await q(
      `insert into admin_outbound_messages
         (id, sender_id, sender_label, sender_email, audience, target_user_id, subject, body, channel, recipient_count)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        crypto.randomUUID(),
        actorId,
        label.label,
        label.email,
        audienceLabel,
        recipients.length === 1 ? recipients[0] : "",
        subject,
        body,
        channel,
        recipients.length,
      ],
    );

    const title = subject || "New message from LedgerlinePress";
    const CHUNK = 500;
    for (let i = 0; i < recipients.length; i += CHUNK) {
      const part = recipients.slice(i, i + CHUNK);
      if (channel !== "notification") {
        const threadIds = part.map(() => crypto.randomUUID());
        await q(
          `insert into message_threads (id, subject, created_by)
           select x.id, x.subject, x.by from unnest($1::text[], $2::text[], $3::text[]) as x(id, subject, by)`,
          [threadIds, part.map(() => title), part.map(() => actorId)],
        );
        await q(
          `insert into message_participants (thread_id, user_id)
           select x.thread_id, x.user_id from unnest($1::text[], $2::text[]) as x(thread_id, user_id)`,
          [threadIds, part],
        );
        await q(
          `insert into message_participants (thread_id, user_id)
           select x.thread_id, x.user_id from unnest($1::text[], $2::text[]) as x(thread_id, user_id)
           on conflict do nothing`,
          [threadIds, part.map(() => actorId)],
        );
        await q(
          `insert into in_app_messages (id, thread_id, sender_id, body, channel, status)
           select x.id, x.thread_id, x.sender, x.body, 'in_app', 'sent'
           from unnest($1::text[], $2::text[], $3::text[], $4::text[]) as x(id, thread_id, sender, body)`,
          [part.map(() => crypto.randomUUID()), threadIds, part.map(() => actorId), part.map(() => body)],
        );
      }
      if (channel !== "message") {
        await q(
          `insert into notifications (id, user_id, kind, title, body, href, meta)
           select x.id, x.uid, 'admin_message', x.title, x.body, '/messages', '{}'::jsonb
           from unnest($1::text[], $2::text[], $3::text[], $4::text[]) as x(id, uid, title, body)`,
          [part.map(() => crypto.randomUUID()), part, part.map(() => title), part.map(() => body)],
        );
      }
    }
    return {
      ok: true,
      count: recipients.length,
      message: `Sent to ${recipients.length.toLocaleString()} member${recipients.length === 1 ? "" : "s"}.`,
    };
  });

/** Sent log for staff: each broadcast or direct message, newest first, cursor-paged. */
export const peopleOutboundListFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { cursor?: string; limit?: number } = {}) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(uidOf(context), SENDERS);
    const params: unknown[] = [];
    const cur = data?.cursor ? String(data.cursor) : "";
    let where = "";
    if (cur && !Number.isNaN(Date.parse(cur))) {
      params.push(cur);
      where = `where created_at < $${params.length}::timestamptz`;
    }
    const limit = clampLimit(data?.limit, 30);
    params.push(limit + 1);
    const rows = await q(
      `select id, audience, subject, body, channel, recipient_count, created_at
       from admin_outbound_messages ${where}
       order by created_at desc limit $${params.length}`,
      params,
    );
    const page = rows.slice(0, limit);
    return {
      items: page.map((r: any) => ({
        id: String(r.id),
        audience: String(r.audience || ""),
        subject: String(r.subject || ""),
        body: String(r.body || ""),
        channel: String(r.channel || ""),
        recipients: Number(r.recipient_count || 0),
        createdAt: new Date(r.created_at).toISOString(),
      })),
      nextCursor: rows.length > limit && page.length ? new Date(page[page.length - 1].created_at).toISOString() : null,
    };
  });

/** The caller's conversations, with the latest message and the other participants. */
export const peopleMyThreadsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const uid = uidOf(context);
    if (!uid) throw new Error("Sign in required.");
    const role = await roleOf(uid);
    if (!canUseInAppMessaging(role)) return { threads: [], allowed: false };
    const threads = await q(
      `select t.id, t.subject, t.created_at,
         (select max(m.created_at) from in_app_messages m where m.thread_id = t.id) as last_at,
         (select m.body from in_app_messages m where m.thread_id = t.id order by m.created_at desc limit 1) as last_body
       from message_threads t
       join message_participants mp on mp.thread_id = t.id and mp.user_id = $1
       order by last_at desc nulls last, t.created_at desc
       limit 100`,
      [uid],
    );
    const ids = threads.map((t: any) => String(t.id));
    const others = ids.length
      ? await q(
          `select mp.thread_id, p.user_id, p.display_name, p.handle, p.role
           from message_participants mp
           join profiles p on p.user_id = mp.user_id
           where mp.thread_id = any($1::text[]) and mp.user_id <> $2`,
          [ids, uid],
        )
      : [];
    return {
      allowed: true,
      threads: threads.map((t: any) => ({
        id: String(t.id),
        subject: String(t.subject || "(no subject)"),
        lastAt: t.last_at ? new Date(t.last_at).toISOString() : new Date(t.created_at).toISOString(),
        lastBody: String(t.last_body || ""),
        with: others
          .filter((o: any) => String(o.thread_id) === String(t.id))
          .map((o: any) => ({
            userId: String(o.user_id),
            name: String(o.display_name || o.handle || "Member"),
            role: String(o.role || ""),
          })),
      })),
    };
  });

/** Messages in one thread. Members see only threads they belong to; staff may open any thread. */
export const peopleThreadFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { threadId: string }) => d)
  .handler(async ({ data, context }) => {
    const uid = uidOf(context);
    if (!uid) throw new Error("Sign in required.");
    const role = await roleOf(uid);
    const threadId = String(data?.threadId || "");
    if (!threadId) throw new Error("Thread not found.");
    if (!STAFF.includes(role)) {
      const member = await q1(`select 1 from message_participants where thread_id = $1 and user_id = $2`, [
        threadId,
        uid,
      ]);
      if (!member) throw new Error("Thread not found.");
    }
    const thread = await q1<any>(`select id, subject, created_at from message_threads where id = $1`, [threadId]);
    if (!thread) throw new Error("Thread not found.");
    const messages = await q(
      `select m.id, m.body, m.sender_id, m.created_at, coalesce(p.display_name, p.handle, 'Member') as sender_name,
              coalesce(p.role, '') as sender_role
       from in_app_messages m left join profiles p on p.user_id = m.sender_id
       where m.thread_id = $1 order by m.created_at asc limit 500`,
      [threadId],
    );
    return {
      thread: { id: String(thread.id), subject: String(thread.subject || "(no subject)") },
      messages: messages.map((m: any) => ({
        id: String(m.id),
        body: String(m.body || ""),
        fromMe: String(m.sender_id) === uid,
        senderName: String(m.sender_name || ""),
        senderRole: String(m.sender_role || ""),
        createdAt: new Date(m.created_at).toISOString(),
      })),
    };
  });

// ─── Topics catalogue ────────────────────────────────────────────────────────

/** Built-in sections, custom topics the admin added, and which of them authors can pick. */
export const peopleTopicsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(uidOf(context));
    const custom = await q(`select slug, label, active from admin_topics order by label asc`).catch(() => []);
    const settings = await getTopicEditorSettings().catch(() => null);
    return {
      builtIn: DEFAULT_CATEGORIES.map((c) => ({ slug: c.slug, label: c.label })),
      custom: custom.map((r: any) => ({ slug: String(r.slug), label: String(r.label), active: Boolean(r.active) })),
      maxAuthorTopics: settings?.maxAuthorTopics ?? 4,
      editors: settings?.enabledEditors ?? ["markdown"],
    };
  });

/** Adds a custom topic or renames an existing one. Its slug is derived from the label when not given. */
export const peopleSaveTopicFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { label: string; slug?: string; active?: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(uidOf(context), MANAGERS);
    const label = String(data?.label || "").trim().slice(0, 60);
    if (label.length < 2) throw new Error("A topic needs a name of at least 2 characters.");
    const slug = String(data?.slug || label)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!/^[a-z0-9][a-z0-9-]{1,58}$/.test(slug)) throw new Error("Use letters and numbers for the topic name.");
    await q(
      `insert into admin_topics (slug, label, active, updated_at) values ($1, $2, $3, now())
       on conflict (slug) do update set label = excluded.label, active = excluded.active, updated_at = now()`,
      [slug, label, data?.active !== false],
    );
    return { ok: true, slug, label };
  });

export const peopleSetTopicActiveFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { slug: string; active: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(uidOf(context), MANAGERS);
    await q(`update admin_topics set active = $2, updated_at = now() where slug = $1`, [
      String(data?.slug || ""),
      Boolean(data?.active),
    ]);
    return { ok: true };
  });

// ─── Referrals ───────────────────────────────────────────────────────────────

export const peopleReferralOverviewFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(uidOf(context), MANAGERS);
    const totals: any =
      (await q1(
        `select count(*) filter (where coalesce(referred_by, '') <> '') as referred_members,
                coalesce(sum(referral_signups), 0) as signups,
                coalesce(sum(referral_conversions), 0) as conversions,
                coalesce(sum(referral_earnings_cents), 0) as earnings_cents,
                count(*) filter (where coalesce(referral_conversions, 0) > 0) as active_referrers
         from profiles`,
      )) || {};
    const visits: any =
      (await q1(
        `select count(*) as visits, count(*) filter (where converted) as converted
         from referral_visits where created_at > now() - interval '30 days'`,
      ).catch(() => null)) || {};
    const top = await q(
      `select p.user_id, p.handle, p.display_name, coalesce(u.email, '') as email, p.referral_code,
              coalesce(p.referral_signups, 0) as signups, coalesce(p.referral_conversions, 0) as conversions,
              coalesce(p.referral_earnings_cents, 0) as earnings_cents
       ${FROM_PEOPLE}
       where coalesce(p.referral_signups, 0) > 0 or coalesce(p.referral_conversions, 0) > 0
       order by coalesce(p.referral_conversions, 0) desc, coalesce(p.referral_signups, 0) desc
       limit 25`,
    );
    const signups = Number(totals.signups || 0);
    const conversions = Number(totals.conversions || 0);
    return {
      totals: {
        referredMembers: Number(totals.referred_members || 0),
        signups,
        conversions,
        earningsCents: Number(totals.earnings_cents || 0),
        activeReferrers: Number(totals.active_referrers || 0),
        conversionRate: signups ? Math.round((conversions / signups) * 1000) / 10 : 0,
        visits30d: Number(visits.visits || 0),
        convertedVisits30d: Number(visits.converted || 0),
      },
      topReferrers: top.map((r: any) => ({
        userId: String(r.user_id),
        name: String(r.display_name || r.handle || "Member"),
        handle: String(r.handle || ""),
        email: String(r.email || ""),
        code: String(r.referral_code || ""),
        signups: Number(r.signups || 0),
        conversions: Number(r.conversions || 0),
        earningsCents: Number(r.earnings_cents || 0),
      })),
    };
  });

// ─── Support queue ───────────────────────────────────────────────────────────

const SUPPORT_ROLES = ["support", "technical", "accountant", "marketer", "admin", "super_admin", "editor"];

/** Support tickets, scoped to what the caller's role may see, filtered on the server. */
export const peopleSupportListFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string; priority?: string; assigned?: string; q?: string; limit?: number } = {}) => d)
  .handler(async ({ data, context }) => {
    const uid = uidOf(context);
    const role = await requireStaff(uid, SUPPORT_ROLES);
    const params: unknown[] = [];
    const clauses: string[] = [];
    const ph = (v: unknown) => {
      params.push(v);
      return "$" + params.length;
    };
    const deskScope: Record<string, string> = { technical: "technical", accountant: "accountant", marketer: "marketer" };
    if (deskScope[role]) clauses.push(`t.escalated_to = ${ph(deskScope[role])}`);
    const statuses = ["open", "in_progress", "waiting_customer", "escalated", "resolved", "closed"];
    if (data?.status && statuses.includes(data.status)) clauses.push(`t.status = ${ph(data.status)}`);
    if (data?.priority && ["low", "normal", "high", "urgent"].includes(data.priority)) {
      clauses.push(`t.priority = ${ph(data.priority)}`);
    }
    if (data?.assigned === "me") clauses.push(`t.assigned_to = ${ph(uid)}`);
    if (data?.assigned === "unassigned") clauses.push(`coalesce(t.assigned_to, '') = ''`);
    const term = String(data?.q || "").trim().slice(0, 120).toLowerCase();
    if (term) {
      const like = ph(`%${term}%`);
      clauses.push(`(lower(t.subject) like ${like} or lower(coalesce(u.email, t.email, '')) like ${like})`);
    }
    const limit = clampLimit(data?.limit, 50);
    params.push(limit);
    const rows = await q(
      `select t.id, t.subject, t.status, t.priority, t.category, t.assigned_to, t.escalated_to,
              t.created_at, t.updated_at, coalesce(u.email, t.email, '') as email,
              coalesce(p.display_name, p.handle, '') as member_name
       from support_tickets t
       left join profiles p on p.user_id = t.user_id
       left join "user" u on u.id = t.user_id
       ${clauses.length ? "where " + clauses.join(" and ") : ""}
       order by case t.priority when 'urgent' then 0 when 'high' then 1 when 'normal' then 2 else 3 end,
                t.updated_at desc
       limit $${params.length}`,
      params,
    );
    const counts = await q(
      `select t.status, count(*) as n from support_tickets t
       ${deskScope[role] ? "where t.escalated_to = '" + deskScope[role] + "'" : ""}
       group by t.status`,
    );
    const byStatus: Record<string, number> = {};
    for (const c of counts as any[]) byStatus[String(c.status)] = Number(c.n || 0);
    return {
      tickets: rows.map((r: any) => ({
        id: String(r.id),
        subject: String(r.subject || ""),
        status: String(r.status || ""),
        priority: String(r.priority || "normal"),
        category: String(r.category || "general"),
        assignedTo: String(r.assigned_to || ""),
        escalatedTo: String(r.escalated_to || ""),
        email: String(r.email || ""),
        memberName: String(r.member_name || ""),
        updatedAt: new Date(r.updated_at).toISOString(),
        createdAt: new Date(r.created_at).toISOString(),
      })),
      byStatus,
      viewerRole: role,
    };
  });
