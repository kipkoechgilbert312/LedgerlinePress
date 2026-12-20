/**
 * Content Intelligence & Revival Engine
 * -------------------------------------
 * Classifies underexposed / evergreen content from real engagement signals,
 * proposes recovery actions with honest statuses, and supplies frequency-capped
 * rediscovery candidates for the mixed homepage / discover feeds.
 *
 * Never invents impressions, CTR or reading time. Missing metrics stay null/"n/a".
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
function id() {
  return randomBytes(12).toString("hex");
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

const STAFF = new Set(["admin", "super_admin", "editor"]);

async function requireStaff(context: any) {
  const userId = text(context?.userId || context?.user?.id);
  if (!userId) throw new Error("Sign in required");
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
  return userId;
}

export async function ensureContentIntelligenceSchema() {
  await q(`
    create table if not exists content_revival_campaigns (
      id text primary key,
      title text not null default '',
      objective text not null default '',
      status text not null default 'draft',
      created_by text,
      tenant_id text,
      started_at timestamptz,
      ended_at timestamptz,
      notes text not null default '',
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `).catch(() => null);
  await q(`
    create table if not exists content_revival_actions (
      id text primary key,
      campaign_id text,
      content_type text not null default 'article',
      content_id text not null,
      content_slug text not null default '',
      content_title text not null default '',
      classification text not null default 'underexposed',
      strategy text not null default 'homepage_rediscovery',
      label_key text not null default 'worth_revisiting',
      status text not null default 'proposed',
      evidence jsonb not null default '{}'::jsonb,
      proposal text not null default '',
      result_note text not null default '',
      error_detail text not null default '',
      approved_by text,
      executed_by text,
      baseline jsonb not null default '{}'::jsonb,
      measured jsonb not null default '{}'::jsonb,
      priority int not null default 5,
      frequency_cap int not null default 3,
      impressions_served int not null default 0,
      last_shown_at timestamptz,
      expires_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `).catch(() => null);
  await q(`create index if not exists cra_status_idx on content_revival_actions (status, priority, last_shown_at)`).catch(() => null);
  await q(`
    create table if not exists content_revival_events (
      id text primary key,
      action_id text not null,
      event_type text not null,
      detail text not null default '',
      actor_id text,
      created_at timestamptz not null default now()
    )
  `).catch(() => null);
  await q(`
    create table if not exists content_media_audit (
      id text primary key,
      content_type text not null default 'article',
      content_id text not null,
      field_name text not null default 'cover_url',
      media_url text not null default '',
      status text not null default 'unknown',
      http_status int,
      mime_type text not null default '',
      failure_reason text not null default '',
      suggested_url text not null default '',
      repaired_url text not null default '',
      repaired_by text,
      checked_at timestamptz not null default now()
    )
  `).catch(() => null);
  await q(`
    create table if not exists content_rediscovery_log (
      id text primary key,
      action_id text not null,
      placement text not null default '',
      viewer_key text not null default '',
      event_type text not null default 'impression',
      created_at timestamptz not null default now()
    )
  `).catch(() => null);
}

/** Reader-facing labels — understated, not promotional */
export const REVIVAL_LABELS: Record<string, string> = {
  worth_revisiting: "Worth revisiting",
  back_in_focus: "Back in focus",
  still_relevant: "Still relevant",
  readers_revisiting: "Readers are revisiting this",
  back_in_conversation: "Back in the conversation",
  important_to_revisit: "Important to revisit",
  evergreen_opportunity: "Still worth knowing",
  renewed_interest: "Renewed interest",
  editors_revisit: "Editor's revisit",
  archive_relevant: "From the archive, still relevant",
  underexposed: "Worth another look",
  search_recovery: "Back on the radar",
};

export type Classification =
  | "underexposed"
  | "evergreen_opportunity"
  | "engagement_recovery"
  | "search_recovery"
  | "needs_editorial"
  | "media_recovery"
  | "distribution_opportunity"
  | "declining_relevance";

function pickLabel(c: Classification, ageDays: number): string {
  if (c === "evergreen_opportunity") return ageDays > 120 ? "archive_relevant" : "still_relevant";
  if (c === "engagement_recovery") return "readers_revisiting";
  if (c === "search_recovery") return "search_recovery";
  if (c === "needs_editorial") return "editors_revisit";
  if (c === "distribution_opportunity") return "back_in_focus";
  if (c === "declining_relevance") return "worth_revisiting";
  return "underexposed";
}

function classifyArticle(row: {
  ageDays: number;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  category: string;
}): { classification: Classification; priority: number; proposal: string } {
  const eng = row.likes + row.comments * 2 + row.shares * 3;
  const evergreenCats = /career|education|health|finance|business|technology|guide|advice|how.?to/i;
  const isEvergreenTopic = evergreenCats.test(row.category) || evergreenCats.test(row.category);

  if (row.ageDays >= 45 && row.views < 30 && eng < 5) {
    return {
      classification: isEvergreenTopic ? "evergreen_opportunity" : "underexposed",
      priority: isEvergreenTopic ? 3 : 4,
      proposal: isEvergreenTopic
        ? "Evergreen topic with low lifetime exposure — candidate for controlled homepage rediscovery."
        : "Published content with very low observed engagement — underexposure candidate.",
    };
  }
  if (row.ageDays >= 21 && row.views > 0 && eng / Math.max(1, row.views) < 0.02 && row.views < 200) {
    return {
      classification: "engagement_recovery",
      priority: 4,
      proposal: "Some views but weak engagement ratio — consider headline/dek review and related-content placement.",
    };
  }
  if (row.ageDays >= 14 && row.views < 15) {
    return {
      classification: "distribution_opportunity",
      priority: 5,
      proposal: "Limited distribution window observed — eligible for fair mixed-feed rotation.",
    };
  }
  if (row.ageDays > 180 && isEvergreenTopic && row.views >= 50) {
    return {
      classification: "evergreen_opportunity",
      priority: 3,
      proposal: "Older evergreen piece with prior readers — soft rediscovery with “Still relevant” cue.",
    };
  }
  return {
    classification: "underexposed",
    priority: 6,
    proposal: "Monitor; not a strong revival candidate yet.",
  };
}

/**
 * Scan published articles and upsert proposed revival actions from real counters.
 * Batch/cursor-friendly — limit keeps Workers safe.
 */
export async function scanRevivalOpportunities(opts?: { limit?: number; minAgeDays?: number }) {
  await ensureContentIntelligenceSchema();
  const limit = Math.min(Math.max(num(opts?.limit) || 40, 1), 100);
  const minAge = Math.max(num(opts?.minAgeDays) || 14, 7);

  const rows = await q(
    `select a.id, a.slug, a.title, a.category,
            coalesce(a.views, a.view_count, 0)::int as views,
            coalesce(a.likes, a.like_count, 0)::int as likes,
            coalesce(a.comments_count, a.comment_count, 0)::int as comments,
            coalesce(a.shares, a.share_count, 0)::int as shares,
            coalesce(a.published_at, a.created_at) as published_at,
            extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/86400.0 as age_days
     from articles a
     where a.status in ('approved','published')
       and coalesce(a.published_at, a.created_at) < now() - ($1::text || ' days')::interval
     order by coalesce(a.published_at, a.created_at) asc
     limit $2`,
    [String(minAge), limit],
  ).catch(() => []);

  let proposed = 0;
  for (const r of rows) {
    const ageDays = Math.floor(num(r.age_days));
    const views = num(r.views);
    const likes = num(r.likes);
    const comments = num(r.comments);
    const shares = num(r.shares);
    const { classification, priority, proposal } = classifyArticle({
      ageDays,
      views,
      likes,
      comments,
      shares,
      category: text(r.category),
    });
    if (priority > 5 && classification === "underexposed" && views === 0 && ageDays < 30) continue;

    const labelKey = pickLabel(classification, ageDays);
    const evidence = {
      ageDays,
      views,
      likes,
      comments,
      shares,
      note: "Counters from articles table; feed impressions may be unavailable",
      viewsSource: "articles.views|view_count",
    };
    const baseline = { views, likes, comments, shares, capturedAt: new Date().toISOString() };

    const existing = await q(
      `select id, status from content_revival_actions
       where content_type = 'article' and content_id = $1
         and status in ('proposed','approved','queued','executing','completed')
       limit 1`,
      [text(r.id)],
    ).catch(() => []);
    if (existing[0]) continue;

    const aid = id();
    await q(
      `insert into content_revival_actions (
         id, content_type, content_id, content_slug, content_title,
         classification, strategy, label_key, status, evidence, proposal,
         baseline, priority, frequency_cap, expires_at
       ) values ($1,'article',$2,$3,$4,$5,'homepage_rediscovery',$6,'proposed',$7::jsonb,$8,$9::jsonb,$10,3, now() + interval '45 days')`,
      [
        aid,
        text(r.id),
        text(r.slug),
        text(r.title).slice(0, 240),
        classification,
        labelKey,
        JSON.stringify(evidence),
        proposal,
        JSON.stringify(baseline),
        priority,
      ],
    ).catch(() => null);
    await q(
      `insert into content_revival_events (id, action_id, event_type, detail) values ($1,$2,'proposed',$3)`,
      [id(), aid, proposal.slice(0, 400)],
    ).catch(() => null);
    proposed++;
  }
  return { scanned: rows.length, proposed };
}

/**
 * Active rediscovery cards for mixed feeds (frequency-capped).
 */
export async function getActiveRediscoveryItems(opts?: {
  placement?: string;
  limit?: number;
  viewerKey?: string;
}): Promise<
  {
    actionId: string;
    contentType: string;
    contentId: string;
    slug: string;
    title: string;
    labelKey: string;
    label: string;
    classification: string;
    priority: number;
  }[]
> {
  await ensureContentIntelligenceSchema();
  const limit = Math.min(Math.max(num(opts?.limit) || 6, 1), 12);
  const rows = await q(
    `select id, content_type, content_id, content_slug, content_title, label_key, classification, priority,
            frequency_cap, impressions_served, last_shown_at
     from content_revival_actions
     where status in ('approved','queued','completed')
       and strategy in ('homepage_rediscovery','related_rediscovery','evergreen_recovery')
       and (expires_at is null or expires_at > now())
       and impressions_served < frequency_cap * 40
     order by priority asc, last_shown_at nulls first, created_at asc
     limit $1`,
    [limit * 3],
  ).catch(() => []);

  const out: any[] = [];
  for (const r of rows) {
    if (out.length >= limit) break;
    out.push({
      actionId: text(r.id),
      contentType: text(r.content_type),
      contentId: text(r.content_id),
      slug: text(r.content_slug),
      title: text(r.content_title),
      labelKey: text(r.label_key),
      label: REVIVAL_LABELS[text(r.label_key)] || "Worth revisiting",
      classification: text(r.classification),
      priority: num(r.priority),
    });
  }
  return out;
}

export async function trackRediscoveryEvent(data: {
  actionId: string;
  placement: string;
  eventType: "impression" | "click";
  viewerKey?: string;
}) {
  await ensureContentIntelligenceSchema();
  const actionId = text(data.actionId);
  const viewer = text(data.viewerKey).slice(0, 80) || "anon";
  if (!actionId) return { ok: false };

  // Dedupe same viewer+action+type within 6 hours
  const recent = await q(
    `select 1 from content_rediscovery_log
     where action_id = $1 and viewer_key = $2 and event_type = $3
       and created_at > now() - interval '6 hours' limit 1`,
    [actionId, viewer, data.eventType],
  ).catch(() => []);
  if (recent[0]) return { ok: true, deduped: true };

  await q(
    `insert into content_rediscovery_log (id, action_id, placement, viewer_key, event_type)
     values ($1,$2,$3,$4,$5)`,
    [id(), actionId, text(data.placement).slice(0, 60), viewer, data.eventType],
  ).catch(() => null);

  if (data.eventType === "impression") {
    await q(
      `update content_revival_actions
       set impressions_served = impressions_served + 1,
           last_shown_at = now(),
           updated_at = now()
       where id = $1`,
      [actionId],
    ).catch(() => null);
  }
  return { ok: true };
}

export async function listRevivalActions(context: any, opts?: { status?: string; limit?: number }) {
  await requireStaff(context);
  await ensureContentIntelligenceSchema();
  const limit = Math.min(Math.max(num(opts?.limit) || 40, 1), 100);
  const status = text(opts?.status);
  const rows = await q(
    `select * from content_revival_actions
     where ($1 = '' or status = $1)
     order by priority asc, created_at desc
     limit $2`,
    [status, limit],
  ).catch(() => []);
  return rows.map(mapAction);
}

function mapAction(r: any) {
  let evidence: any = {};
  let baseline: any = {};
  let measured: any = {};
  try {
    evidence = typeof r.evidence === "string" ? JSON.parse(r.evidence) : r.evidence || {};
  } catch {
    /* */
  }
  try {
    baseline = typeof r.baseline === "string" ? JSON.parse(r.baseline) : r.baseline || {};
  } catch {
    /* */
  }
  try {
    measured = typeof r.measured === "string" ? JSON.parse(r.measured) : r.measured || {};
  } catch {
    /* */
  }
  return {
    id: text(r.id),
    campaignId: text(r.campaign_id),
    contentType: text(r.content_type),
    contentId: text(r.content_id),
    slug: text(r.content_slug),
    title: text(r.content_title),
    classification: text(r.classification),
    strategy: text(r.strategy),
    labelKey: text(r.label_key),
    label: REVIVAL_LABELS[text(r.label_key)] || text(r.label_key),
    status: text(r.status),
    proposal: text(r.proposal),
    resultNote: text(r.result_note),
    errorDetail: text(r.error_detail),
    priority: num(r.priority),
    frequencyCap: num(r.frequency_cap),
    impressionsServed: num(r.impressions_served),
    evidence,
    baseline,
    measured,
    createdAt: text(r.created_at),
    lastShownAt: text(r.last_shown_at),
  };
}

export async function transitionRevivalAction(
  data: { actionId: string; status: string; note?: string },
  context: any,
) {
  const userId = await requireStaff(context);
  await ensureContentIntelligenceSchema();
  const actionId = text(data.actionId);
  const status = text(data.status);
  const allowed = new Set([
    "proposed",
    "awaiting_approval",
    "approved",
    "queued",
    "executing",
    "completed",
    "failed",
    "rejected",
    "cancelled",
    "measured",
  ]);
  if (!allowed.has(status)) throw new Error("Invalid status");

  const rows = await q(`select * from content_revival_actions where id = $1 limit 1`, [actionId]);
  if (!rows[0]) throw new Error("Action not found");

  // Honest completion: approving rediscovery only queues distribution — does not claim published
  let resultNote = text(data.note);
  if (status === "approved" && text(rows[0].strategy).includes("rediscovery")) {
    resultNote =
      resultNote ||
      "Approved for controlled rediscovery in mixed feeds. Not yet shown to readers until frequency rules place it.";
  }
  if (status === "completed" && text(rows[0].strategy) === "social_caption") {
    resultNote = resultNote || "Caption generated for copy-ready use. Social publish requires channel integration.";
  }

  await q(
    `update content_revival_actions set
       status = $2,
       result_note = case when $3 <> '' then $3 else result_note end,
       approved_by = case when $2 in ('approved','queued') then $4 else approved_by end,
       executed_by = case when $2 in ('executing','completed','failed') then $4 else executed_by end,
       updated_at = now()
     where id = $1`,
    [actionId, status, resultNote, userId],
  );
  await q(
    `insert into content_revival_events (id, action_id, event_type, detail, actor_id)
     values ($1,$2,$3,$4,$5)`,
    [id(), actionId, status, resultNote.slice(0, 400), userId],
  );
  return { ok: true, status, resultNote };
}

export async function runIntelligenceOverview(context: any) {
  await requireStaff(context);
  await ensureContentIntelligenceSchema();
  const byStatus = await q(
    `select status, count(*)::int as n from content_revival_actions group by status order by n desc`,
  ).catch(() => []);
  const byClass = await q(
    `select classification, count(*)::int as n from content_revival_actions group by classification order by n desc`,
  ).catch(() => []);
  const mediaBroken = await q(
    `select count(*)::int as n from content_media_audit where status in ('broken','missing','timeout')`,
  ).catch(() => [{ n: 0 }]);
  const recent = await listRevivalActions(context, { limit: 12 });
  return {
    byStatus,
    byClass,
    brokenMedia: num(mediaBroken[0]?.n),
    recent,
    metricsHonesty:
      "Views/likes/comments come from article counters when present. Feed impressions and reading time are only shown when rediscovery_log or engagement events exist — never estimated.",
  };
}

/**
 * Lightweight media URL audit for a batch of article covers (no silent auto-repair).
 */
export async function auditArticleMedia(opts?: { limit?: number }) {
  await ensureContentIntelligenceSchema();
  const limit = Math.min(Math.max(num(opts?.limit) || 20, 1), 40);
  const rows = await q(
    `select id, slug, title, coalesce(cover_url, share_image, '') as media_url
     from articles
     where status in ('approved','published')
     order by coalesce(published_at, created_at) desc
     limit $1`,
    [limit],
  ).catch(() => []);

  let checked = 0;
  let broken = 0;
  for (const r of rows) {
    const url = text(r.media_url);
    let status = "missing";
    let httpStatus: number | null = null;
    let reason = "";
    if (!url) {
      status = "missing";
      reason = "No cover/share image URL";
      broken++;
    } else if (url.startsWith("/") || url.startsWith("data:")) {
      status = "local_or_data";
      reason = "Local or data URL — not HTTP-checked";
    } else if (url.startsWith("http")) {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch(url, { method: "HEAD", signal: ctrl.signal, redirect: "follow" }).catch(() =>
          fetch(url, { method: "GET", signal: ctrl.signal, redirect: "follow", headers: { Range: "bytes=0-0" } }),
        );
        clearTimeout(t);
        httpStatus = res?.status ?? null;
        if (res && res.ok) status = "ok";
        else {
          status = "broken";
          reason = `HTTP ${httpStatus || "error"}`;
          broken++;
        }
      } catch (e) {
        status = "timeout";
        reason = e instanceof Error ? e.message.slice(0, 120) : "fetch failed";
        broken++;
      }
    } else {
      status = "invalid";
      reason = "Unrecognized URL shape";
      broken++;
    }
    await q(
      `insert into content_media_audit (id, content_type, content_id, field_name, media_url, status, http_status, failure_reason, checked_at)
       values ($1,'article',$2,'cover_url',$3,$4,$5,$6,now())
       on conflict do nothing`,
      [id(), text(r.id), url.slice(0, 800), status, httpStatus, reason.slice(0, 200)],
    ).catch(async () => {
      await q(
        `update content_media_audit set status=$3, http_status=$4, failure_reason=$5, media_url=$6, checked_at=now()
         where content_type='article' and content_id=$1 and field_name='cover_url'`,
        [text(r.id), , status, httpStatus, reason.slice(0, 200), url.slice(0, 800)],
      ).catch(() => null);
    });
    checked++;
  }
  return { checked, broken };
}

export async function listMediaAudit(context: any, opts?: { limit?: number }) {
  await requireStaff(context);
  await ensureContentIntelligenceSchema();
  const limit = Math.min(Math.max(num(opts?.limit) || 40, 1), 100);
  return q(
    `select * from content_media_audit order by checked_at desc limit $1`,
    [limit],
  ).catch(() => []);
}

/** Generate copy-ready social captions — does NOT publish */
export async function generateSocialCaptions(actionId: string, context: any) {
  const userId = await requireStaff(context);
  await ensureContentIntelligenceSchema();
  const rows = await q(`select * from content_revival_actions where id = $1 limit 1`, [text(actionId)]);
  const a = rows[0];
  if (!a) throw new Error("Action not found");
  const title = text(a.content_title);
  const label = REVIVAL_LABELS[text(a.label_key)] || "Worth revisiting";
  const captions = {
    facebook: `${label}: ${title}\n\nRead more on LedgerlinePress.`,
    x: `${label}: ${title}`,
    linkedin: `${label}\n\n${title}\n\nContext and reporting on LedgerlinePress.`,
    whatsapp: `${label} — ${title}`,
  };
  await q(
    `update content_revival_actions set
       status = 'completed',
       strategy = 'social_caption',
       result_note = $2,
       executed_by = $3,
       updated_at = now()
     where id = $1`,
    [
      text(actionId),
      "Completed: caption generated for copy-ready use. Not published to any network (no channel integration invoked).",
      userId,
    ],
  );
  await q(
    `insert into content_revival_events (id, action_id, event_type, detail, actor_id)
     values ($1,$2,'completed',$3,$4)`,
    [id(), text(actionId), "Social captions generated only", userId],
  );
  return { captions, published: false };
}
