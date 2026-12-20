/**
 * Features 56–95 + Quality & Revenue Control Plane.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { randomBytes } from "node:crypto";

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

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

async function requireUserId(context: unknown): Promise<string> {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

async function requireAdmin(context: unknown): Promise<string> {
  const userId = await requireUserId(context);
  const rows = await q<{ role: string }>(
    `select coalesce(role, '') as role from profiles where user_id = $1 or id = $1 limit 1`,
    [userId],
  );
  if (!["admin", "super_admin"].includes(text(rows[0]?.role))) throw new Error("Admin only");
  return userId;
}

// ── 56 Entity aliases ───────────────────────────────────────────────────
export const addEntityAliasFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { entityId: string; alias: string; languageCode?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into search_entity_aliases (entity_id, alias, language_code) values ($1,$2,$3)
       on conflict (entity_id, alias, language_code) do nothing`,
      [text(data.entityId), clean(text(data.alias), 120), clean(text(data.languageCode) || "en", 10)],
    );
    return { ok: true };
  });

// ── 57 Translations ─────────────────────────────────────────────────────
export const upsertTranslationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      entityType: string;
      entityId: string;
      languageCode: string;
      title?: string;
      summary?: string;
      body?: string;
      slug?: string;
      status?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into content_translations (entity_type, entity_id, language_code, title, summary, body, slug, status, updated_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8, now())
       on conflict (entity_type, entity_id, language_code) do update set
         title = excluded.title, summary = excluded.summary, body = excluded.body,
         slug = excluded.slug, status = excluded.status, updated_at = now()`,
      [
        clean(text(data.entityType), 40),
        text(data.entityId),
        clean(text(data.languageCode), 10),
        clean(text(data.title), 200),
        clean(text(data.summary), 500),
        text(data.body || "").slice(0, 50000),
        clean(text(data.slug), 120),
        ["draft", "published"].includes(text(data.status)) ? text(data.status) : "draft",
      ],
    );
    return { ok: true };
  });

export const getTranslationFn = createServerFn({ method: "GET" })
  .validator((d: { entityType: string; entityId: string; languageCode: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(
      `select * from content_translations where entity_type = $1 and entity_id = $2 and language_code = $3 and status = 'published'`,
      [text(data.entityType), text(data.entityId), text(data.languageCode)],
    );
    return rows[0] || null;
  });

// ── 58 Media SEO ────────────────────────────────────────────────────────
export const registerMediaSeoFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      entityType?: string;
      entityId?: string;
      mediaType?: string;
      url: string;
      altText?: string;
      caption?: string;
      width?: number;
      height?: number;
      durationSec?: number;
      thumbnailUrl?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireUserId(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into media_seo_assets
         (id, entity_type, entity_id, media_type, url, alt_text, caption, width, height, duration_sec, thumbnail_url)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        id,
        clean(text(data.entityType), 40),
        clean(text(data.entityId), 64),
        clean(text(data.mediaType) || "image", 20),
        clean(text(data.url), 500),
        clean(text(data.altText), 300),
        clean(text(data.caption), 500),
        num(data.width),
        num(data.height),
        num(data.durationSec),
        clean(text(data.thumbnailUrl), 500),
      ],
    );
    return { id };
  });

export async function imageSitemapXml(origin: string): Promise<string> {
  const o = origin.replace(/\/$/, "");
  let rows: { url: string; path: string; alt_text: string; caption: string }[] = [];
  try {
    rows = await q<{ url: string; path: string; alt_text: string; caption: string }>(
      `select m.url, coalesce(m.entity_id, '') as path, m.alt_text, m.caption
       from media_seo_assets m where m.media_type = 'image' and m.include_in_sitemap = true
       order by m.created_at desc limit 5000`,
    );
  } catch {
    rows = [];
  }
  // Fallback: approved story covers so image sitemap is never empty for publishers
  if (!rows.length) {
    try {
      const covers = await q<{ url: string; path: string; alt_text: string }>(
        `select coalesce(nullif(a.cover_url,''), '') as url,
                '/story/' || a.slug as path,
                coalesce(a.title, '') as alt_text
         from articles a
         where a.status = 'approved'
           and coalesce(a.cover_url, '') <> ''
           and coalesce(a.seo_indexable, true) = true
         order by coalesce(a.published_at, a.created_at) desc
         limit 2000`,
      );
      rows = covers.map((c) => ({
        url: text(c.url),
        path: text(c.path),
        alt_text: text(c.alt_text),
        caption: "",
      }));
    } catch {
      /* articles table shape may differ in some envs */
    }
  }
  const body = rows
    .filter((r) => text(r.url))
    .map((r) => {
      const loc = text(r.path).startsWith("http") ? text(r.path) : `${o}${text(r.path) || "/"}`;
      const img = text(r.url).startsWith("http")
        ? text(r.url)
        : `${o}${text(r.url).startsWith("/") ? "" : "/"}${text(r.url)}`;
      return `  <url><loc>${loc}</loc><image:image><image:loc>${img}</image:loc>${
        r.alt_text ? `<image:title>${escapeXml(text(r.alt_text))}</image:title>` : ""
      }</image:image></url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`;
}
function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ── 59 RUM ──────────────────────────────────────────────────────────────
export const recordRumMetricFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      path: string;
      template?: string;
      device?: string;
      region?: string;
      lcpMs?: number;
      clsMilli?: number;
      inpMs?: number;
      ttfbMs?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    await q(
      `insert into rum_metrics (path, template, device, region, lcp_ms, cls_milli, inp_ms, ttfb_ms)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        clean(text(data.path), 300),
        clean(text(data.template), 80),
        clean(text(data.device) || "unknown", 40),
        clean(text(data.region), 40),
        num(data.lcpMs),
        num(data.clsMilli),
        num(data.inpMs),
        num(data.ttfbMs),
      ],
    );
    // Alert if LCP very high
    if (num(data.lcpMs) > 4000) {
      await q(
        `insert into rum_alerts (path_prefix, metric, threshold, observed) values ($1,'lcp',4000,$2)`,
        [clean(text(data.path), 100), num(data.lcpMs)],
      ).catch(() => {});
    }
    return { ok: true };
  });

export const rumReportFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const byPath = await q(
      `select path, avg(lcp_ms)::int as avg_lcp, avg(cls_milli)::int as avg_cls, count(*)::int as samples
       from rum_metrics where created_at > now() - interval '7 days'
       group by path order by avg_lcp desc limit 50`,
    );
    const alerts = await q(`select * from rum_alerts where status = 'open' order by created_at desc limit 20`);
    return { byPath, alerts };
  });

// ── 60 SEO change impact ────────────────────────────────────────────────
export const recordSeoChangeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { changeType: string; reference?: string; summary?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into seo_change_events (id, change_type, reference, summary) values ($1,$2,$3,$4)`,
      [id, clean(text(data.changeType), 40), clean(text(data.reference), 120), clean(text(data.summary), 500)],
    );
    return { id };
  });

// ── 61 Snippet quality ──────────────────────────────────────────────────
export const upsertSnippetQualityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      url: string;
      title?: string;
      metaDescription?: string;
      impressions?: number;
      clicks?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const impressions = num(data.impressions);
    const clicks = num(data.clicks);
    const ctr = impressions > 0 ? clicks / impressions : 0;
    const issues: string[] = [];
    if (!text(data.title) || text(data.title).length < 10) issues.push("weak_title");
    if (!text(data.metaDescription) || text(data.metaDescription).length < 40) issues.push("weak_description");
    if (impressions > 100 && ctr < 0.02) issues.push("low_ctr");
    await q(
      `insert into snippet_quality (url, title, meta_description, impressions, clicks, ctr, issues_json, updated_at)
       values ($1,$2,$3,$4,$5,$6,$7, now())
       on conflict (url) do update set
         title = excluded.title, meta_description = excluded.meta_description,
         impressions = excluded.impressions, clicks = excluded.clicks, ctr = excluded.ctr,
         issues_json = excluded.issues_json, updated_at = now()`,
      [
        clean(text(data.url), 500),
        clean(text(data.title), 200),
        clean(text(data.metaDescription), 400),
        impressions,
        clicks,
        ctr,
        JSON.stringify(issues),
      ],
    );
    return { issues, ctr };
  });

export const listWeakSnippetsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select * from snippet_quality where issues_json <> '[]' order by impressions desc limit 100`,
    );
  });

// ── 62 Redirects ────────────────────────────────────────────────────────
export const upsertRedirectFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { fromPath: string; toPath: string; statusCode?: number }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const from = clean(text(data.fromPath), 300);
    const to = clean(text(data.toPath), 300);
    if (from === to) throw new Error("from and to must differ");
    await q(
      `insert into redirect_map (from_path, to_path, status_code) values ($1,$2,$3)
       on conflict (from_path) do update set to_path = excluded.to_path, status_code = excluded.status_code, enabled = true`,
      [from, to, num(data.statusCode) || 301],
    );
    // Chain detection (one hop)
    const next = await q(`select to_path from redirect_map where from_path = $1 and enabled = true`, [to]);
    if (next[0]) {
      await q(
        `insert into redirect_chain_alerts (start_path, chain_json) values ($1,$2)`,
        [from, JSON.stringify([from, to, text(next[0].to_path)])],
      );
    }
    return { ok: true };
  });

export const resolveRedirectFn = createServerFn({ method: "GET" })
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(
      `select to_path, status_code from redirect_map where from_path = $1 and enabled = true limit 1`,
      [clean(text(data.path), 300)],
    );
    if (!rows[0]) return null;
    await q(`update redirect_map set hits = hits + 1 where from_path = $1`, [clean(text(data.path), 300)]).catch(
      () => {},
    );
    return { to: text(rows[0].to_path), statusCode: num(rows[0].status_code) || 301 };
  });

// ── 63 Search index sync ────────────────────────────────────────────────
export async function enqueueSearchIndexSync(entityType: string, entityId: string, action = "upsert") {
  try {
    await q(
      `insert into search_index_sync_queue (entity_type, entity_id, action) values ($1,$2,$3)`,
      [entityType, entityId, action],
    );
  } catch {
    /* */
  }
}

export const processSearchIndexSyncFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const rows = await q(
      `select * from search_index_sync_queue where status = 'pending' order by created_at limit 50`,
    );
    let done = 0;
    for (const row of rows) {
      try {
        // Recompute FTS / quality for services
        if (text(row.entity_type) === "service" && text(row.action) === "upsert") {
          await q(
            `update provider_services set updated_at = now() where id = $1`,
            [text(row.entity_id)],
          ).catch(() => {});
        }
        await q(
          `update search_index_sync_queue set status = 'done', processed_at = now() where id = $1`,
          [text(row.id)],
        );
        done++;
      } catch (e) {
        await q(
          `update search_index_sync_queue set attempts = attempts + 1, last_error = $2, status = 'failed' where id = $1`,
          [text(row.id), text((e as Error)?.message).slice(0, 300)],
        );
      }
    }
    return { processed: done };
  });

// ── 64 ads.txt auditor ──────────────────────────────────────────────────
export const auditAdsTxtFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { adsTxt } = await import("@/lib/news/store.server");
    const body = await adsTxt();
    const lines = body.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    const issues: string[] = [];
    let valid = 0;
    for (const line of lines) {
      const parts = line.split(",").map((p) => p.trim());
      if (parts.length >= 3 && /^(DIRECT|RESELLER)$/i.test(parts[2] || "")) valid++;
      else issues.push(`malformed: ${line.slice(0, 80)}`);
    }
    if (!lines.some((l) => /google\.com/i.test(l))) issues.push("no_google_seller_line");
    await q(
      `insert into ads_txt_audit_log (line_count, valid_lines, issues_json) values ($1,$2,$3)`,
      [lines.length, valid, JSON.stringify(issues)],
    );
    return { lineCount: lines.length, validLines: valid, issues };
  });

// ── 65–67 schain, consent, GPP ───────────────────────────────────────────
export const saveSchainFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { asi: string; sid: string; hp?: number }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(8).toString("hex");
    await q(`insert into schain_config (id, asi, sid, hp) values ($1,$2,$3,$4)`, [
      id,
      clean(text(data.asi), 80),
      clean(text(data.sid), 80),
      data.hp === 0 ? 0 : 1,
    ]);
    return { id };
  });

export const recordConsentTestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { testName: string; passed: boolean; detail?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into consent_signal_tests (test_name, passed, detail) values ($1,$2,$3)`,
      [clean(text(data.testName), 80), !!data.passed, clean(text(data.detail), 300)],
    );
    return { ok: true };
  });

export const setGppSignalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { region: string; signal: string; enabled?: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into gpp_signals (region, signal, enabled) values ($1,$2,$3)`,
      [clean(text(data.region), 40), clean(text(data.signal), 200), data.enabled !== false],
    );
    return { ok: true };
  });

// ── 68–72 inventory, fill, rules, layout, discrepancy ───────────────────
export const scoreAdInventoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      placement: string;
      viewability?: number;
      ivtRisk?: number;
      suitability?: number;
      performance?: number;
      policy?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const scores = {
      viewability: num(data.viewability) || 50,
      ivt: num(data.ivtRisk) || 20,
      suitability: num(data.suitability) || 80,
      performance: num(data.performance) || 70,
      policy: num(data.policy) || 80,
    };
    const composite = Math.round(
      scores.viewability * 0.25 +
        (100 - scores.ivt) * 0.2 +
        scores.suitability * 0.2 +
        scores.performance * 0.15 +
        scores.policy * 0.2,
    );
    await q(
      `insert into ad_inventory_scores (placement, viewability_score, ivt_risk, suitability, performance, policy, composite, updated_at)
       values ($1,$2,$3,$4,$5,$6,$7, now())
       on conflict (placement) do update set
         viewability_score = excluded.viewability_score, ivt_risk = excluded.ivt_risk,
         suitability = excluded.suitability, performance = excluded.performance,
         policy = excluded.policy, composite = excluded.composite, updated_at = now()`,
      [clean(text(data.placement), 40), scores.viewability, scores.ivt, scores.suitability, scores.performance, scores.policy, composite],
    );
    return { composite };
  });

export const recordAdFillFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      placement: string;
      eligible?: number;
      requests?: number;
      filled?: number;
      rendered?: number;
      viewable?: number;
      revenueCents?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    await q(
      `insert into ad_fill_diagnostics (day, placement, eligible, requests, filled, rendered, viewable, revenue_cents)
       values (current_date, $1, $2, $3, $4, $5, $6, $7)
       on conflict (day, placement) do update set
         eligible = ad_fill_diagnostics.eligible + excluded.eligible,
         requests = ad_fill_diagnostics.requests + excluded.requests,
         filled = ad_fill_diagnostics.filled + excluded.filled,
         rendered = ad_fill_diagnostics.rendered + excluded.rendered,
         viewable = ad_fill_diagnostics.viewable + excluded.viewable,
         revenue_cents = ad_fill_diagnostics.revenue_cents + excluded.revenue_cents`,
      [
        clean(text(data.placement), 40),
        num(data.eligible),
        num(data.requests),
        num(data.filled),
        num(data.rendered),
        num(data.viewable),
        num(data.revenueCents),
      ],
    );
    return { ok: true };
  });

export const setPartnerInventoryRuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { partnerKey: string; pathPrefix: string; allow: boolean; reason?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(8).toString("hex");
    await q(
      `insert into partner_inventory_rules (id, partner_key, path_prefix, allow, reason) values ($1,$2,$3,$4,$5)`,
      [
        id,
        clean(text(data.partnerKey), 40),
        clean(text(data.pathPrefix), 120),
        !!data.allow,
        clean(text(data.reason), 200),
      ],
    );
    return { id };
  });

export const reportAdLayoutIncidentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { placement?: string; issueType: string; detail?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireUserId(context);
    const id = randomBytes(8).toString("hex");
    await q(
      `insert into ad_layout_incidents (id, placement, issue_type, detail) values ($1,$2,$3,$4)`,
      [id, clean(text(data.placement), 40), clean(text(data.issueType), 40), clean(text(data.detail), 300)],
    );
    return { id };
  });

export const recordAdRevenueDiscrepancyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      partner: string;
      periodStart: string;
      periodEnd: string;
      internalCents: number;
      partnerCents: number;
      notes?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const diff = num(data.partnerCents) - num(data.internalCents);
    const id = randomBytes(8).toString("hex");
    await q(
      `insert into ad_revenue_discrepancies
         (id, partner, period_start, period_end, internal_cents, partner_cents, diff_cents, notes)
       values ($1,$2,$3::date,$4::date,$5,$6,$7,$8)`,
      [
        id,
        clean(text(data.partner), 40),
        text(data.periodStart).slice(0, 10),
        text(data.periodEnd).slice(0, 10),
        num(data.internalCents),
        num(data.partnerCents),
        diff,
        clean(text(data.notes), 500),
      ],
    );
    return { id, diffCents: diff };
  });

// ── 75 Ad incident response ─────────────────────────────────────────────
export const adIncidentActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { incidentId?: string; action: string; target: string }) => d)
  .handler(async ({ data, context }) => {
    const adminId = await requireAdmin(context);
    const action = clean(text(data.action), 40);
    if (!["disable_tag", "stop_campaign", "quarantine_placement"].includes(action)) {
      throw new Error("Invalid action");
    }
    const id = randomBytes(8).toString("hex");
    await q(
      `insert into ad_incident_actions (id, incident_id, action, target, actor_id) values ($1,$2,$3,$4,$5)`,
      [id, clean(text(data.incidentId), 64), action, clean(text(data.target), 120), adminId],
    );
    if (action === "stop_campaign") {
      await q(`update ad_campaigns set status = 'paused' where id = $1`, [text(data.target)]).catch(() => {});
    }
    if (action === "quarantine_placement") {
      await q(
        `update ad_layout_incidents set status = 'mitigated' where placement = $1 and status = 'open'`,
        [text(data.target)],
      ).catch(() => {});
    }
    return { id, action };
  });

// ── 76–85 Earnings / finance advanced ───────────────────────────────────
export const simulateEarningsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { views?: number; shares?: number; rateCents?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const views = num(data.views);
    const shares = num(data.shares);
    const rate = num(data.rateCents) || 50;
    const projected = views * rate + shares * rate * 2;
    const id = randomBytes(8).toString("hex");
    await q(
      `insert into earnings_simulations (id, user_id, activity_json, projected_cents, rules_snapshot_json)
       values ($1,$2,$3,$4,$5)`,
      [id, userId, JSON.stringify({ views, shares, rate }), projected, JSON.stringify({ rate })],
    );
    return { id, projectedCents: projected, note: "Simulation only — not a credit" };
  });

export const openEarningsDisputeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { creditRef?: string; amountCents?: number; reason: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into earnings_disputes (id, user_id, credit_ref, amount_cents, reason) values ($1,$2,$3,$4,$5)`,
      [
        id,
        userId,
        clean(text(data.creditRef), 64),
        Math.max(0, num(data.amountCents)),
        clean(text(data.reason), 500),
      ],
    );
    return { id };
  });

export const decideEarningsDisputeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const adminId = await requireAdmin(context);
    const status = clean(text(data.status), 20);
    if (!["upheld", "denied"].includes(status)) throw new Error("Invalid status");
    await q(
      `update earnings_disputes set status = $2, decision_note = $3, decided_by = $4, updated_at = now() where id = $1`,
      [text(data.id), status, clean(text(data.note), 500), adminId],
    );
    return { ok: true };
  });

export const forecastEarningsLiabilityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    let pending = 0;
    try {
      const r = await q<{ s: number }>(`select coalesce(sum(pending_cents),0)::int as s from user_wallets`);
      pending = num(r[0]?.s);
    } catch {
      pending = 0;
    }
    let available = 0;
    try {
      const r = await q<{ s: number }>(`select coalesce(sum(available_cents),0)::int as s from user_wallets`);
      available = num(r[0]?.s);
    } catch {
      available = 0;
    }
    await q(
      `insert into earnings_liability_forecast (day, pending_cents, expected_payout_cents, reserved_cents)
       values (current_date, $1, $2, 0)
       on conflict (day) do update set pending_cents = excluded.pending_cents, expected_payout_cents = excluded.expected_payout_cents`,
      [pending, available],
    );
    return { pendingCents: pending, expectedPayoutCents: available };
  });

export const upsertCohortProfitFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      cohortKey: string;
      periodMonth: string;
      revenueCents?: number;
      cacCents?: number;
      payoutCents?: number;
      retainedUsers?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into cohort_profitability (cohort_key, period_month, revenue_cents, cac_cents, payout_cents, retained_users)
       values ($1, $2::date, $3, $4, $5, $6)
       on conflict (cohort_key, period_month) do update set
         revenue_cents = excluded.revenue_cents, cac_cents = excluded.cac_cents,
         payout_cents = excluded.payout_cents, retained_users = excluded.retained_users`,
      [
        clean(text(data.cohortKey), 80),
        text(data.periodMonth).slice(0, 10),
        num(data.revenueCents),
        num(data.cacCents),
        num(data.payoutCents),
        num(data.retainedUsers),
      ],
    );
    return { ok: true };
  });

export const upsertRevenueRecognitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      periodMonth: string;
      cashReceivedCents?: number;
      revenueEarnedCents?: number;
      deferredCents?: number;
      refundsCents?: number;
      payableCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into revenue_recognition
         (period_month, cash_received_cents, revenue_earned_cents, deferred_cents, refunds_cents, payable_cents)
       values ($1::date, $2, $3, $4, $5, $6)
       on conflict (period_month) do update set
         cash_received_cents = excluded.cash_received_cents,
         revenue_earned_cents = excluded.revenue_earned_cents,
         deferred_cents = excluded.deferred_cents,
         refunds_cents = excluded.refunds_cents,
         payable_cents = excluded.payable_cents`,
      [
        text(data.periodMonth).slice(0, 10),
        num(data.cashReceivedCents),
        num(data.revenueEarnedCents),
        num(data.deferredCents),
        num(data.refundsCents),
        num(data.payableCents),
      ],
    );
    return { ok: true };
  });

export const setFxRateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { currency: string; rateToKes: number; asOf?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into fx_rates (currency, rate_to_kes, as_of) values ($1,$2, coalesce($3::date, current_date))
       on conflict (currency, as_of) do update set rate_to_kes = excluded.rate_to_kes`,
      [clean(text(data.currency), 10).toUpperCase(), num(data.rateToKes), text(data.asOf).slice(0, 10) || null],
    );
    return { ok: true };
  });

export const versionCommissionRuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { ruleId: string; rateBps: number }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const prev = await q<{ v: number }>(
      `select coalesce(max(version),0)::int as v from commission_rule_versions where rule_id = $1`,
      [text(data.ruleId)],
    );
    const version = num(prev[0]?.v) + 1;
    const id = randomBytes(8).toString("hex");
    await q(
      `insert into commission_rule_versions (id, rule_id, version, rate_bps, snapshot_json)
       values ($1,$2,$3,$4,$5)`,
      [id, text(data.ruleId), version, num(data.rateBps), JSON.stringify({ rateBps: num(data.rateBps) })],
    );
    await q(`update commission_rules set rate_bps = $2 where id = $1`, [text(data.ruleId), num(data.rateBps)]).catch(
      () => {},
    );
    return { id, version };
  });

export const runFinancialCloseFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { periodMonth: string }) => d)
  .handler(async ({ data, context }) => {
    const adminId = await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    const discrepancies: string[] = [];
    try {
      const open = await q<{ c: number }>(
        `select count(*)::int as c from payment_reconciliations where match_status <> 'matched' and created_at > date_trunc('month', $1::date)`,
        [text(data.periodMonth).slice(0, 10)],
      );
      if (num(open[0]?.c) > 0) discrepancies.push(`${num(open[0]?.c)} unmatched reconciliations`);
    } catch {
      /* */
    }
    await q(
      `insert into financial_close_runs (id, period_month, status, discrepancies_json, approved_by, closed_at)
       values ($1, $2::date, $3, $4, $5, case when $3 = 'closed' then now() else null end)`,
      [
        id,
        text(data.periodMonth).slice(0, 10),
        discrepancies.length ? "reviewed" : "closed",
        JSON.stringify(discrepancies),
        adminId,
      ],
    );
    return { id, discrepancies, status: discrepancies.length ? "reviewed" : "closed" };
  });

export const holdProviderReserveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; amountCents: number; reason: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into provider_reserves (id, user_id, amount_cents, reason, status) values ($1,$2,$3,$4,'held')`,
      [id, text(data.userId), Math.max(0, num(data.amountCents)), clean(text(data.reason), 300)],
    );
    return { id };
  });

export const requestDualApprovalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { actionType: string; payload?: Record<string, any> }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into dual_approvals (id, action_type, payload_json, requested_by, status)
       values ($1,$2,$3,$4,'pending')`,
      [id, clean(text(data.actionType), 60), JSON.stringify(data.payload || {}), userId],
    );
    return { id, status: "pending" };
  });

export const decideDualApprovalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; approve: boolean }) => d)
  .handler(async ({ data, context }) => {
    const adminId = await requireAdmin(context);
    const rows = await q(`select * from dual_approvals where id = $1`, [text(data.id)]);
    const row = rows[0];
    if (!row) throw new Error("Not found");
    if (text(row.requested_by) === adminId) throw new Error("Requester cannot approve their own action");
    await q(
      `update dual_approvals set status = $2, approved_by = $3, decided_at = now() where id = $1`,
      [text(data.id), data.approve ? "approved" : "rejected", adminId],
    );
    return { ok: true, status: data.approve ? "approved" : "rejected" };
  });

// ── 86–95 Growth / UX ───────────────────────────────────────────────────
export const createPersonalizationExperimentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { name: string; surface?: string; variants?: unknown[]; guardrails?: Record<string, any> }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into personalization_experiments (id, name, surface, variants_json, guardrails_json)
       values ($1,$2,$3,$4,$5)`,
      [
        id,
        clean(text(data.name), 120),
        clean(text(data.surface) || "homepage", 40),
        JSON.stringify(data.variants || []),
        JSON.stringify(data.guardrails || {}),
      ],
    );
    return { id };
  });

export const saveNotificationPrefsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      emailEnabled?: boolean;
      pushEnabled?: boolean;
      inappEnabled?: boolean;
      topics?: Record<string, boolean>;
      frequency?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    await q(
      `insert into notification_preferences (user_id, email_enabled, push_enabled, inapp_enabled, topics_json, frequency, updated_at)
       values ($1,$2,$3,$4,$5,$6, now())
       on conflict (user_id) do update set
         email_enabled = excluded.email_enabled, push_enabled = excluded.push_enabled,
         inapp_enabled = excluded.inapp_enabled, topics_json = excluded.topics_json,
         frequency = excluded.frequency, updated_at = now()`,
      [
        userId,
        data.emailEnabled !== false,
        !!data.pushEnabled,
        data.inappEnabled !== false,
        JSON.stringify(data.topics || {}),
        ["low", "normal", "high"].includes(text(data.frequency)) ? text(data.frequency) : "normal",
      ],
    );
    return { ok: true };
  });

export const grantEntitlementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; entitlementKey: string; source?: string; days?: number }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const days = Math.max(1, num(data.days) || 30);
    await q(
      `insert into user_entitlements (user_id, entitlement_key, source, active, expires_at)
       values ($1,$2,$3,true, now() + ($4::text || ' days')::interval)
       on conflict (user_id, entitlement_key) do update set active = true, expires_at = excluded.expires_at, source = excluded.source`,
      [text(data.userId), clean(text(data.entitlementKey), 60), clean(text(data.source) || "subscription", 40), String(days)],
    );
    return { ok: true };
  });

export const explainRecommendationFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      userId?: string;
      sessionKey?: string;
      recommendedType: string;
      recommendedId: string;
      explanation: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const id = randomBytes(8).toString("hex");
    await q(
      `insert into recommendation_explanations (id, user_id, session_key, recommended_type, recommended_id, explanation)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        id,
        clean(text(data.userId), 64),
        clean(text(data.sessionKey), 64),
        clean(text(data.recommendedType), 40),
        clean(text(data.recommendedId), 64),
        clean(text(data.explanation), 300),
      ],
    );
    return { id };
  });

export const runLifecycleAutomationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { triggerKey: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const key = clean(text(data.triggerKey), 40);
    await q(`update lifecycle_automations set last_run_at = now() where trigger_key = $1 and enabled = true`, [
      key,
    ]);
    return { ok: true, triggerKey: key, note: "Trigger recorded; wire message delivery to your notifier" };
  });

export const flagReferralFraudFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { referrerId?: string; referredId?: string; reason: string }) => d)
  .handler(async ({ data, context }) => {
    await requireUserId(context);
    const id = randomBytes(8).toString("hex");
    await q(
      `insert into referral_fraud_events (id, referrer_id, referred_id, reason) values ($1,$2,$3,$4)`,
      [id, clean(text(data.referrerId), 64), clean(text(data.referredId), 64), clean(text(data.reason), 300)],
    );
    return { id };
  });

export const tripExperimentGuardrailFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { experimentId: string; reason: string; metric?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into experiment_guardrail_trips (experiment_id, reason, metric) values ($1,$2,$3)`,
      [text(data.experimentId), clean(text(data.reason), 300), clean(text(data.metric), 40)],
    );
    await q(
      `update personalization_experiments set status = 'stopped' where id = $1`,
      [text(data.experimentId)],
    ).catch(() => {});
    return { ok: true };
  });

export const requestPrivacyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestType: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const type = clean(text(data.requestType), 20);
    if (!["export", "delete"].includes(type)) throw new Error("export or delete");
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into privacy_requests (id, user_id, request_type, status) values ($1,$2,$3,'received')`,
      [id, userId, type],
    );
    return { id, status: "received" };
  });

export const recordA11yAuditFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { path: string; score: number; issues?: unknown[] }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into a11y_audit_results (path, score, issues_json) values ($1,$2,$3)`,
      [clean(text(data.path), 300), Math.max(0, Math.min(100, num(data.score))), JSON.stringify(data.issues || [])],
    );
    return { ok: true };
  });

export const recordServiceHealthFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      featureKey: string;
      region?: string;
      availabilityPct?: number;
      latencyP95Ms?: number;
      errorRate?: number;
      queueLagSec?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into service_health_snapshots
         (feature_key, region, availability_pct, latency_p95_ms, error_rate, queue_lag_sec)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        clean(text(data.featureKey), 60),
        clean(text(data.region) || "global", 40),
        num(data.availabilityPct) || 100,
        num(data.latencyP95Ms),
        num(data.errorRate),
        num(data.queueLagSec),
      ],
    );
    return { ok: true };
  });

export const serviceHealthDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select distinct on (feature_key, region) * from service_health_snapshots
       order by feature_key, region, created_at desc`,
    );
  });

// ── Control Plane ───────────────────────────────────────────────────────
export const openControlIncidentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      domain: string;
      title: string;
      detail?: string;
      severity?: string;
      owner?: string;
      deadline?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into control_plane_incidents (id, domain, severity, title, detail, owner, deadline)
       values ($1,$2,$3,$4,$5,$6,$7::date)`,
      [
        id,
        clean(text(data.domain), 20),
        clean(text(data.severity) || "medium", 20),
        clean(text(data.title), 200),
        clean(text(data.detail), 1000),
        clean(text(data.owner), 80),
        text(data.deadline).slice(0, 10) || null,
      ],
    );
    await q(
      `insert into control_plane_alerts (source, message, severity) values ($1,$2,$3)`,
      [text(data.domain), text(data.title), text(data.severity) || "medium"],
    ).catch(() => {});
    return { id };
  });

export const resolveControlIncidentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const status = clean(text(data.status), 20);
    if (!["in_progress", "resolved", "verified"].includes(status)) throw new Error("Invalid status");
    await q(
      `update control_plane_incidents set status = $2, resolved_at = case when $2 in ('resolved','verified') then now() else resolved_at end
       where id = $1`,
      [text(data.id), status],
    );
    return { ok: true };
  });

export const controlPlaneDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const incidents = await q(
      `select * from control_plane_incidents where status <> 'verified' order by
         case severity when 'critical' then 0 when 'high' then 1 when 'medium' then 2 else 3 end,
         created_at desc limit 50`,
    );
    const alerts = await q(
      `select * from control_plane_alerts where acknowledged = false order by created_at desc limit 30`,
    );
    let seoGaps = 0;
    try {
      const r = await q<{ c: number }>(
        `select count(*)::int as c from indexation_status where valuable = true and indexed = false`,
      );
      seoGaps = num(r[0]?.c);
    } catch {
      seoGaps = 0;
    }
    let finAnomalies = 0;
    try {
      const r = await q<{ c: number }>(`select count(*)::int as c from fin_anomalies where status = 'open'`);
      finAnomalies = num(r[0]?.c);
    } catch {
      finAnomalies = 0;
    }
    let readiness = 0;
    try {
      const r = await q<{ score: number }>(
        `select score from publisher_readiness_runs order by created_at desc limit 1`,
      );
      readiness = num(r[0]?.score);
    } catch {
      readiness = 0;
    }
    return {
      incidents,
      alerts,
      summary: { seoGaps, finAnomalies, readinessScore: readiness },
      note: "Control plane prioritizes issues across SEO, ads, finance, and growth — it does not auto-approve partners or invent rankings.",
    };
  });
