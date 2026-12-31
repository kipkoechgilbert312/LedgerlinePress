/**
 * Advanced Hope Stories comment moderation + user retention analytics.
 *
 * Moderation strategies:
 *  - Heuristic spam / scam / toxicity scoring before publish
 *  - Auto-hide high-risk comments (status = hidden) with staff review queue
 *  - Rate limits per user/action window
 *  - Integration with site-wide comment monitor (copied-content / scam patterns)
 *  - Staff list / hide / restore / dismiss flag APIs
 *
 * Retention:
 *  - Session visitor keys for genuine return measurement
 *  - D1 / D7 return rates from hope_reader_sessions
 *  - Contributor-facing engagement retention summary
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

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
function id() {
  return randomBytes(12).toString("hex");
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function requireUser(context: unknown) {
  const userId = text((context as { userId?: string } | null | undefined)?.userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

const STAFF = new Set(["admin", "super_admin", "editor", "support", "moderator"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

// ── Heuristic scorers ────────────────────────────────────────────

const SPAM_PATTERNS: RegExp[] = [
  /(https?:\/\/|www\.)\S+/gi,
  /\b(buy now|click here|limited offer|act now)\b/i,
  /\b(crypto|forex|binary option|nft drop)\b/i,
  /(.)\1{6,}/, // repeated chars
  /\b[A-Z]{8,}\b/,
];

const SCAM_PATTERNS: RegExp[] = [
  /send (me )?(money|mpesa|m-pesa|bitcoin|usdt)/i,
  /pay (to|for) (be )?(shortlist|hired|employed|interview)/i,
  /registration fee/i,
  /processing fee.*(job|visa|work)/i,
  /whatsapp.*(job|loan|forex|investment)/i,
  /guaranteed (returns|profit|employment)/i,
  /gift card/i,
  /wire transfer/i,
];

const TOXIC_PATTERNS: RegExp[] = [
  /\b(kill yourself|kys)\b/i,
  /\b(hate|stupid|idiot|moron)\b.*\b(you|them|people)\b/i,
  /\b(scam artist|fraudster|thief)\b/i,
];

const PROFANITY_LIGHT: RegExp[] = [/\b(fuck|shit|bitch|asshole)\b/i];

export type CommentRisk = {
  spamScore: number;
  toxicityScore: number;
  reasons: string[];
  autoHide: boolean;
};

export function scoreHopeComment(body: string): CommentRisk {
  const s = text(body).trim();
  let spam = 0;
  let tox = 0;
  const reasons: string[] = [];

  if (s.length < 2) {
    return { spamScore: 1, toxicityScore: 0, reasons: ["empty"], autoHide: true };
  }
  if (s.length > 1800) {
    spam += 0.25;
    reasons.push("very_long");
  }

  // Link density
  const links = s.match(/https?:\/\/|www\./gi) || [];
  if (links.length >= 2) {
    spam += 0.45;
    reasons.push("multi_link");
  } else if (links.length === 1 && s.length < 80) {
    spam += 0.35;
    reasons.push("link_only_ish");
  }

  for (const re of SPAM_PATTERNS) {
    if (re.test(s)) {
      spam += 0.2;
      reasons.push("spam_pattern");
    }
  }
  for (const re of SCAM_PATTERNS) {
    if (re.test(s)) {
      spam += 0.5;
      tox += 0.15;
      reasons.push("scam_pattern");
    }
  }
  for (const re of TOXIC_PATTERNS) {
    if (re.test(s)) {
      tox += 0.4;
      reasons.push("toxic_pattern");
    }
  }
  for (const re of PROFANITY_LIGHT) {
    if (re.test(s)) {
      tox += 0.15;
      reasons.push("profanity");
    }
  }

  // Near-duplicate all-caps
  const letters = s.replace(/[^a-zA-Z]/g, "");
  if (letters.length > 12) {
    const upper = (letters.match(/[A-Z]/g) || []).length / letters.length;
    if (upper > 0.7) {
      spam += 0.2;
      reasons.push("all_caps");
    }
  }

  spam = Math.min(1, Math.round(spam * 100) / 100);
  tox = Math.min(1, Math.round(tox * 100) / 100);
  const autoHide = spam >= 0.55 || tox >= 0.55 || reasons.includes("scam_pattern");

  return { spamScore: spam, toxicityScore: tox, reasons: [...new Set(reasons)], autoHide };
}

/** Sliding-window rate limit. Returns false if over limit. */
export async function checkHopeRateLimit(
  userId: string,
  action: string,
  maxPerWindow: number,
  windowMinutes = 15,
): Promise<boolean> {
  try {
    const rows = await q(
      `select coalesce(sum(count),0)::int as n from hope_action_rate
       where user_id = $1 and action = $2
         and window_start > now() - ($3 || ' minutes')::interval`,
      [userId, action, windowMinutes],
    );
    const n = num(rows[0]?.n);
    if (n >= maxPerWindow) return false;
    await q(
      `insert into hope_action_rate (id, user_id, action, window_start, count)
       values ($1,$2,$3,now(),1)`,
      [id(), userId, action],
    );
    return true;
  } catch {
    return true; // fail open if table missing
  }
}

/**
 * Apply moderation pipeline after a hope comment is inserted.
 * May flip status to hidden and open monitor / flag rows.
 */
export async function moderateHopeCommentAfterInsert(opts: {
  commentId: string;
  storyId: string;
  body: string;
  authorId: string;
}): Promise<CommentRisk> {
  const risk = scoreHopeComment(opts.body);

  try {
    await q(
      `update hope_comments set
         spam_score = $2,
         toxicity_score = $3,
         auto_flagged = $4,
         flag_reason = $5,
         status = case when $4 and status = 'visible' then 'hidden' else status end
       where id = $1`,
      [
        opts.commentId,
        risk.spamScore,
        risk.toxicityScore,
        risk.autoHide,
        risk.reasons.join(",").slice(0, 200),
      ],
    );
  } catch {
    /* columns may not exist until migration */
  }

  if (risk.autoHide) {
    try {
      await q(
        `insert into hope_comment_flags (id, comment_id, story_id, reporter_id, reason, details, status)
         values ($1,$2,$3,'system',$4,$5,'open')`,
        [
          id(),
          opts.commentId,
          opts.storyId,
          risk.reasons[0] || "auto",
          `Auto-moderation: ${risk.reasons.join(", ")}. spam=${risk.spamScore} tox=${risk.toxicityScore}`,
        ],
      );
    } catch {
      /* */
    }
    // Revert public comment counter if we hid it
    try {
      await q(
        `update hope_stories set comments = greatest(0, comments - 1) where id = $1`,
        [opts.storyId],
      );
    } catch {
      /* */
    }
  }

  // Site-wide monitor for scam / copied-content
  try {
    const mod = await import("./site-moderation.server");
    await mod.monitorComment({
      source: "hope",
      commentId: opts.commentId,
      postId: opts.storyId,
      body: opts.body,
      authorId: opts.authorId,
    });
  } catch {
    /* optional */
  }

  return risk;
}

// ── Staff comment moderation ─────────────────────────────────────

export async function adminListHopeCommentsFn(opts?: { data?: any; context?: any }) {
  const context = opts?.context as any;
  const data = opts?.data as any;
  await requireStaff(requireUser(context));
  const status = text(data?.status) || "hidden";
  const limit = Math.min(100, Math.max(1, num(data?.limit) || 40));

  const rows = await q(
    `select c.*, p.display_name, p.handle, s.title as story_title
     from hope_comments c
     left join profiles p on p.user_id = c.user_id
     left join hope_stories s on s.id = c.story_id
     where ($1 = 'all' or c.status = $1 or ($1 = 'flagged' and c.auto_flagged = true))
     order by c.created_at desc
     limit $2`,
    [status === "flagged" ? "flagged" : status, limit],
  ).catch(() => []);

  // flagged filter uses auto_flagged when status=flagged
  const list =
    status === "flagged"
      ? await q(
          `select c.*, p.display_name, p.handle, s.title as story_title
           from hope_comments c
           left join profiles p on p.user_id = c.user_id
           left join hope_stories s on s.id = c.story_id
           where c.auto_flagged = true
           order by c.created_at desc limit $1`,
          [limit],
        ).catch(() => [])
      : rows;

  const flags = await q(
    `select * from hope_comment_flags where status = 'open' order by created_at desc limit 40`,
  ).catch(() => []);

  return {
    comments: list.map((c) => ({
      id: text(c.id),
      storyId: text(c.story_id),
      storyTitle: text(c.story_title),
      body: text(c.body),
      status: text(c.status),
      name: text(c.display_name) || text(c.handle) || "Member",
      userId: text(c.user_id),
      spamScore: num(c.spam_score),
      toxicityScore: num(c.toxicity_score),
      autoFlagged: flag(c.auto_flagged),
      flagReason: text(c.flag_reason),
      createdAt: text(c.created_at),
    })),
    openFlags: flags.map((f) => ({
      id: text(f.id),
      commentId: text(f.comment_id),
      storyId: text(f.story_id),
      reason: text(f.reason),
      details: text(f.details),
      createdAt: text(f.created_at),
    })),
  };
}

export async function adminModerateHopeCommentFn(opts?: { data?: any; context?: any }) {
  const context = opts?.context as any;
  const data = opts?.data as any;
  const staffId = requireUser(context);
  await requireStaff(staffId);
  const commentId = text(data?.commentId);
  const action = text(data?.action); // hide | restore | remove
  if (!commentId || !["hide", "restore", "remove"].includes(action)) {
    throw new Error("Invalid moderation action");
  }
  const status = action === "hide" ? "hidden" : action === "remove" ? "removed" : "visible";
  const before = await q(`select story_id, status from hope_comments where id = $1`, [commentId]);
  if (!before[0]) throw new Error("Comment not found");
  const prev = text(before[0].status);
  const storyId = text(before[0].story_id);

  await q(
    `update hope_comments set status = $2, moderated_at = now(), moderated_by = $3 where id = $1`,
    [commentId, status, staffId],
  );

  // Keep story comment counts roughly honest
  if (prev === "visible" && status !== "visible") {
    await q(
      `update hope_stories set comments = greatest(0, comments - 1) where id = $1`,
      [storyId],
    ).catch(() => null);
  } else if (prev !== "visible" && status === "visible") {
    await q(`update hope_stories set comments = comments + 1 where id = $1`, [storyId]).catch(
      () => null,
    );
  }

  await q(
    `update hope_comment_flags set status = 'actioned' where comment_id = $1 and status = 'open'`,
    [commentId],
  ).catch(() => null);

  return { ok: true, status };
}

export async function reportHopeCommentFn(opts?: { data?: any; context?: any }) {
  const context = opts?.context as any;
  const data = opts?.data as any;
  const userId = requireUser(context);
  const commentId = text(data?.commentId);
  const reason = text(data?.reason).slice(0, 200) || "user_report";
  const details = text(data?.details).slice(0, 500);
  if (!commentId) throw new Error("Missing comment");

  const ok = await checkHopeRateLimit(userId, "report", 10, 60);
  if (!ok) throw new Error("Too many reports. Try again later.");

  const rows = await q(`select story_id from hope_comments where id = $1`, [commentId]);
  if (!rows[0]) throw new Error("Comment not found");

  await q(
    `insert into hope_comment_flags (id, comment_id, story_id, reporter_id, reason, details, status)
     values ($1,$2,$3,$4,$5,$6,'open')`,
    [id(), commentId, text(rows[0].story_id), userId, reason, details],
  );
  return { ok: true, message: "Report submitted for review." };
}

// ── Retention analytics ──────────────────────────────────────────

export async function recordHopeReaderEventFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;
  const visitorKey = text(data?.visitorKey).slice(0, 64);
  const storyId = text(data?.storyId).slice(0, 40);
  const eventType = text(data?.eventType || "view").slice(0, 20);
  const userId = text((context as { userId?: string } | null | undefined)?.userId);
  if (!visitorKey) return { ok: false };

  try {
    await q(
      `insert into hope_reader_sessions (id, visitor_key, user_id, story_id, event_type, day)
       values ($1,$2,$3,$4,$5, now()::date)`,
      [id(), visitorKey, userId, storyId, eventType],
    );
  } catch {
    return { ok: false };
  }
  return { ok: true };
}

export async function hopeRetentionSummaryFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const days = Math.min(90, Math.max(7, num(data?.days) || 30));

  // Daily unique visitors + returning (seen on a prior day in window)
  const series = await q(
    `with daily as (
       select day, count(distinct visitor_key)::int as uniques,
              count(*) filter (where event_type = 'view')::int as views,
              count(*) filter (where event_type = 'comment')::int as comments,
              count(*) filter (where event_type = 'like')::int as likes,
              count(*) filter (where event_type = 'share')::int as shares
       from hope_reader_sessions
       where day > (now()::date - ($1 || ' days')::interval)
       group by day
       order by day asc
     )
     select * from daily`,
    [days],
  ).catch(() => []);

  // D1 return: visitors on day D who also appear on D+1
  let d1 = 0;
  let d7 = 0;
  try {
    const d1rows = await q(
      `with base as (
         select visitor_key, min(day) as first_day
         from hope_reader_sessions
         where day > (now()::date - interval '14 days')
         group by visitor_key
       ),
       ret as (
         select b.visitor_key
         from base b
         join hope_reader_sessions s on s.visitor_key = b.visitor_key
           and s.day = b.first_day + 1
       )
       select
         (select count(*)::int from base) as cohort,
         (select count(distinct visitor_key)::int from ret) as returned`,
    );
    const cohort = num(d1rows[0]?.cohort) || 1;
    d1 = Math.round((num(d1rows[0]?.returned) / cohort) * 1000) / 10;
  } catch {
    d1 = 0;
  }
  try {
    const d7rows = await q(
      `with base as (
         select visitor_key, min(day) as first_day
         from hope_reader_sessions
         where day > (now()::date - interval '21 days')
         group by visitor_key
       ),
       ret as (
         select b.visitor_key
         from base b
         join hope_reader_sessions s on s.visitor_key = b.visitor_key
           and s.day between b.first_day + 1 and b.first_day + 7
       )
       select
         (select count(*)::int from base) as cohort,
         (select count(distinct visitor_key)::int from ret) as returned`,
    );
    const cohort = num(d7rows[0]?.cohort) || 1;
    d7 = Math.round((num(d7rows[0]?.returned) / cohort) * 1000) / 10;
  } catch {
    d7 = 0;
  }

  const totals = series.reduce(
    (acc, r) => ({
      uniques: acc.uniques + num(r.uniques),
      views: acc.views + num(r.views),
      comments: acc.comments + num(r.comments),
      likes: acc.likes + num(r.likes),
      shares: acc.shares + num(r.shares),
    }),
    { uniques: 0, views: 0, comments: 0, likes: 0, shares: 0 },
  );

  // Top stories by recent views in sessions
  const topStories = await q(
    `select s.story_id, count(*)::int as events, max(hs.title) as title
     from hope_reader_sessions s
     left join hope_stories hs on hs.id = s.story_id
     where s.day > (now()::date - ($1 || ' days')::interval)
       and s.story_id <> ''
     group by s.story_id
     order by events desc
     limit 8`,
    [days],
  ).catch(() => []);

  return {
    days,
    d1ReturnRate: d1,
    d7ReturnRate: d7,
    totals,
    series: series.map((r) => ({
      day: text(r.day).slice(0, 10),
      uniques: num(r.uniques),
      views: num(r.views),
      comments: num(r.comments),
      likes: num(r.likes),
      shares: num(r.shares),
    })),
    topStories: topStories.map((r) => ({
      storyId: text(r.story_id),
      title: text(r.title) || "Story",
      events: num(r.events),
    })),
  };
}

/** Contributor-scoped retention: engagement on their stories */
export async function myHopeRetentionFn(opts?: { data?: any; context?: any }) {
  const context = opts?.context as any;
  const data = opts?.data as any;
  const userId = requireUser(context);
  const days = Math.min(90, Math.max(7, num(data?.days) || 30));

  const storyIds = await q(
    `select id, title, views, likes, comments, shares from hope_stories
     where user_id = $1 and status = 'published' order by published_at desc nulls last limit 50`,
    [userId],
  ).catch(() => []);

  const ids = storyIds.map((s) => text(s.id)).filter(Boolean);
  let readerUniques = 0;
  let returnReaders = 0;
  if (ids.length) {
    try {
      const u = await q(
        `select count(distinct visitor_key)::int as n
         from hope_reader_sessions
         where story_id = any($1::text[])
           and day > (now()::date - ($2 || ' days')::interval)`,
        [ids, days],
      );
      readerUniques = num(u[0]?.n);
      const ret = await q(
        `with firsts as (
           select visitor_key, min(day) as d
           from hope_reader_sessions
           where story_id = any($1::text[])
           group by visitor_key
         )
         select count(distinct f.visitor_key)::int as n
         from firsts f
         join hope_reader_sessions s on s.visitor_key = f.visitor_key
           and s.story_id = any($1::text[])
           and s.day > f.d`,
        [ids],
      );
      returnReaders = num(ret[0]?.n);
    } catch {
      /* */
    }
  }

  return {
    days,
    storyCount: storyIds.length,
    readerUniques,
    returnReaders,
    returnRate:
      readerUniques > 0 ? Math.round((returnReaders / readerUniques) * 1000) / 10 : 0,
    stories: storyIds.map((s) => ({
      id: text(s.id),
      title: text(s.title),
      views: num(s.views),
      likes: num(s.likes),
      comments: num(s.comments),
      shares: num(s.shares),
    })),
  };
}
