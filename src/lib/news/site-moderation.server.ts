/**
 * Sitewide reports (scam / suspicious activity), blocks by LedgerlinePress,
 * and automatic comment monitoring for copied-content / scam signals.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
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

/** Phrases that suggest plagiarism accusations or scam / fee fraud in comments & posts */
const COPY_PATTERNS = [
  /copied from/i,
  /stolen (from|content|article|post)/i,
  /plagiar/i,
  /from another (site|website|blog|page)/i,
  /this (was|is) (copied|stolen|taken) from/i,
  /republished without/i,
  /original (is|was) (at|on|from)/i,
];

const SCAM_PATTERNS = [
  /send (me )?(money|mpesa|m-pesa|bitcoin)/i,
  /pay (to|for) (be )?(shortlist|hired|employed|interview)/i,
  /registration fee/i,
  /processing fee.*(job|visa|work)/i,
  /whatsapp.*(job|loan|forex)/i,
  /guaranteed (returns|profit|employment)/i,
  /wire transfer/i,
  /gift card/i,
];

export function detectSuspiciousText(body: string): { reason: string; pattern: string } | null {
  const s = text(body);
  if (!s || s.length < 8) return null;
  for (const re of COPY_PATTERNS) {
    if (re.test(s)) return { reason: "copied_content", pattern: re.source };
  }
  for (const re of SCAM_PATTERNS) {
    if (re.test(s)) return { reason: "scam", pattern: re.source };
  }
  return null;
}

/** Call after any public comment is saved. Creates monitor hit + optional site_report for staff. */
export async function monitorComment(opts: {
  source: string;
  commentId: string;
  postId?: string;
  body: string;
  authorId?: string;
}) {
  try {
    const rows = await q(`select coalesce(auto_comment_monitor, true) as on from site_settings limit 1`);
    if (rows[0] && !flag(rows[0].on)) return null;
  } catch {
    /* default on */
  }
  const hit = detectSuspiciousText(opts.body);
  if (!hit) return null;

  const hid = id();
  await q(
    `insert into comment_monitor_hits (id, comment_source, comment_id, post_id, matched_pattern, snippet, status)
     values ($1,$2,$3,$4,$5,$6,'open')`,
    [
      hid,
      text(opts.source).slice(0, 40),
      text(opts.commentId),
      text(opts.postId),
      hit.pattern.slice(0, 120),
      text(opts.body).slice(0, 400),
    ],
  );

  // Open a staff report so LedgerlinePress is notified in the moderation queue
  await q(
    `insert into site_reports (id, reporter_id, target_type, target_id, reason, details, auto_flagged, status)
     values ($1,'system','comment',$2,$3,$4,true,'open')`,
    [
      id(),
      text(opts.commentId),
      hit.reason,
      `Auto-monitor (${opts.source}): matched “${hit.pattern}”. Snippet: ${text(opts.body).slice(0, 280)}`,
    ],
  );

  return { hitId: hid, reason: hit.reason };
}

export async function submitSiteReportFn(opts?: { data?: any; context?: any }) {
  const data = (opts?.data || {}) as any;
  const context = opts?.context as any;
  const userId = String(context?.userId || context?.user?.id || "").trim();

  const reason = text(data.reason).slice(0, 40) || "other";
  const allowed = new Set([
    "scam",
    "harassment",
    "impersonation",
    "copied_content",
    "spam",
    "suspicious",
    "other",
  ]);
  const r = allowed.has(reason) ? reason : "other";
  const details = text(data.details).trim().slice(0, 2000);
  if (!details) throw new Error("Please describe what happened.");

  if (userId) {
    // Signed-in reporters: blocked accounts cannot submit.
    const blocked = await q(
      `select 1 from site_blocks where user_id = $1 and active = true limit 1`,
      [userId],
    );
    if (blocked[0]) throw new Error("Your account cannot submit reports at this time.");
  } else {
    // Anonymous reporters: simple flood guard across all anonymous reports.
    const recent = await q(
      `select count(*)::int as c from site_reports
       where reporter_id = '' and created_at > now() - interval '10 minutes'`,
    );
    if (Number(recent[0]?.c || 0) >= 30) {
      throw new Error("Too many reports were sent just now. Please try again in a few minutes.");
    }
  }

  // Anonymous reports keep optional contact details so staff can follow up.
  const contactName = text(data.reporterName).trim().slice(0, 120);
  const contactEmail = text(data.reporterEmail).trim().slice(0, 160);
  const contactLine =
    !userId && (contactName || contactEmail)
      ? `\n\nReporter contact (not verified): ${contactName || "no name"}${contactEmail ? ` <${contactEmail}>` : ""}`
      : "";

  await q(
    `insert into site_reports (id, reporter_id, target_type, target_id, target_url, reason, details, status)
     values ($1,$2,$3,$4,$5,$6,$7,'open')`,
    [
      id(),
      userId,
      text(data.targetType).slice(0, 40) || "other",
      text(data.targetId).slice(0, 80),
      text(data.targetUrl).slice(0, 500),
      r,
      (details + contactLine).slice(0, 2600),
    ],
  );
  return {
    ok: true,
    message: "Report received. LedgerlinePress will review it and may block the account if confirmed. Thank you.",
  };
}


export async function adminListSiteReportsFn(opts?: { data?: any; context?: any }) {
  const context = opts?.context as any;

    const userId = requireUser(context);
    await requireStaff(userId);
    const reports = await q(
      `select * from site_reports where status in ('open','reviewing') order by created_at desc limit 100`,
    );
    const hits = await q(
      `select * from comment_monitor_hits where status = 'open' order by created_at desc limit 50`,
    );
    return {
      reports: reports.map((r) => ({
        id: text(r.id),
        reporterId: text(r.reporter_id),
        targetType: text(r.target_type),
        targetId: text(r.target_id),
        targetUrl: text(r.target_url),
        reason: text(r.reason),
        details: text(r.details),
        autoFlagged: flag(r.auto_flagged),
        status: text(r.status),
        createdAt: text(r.created_at),
      })),
      monitorHits: hits.map((h) => ({
        id: text(h.id),
        source: text(h.comment_source),
        commentId: text(h.comment_id),
        postId: text(h.post_id),
        pattern: text(h.matched_pattern),
        snippet: text(h.snippet),
        createdAt: text(h.created_at),
      })),
    };
  
}


export async function adminActionSiteReportFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const staffId = requireUser(context);
    await requireStaff(staffId);
    const status =
      data.action === "dismiss" ? "dismissed" : data.action === "block_user" ? "actioned" : "actioned";

    await q(
      `update site_reports set status = $2, admin_note = $3, reviewed_at = now(), reviewed_by = $4 where id = $1`,
      [text(data.reportId), status, text(data.note).slice(0, 500), staffId],
    );

    if (data.action === "block_user" && data.targetUserId) {
      const uid = text(data.targetUserId);
      await q(
        `insert into site_blocks (id, user_id, reason, blocked_by, active)
         values ($1,$2,$3,$4,true)
         on conflict (user_id) do update set active = true, reason = excluded.reason, blocked_by = excluded.blocked_by`,
        [id(), uid, text(data.note) || "Blocked after report review", staffId],
      );
      // Soft-ban on profile if column exists
      try {
        await q(
          `update profiles set banned = true where user_id = $1 or id = $1`,
          [uid],
        );
      } catch {
        /* column may vary */
      }
    }
    return { ok: true };
  
}


export async function adminResolveMonitorHitFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const staffId = requireUser(context);
    await requireStaff(staffId);
    await q(`update comment_monitor_hits set status = $2 where id = $1`, [
      text(data.id),
      data.status === "dismissed" ? "dismissed" : "reviewed",
    ]);
    return { ok: true };
  
}


export async function assertNotSiteBlocked(userId: string) {
  const rows = await q(
    `select reason from site_blocks where user_id = $1 and active = true limit 1`,
    [userId],
  );
  if (rows[0]) {
    throw new Error(
      "This account has been blocked by LedgerlinePress following a report of suspicious activity.",
    );
  }
}
