/** Server-only: read sessions, heartbeats, qualification and per-article read statistics. */
import { createHash, randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import {
  initialState,
  applyBeat,
  startFraudReasons,
  isGenuine,
  HEARTBEAT_SECONDS,
  type SessionState,
} from "./read-tracking";
import { registerPaidView } from "./paid-views";

const salt = () => (typeof process !== "undefined" && process.env.READ_TRACKING_SALT) || "ll-read-tracking";
const ipHash = (ip: string) => createHash("sha256").update(`${salt()}:${ip}`).digest("hex").slice(0, 32);
const text = (v: unknown) => (v == null ? "" : String(v));

export function ipFromRequest(request: Request | undefined): string {
  const h = request?.headers;
  if (!h) return "";
  const cf = (h.get("cf-connecting-ip") || "").trim();
  if (cf) return cf;
  const xff = (h.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  return xff[xff.length - 1] || "";
}

export function isProxyRequest(request: Request | undefined): boolean {
  const h = request?.headers;
  if (!h) return false;
  return Boolean(h.get("via") || h.get("forwarded"));
}

export async function startReadSession(input: {
  articleId: string;
  visitorKey: string;
  ip: string;
  userId: string;
  isProxy: boolean;
  jsEnabled: boolean;
}) {
  const sql = await getSql();
  const art = await sql.query(`select status from articles where id = $1 limit 1`, [input.articleId]);
  if (!art[0] || text((art[0] as any).status) !== "approved") return { ok: false, message: "Article not readable." };

  const today = await sql.query(
    `select count(*)::int as n from article_read_sessions
     where visitor_key = $1 and article_id = $2 and started_at > now() - interval '1 day'`,
    [input.visitorKey, input.articleId],
  );
  const burst = await sql.query(
    `select count(*)::int as n from article_read_sessions
     where ip_hash = $1 and started_at > now() - interval '10 minutes'`,
    [ipHash(input.ip)],
  );
  const reasons = startFraudReasons({
    sessionsTodayForVisitorArticle: Number((today[0] as any)?.n) || 0,
    sessionsIn10MinForIp: Number((burst[0] as any)?.n) || 0,
    isProxy: input.isProxy,
    jsEnabled: input.jsEnabled,
  });
  const id = randomBytes(12).toString("hex");
  await sql.query(
    `insert into article_read_sessions (id, article_id, visitor_key, user_id, ip_hash, flagged)
     values ($1, $2, $3, $4, $5, $6)`,
    [id, input.articleId, input.visitorKey, input.userId, ipHash(input.ip), reasons.join(",")],
  );
  return { ok: true, sessionId: id, heartbeatSeconds: HEARTBEAT_SECONDS };
}

/** One heartbeat. Time is measured on the server; the client only reports visibility, focus and scroll. */
export async function recordHeartbeat(input: {
  sessionId: string;
  visitorKey: string;
  ip: string;
  visible: boolean;
  focused: boolean;
  scrollPct: number;
}) {
  const sql = await getSql();
  const rows = await sql.query(
    `select s.*, a.published_at, a.created_at as article_created_at from article_read_sessions s
     join articles a on a.id = s.article_id
     where s.id = $1 and s.visitor_key = $2 limit 1`,
    [input.sessionId, input.visitorKey],
  );
  const row: any = rows[0];
  if (!row) return { ok: false, message: "Unknown reading session." };

  const prev: SessionState = {
    activeSeconds: Number(row.active_seconds) || 0,
    maxScrollPct: Number(row.max_scroll_pct) || 0,
    heartbeats: Number(row.heartbeats) || 0,
    lastSeenMs: new Date(row.last_seen_at).getTime(),
    qualified: row.qualified === true,
    completed: row.completed === true,
    flagged: text(row.flagged),
  };
  const minQualify = 15;
  const { state, notes } = applyBeat(
    prev,
    { nowMs: Date.now(), visible: input.visible, focused: input.focused, scrollPct: input.scrollPct },
    { minQualifySeconds: minQualify },
  );

  let paid = row.paid_view_registered === true;
  const newlyQualified = !prev.qualified && isGenuine(state);
  if (newlyQualified && !paid) {
    const res = await registerPaidView({
      articleId: text(row.article_id),
      visitorKey: input.visitorKey,
      ip: input.ip,
      dwellSeconds: state.activeSeconds,
      jsEnabled: true,
      cookiesEnabled: true,
      adblockDetected: false,
      isProxy: false,
    }).catch(() => ({ ok: false, message: "" }));
    paid = res.ok === true;
  }

  await sql.query(
    `update article_read_sessions set last_seen_at = now(), active_seconds = $2, max_scroll_pct = $3,
       heartbeats = $4, qualified = $5, completed = $6, flagged = $7, paid_view_registered = $8
     where id = $1`,
    [input.sessionId, state.activeSeconds, state.maxScrollPct, state.heartbeats, state.qualified, state.completed, state.flagged, paid],
  );
  return {
    ok: true,
    activeSeconds: state.activeSeconds,
    qualified: state.qualified,
    completed: state.completed,
    notes,
  };
}

/** Per-article reading statistics. Counts genuine sessions only. */
export async function articleReadStats(articleId: string) {
  const sql = await getSql();
  const rows = await sql.query(
    `select
       count(*)::int as sessions,
       count(*) filter (where qualified and flagged = '')::int as qualified_reads,
       count(distinct visitor_key) filter (where qualified and flagged = '')::int as unique_readers,
       count(*) filter (where completed and flagged = '')::int as completions,
       coalesce(round(avg(active_seconds) filter (where qualified and flagged = '')), 0)::int as avg_seconds,
       count(*) filter (where flagged <> '')::int as flagged_sessions
     from article_read_sessions where article_id = $1`,
    [articleId],
  );
  const r: any = rows[0] || {};
  const qualified = Number(r.qualified_reads) || 0;
  const completions = Number(r.completions) || 0;
  return {
    sessions: Number(r.sessions) || 0,
    qualifiedReads: qualified,
    uniqueReaders: Number(r.unique_readers) || 0,
    completions,
    completionRate: qualified ? Math.round((completions / qualified) * 100) : 0,
    avgReadSeconds: Number(r.avg_seconds) || 0,
    flaggedSessions: Number(r.flagged_sessions) || 0,
  };
}
