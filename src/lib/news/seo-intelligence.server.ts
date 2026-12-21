/**
 * SEO Intelligence — GSC (optional), PageSpeed Insights, internal audit, recommendations.
 * Admin / super_admin only. Secrets never returned to the client.
 */
import { createServerFn } from "@tanstack/react-start";
import { randomBytes, createSign, createHash } from "node:crypto";
import { authMiddleware } from "@/lib/auth/middleware";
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

async function requireAdmin(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  const rows = await q(`select coalesce(role,'') as role from profiles where user_id = $1 or id = $1 limit 1`, [
    userId,
  ]);
  const role = text(rows[0]?.role);
  if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
  return userId;
}

async function getSettingsRow() {
  const rows = await q(`select * from seo_intelligence_settings where id = 1 limit 1`);
  if (!rows[0]) {
    await q(`insert into seo_intelligence_settings (id) values (1) on conflict do nothing`);
    return (await q(`select * from seo_intelligence_settings where id = 1 limit 1`))[0] || {};
  }
  return rows[0];
}

function parseSaJson(raw: string): { client_email?: string; private_key?: string } | null {
  try {
    const j = JSON.parse(raw);
    if (j && typeof j === "object" && j.private_key && j.client_email) return j;
  } catch {
    /* */
  }
  return null;
}

/** Block private / metadata hosts for server-side fetches */
function assertSafePublicUrl(urlStr: string, allowedOrigin?: string) {
  let u: URL;
  try {
    u = new URL(urlStr);
  } catch {
    throw new Error("Invalid URL");
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("Only http(s) URLs allowed");
  const host = u.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host === "metadata.google.internal" ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /^169\.254\./.test(host)
  ) {
    throw new Error("Private or local hosts are not allowed for SEO fetches.");
  }
  if (allowedOrigin) {
    try {
      const o = new URL(allowedOrigin);
      if (u.origin !== o.origin) {
        throw new Error("Audit fetches are limited to the configured site origin.");
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("limited")) throw e;
    }
  }
  return u.toString();
}

export const getSeoIntelligenceSettingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const r = await getSettingsRow();
    const sa = text(r.gsc_service_account_json);
    const parsed = sa ? parseSaJson(sa) : null;
    return {
      gscConfigured: !!parsed,
      gscServiceAccountEmail: text(r.gsc_service_account_email) || text(parsed?.client_email),
      gscSiteUrl: text(r.gsc_site_url),
      psiConfigured: !!text(r.psi_api_key),
      siteOrigin: text(r.site_origin),
      lastGscSyncAt: text(r.last_gsc_sync_at),
      lastAuditAt: text(r.last_audit_at),
    };
  });

export const saveSeoIntelligenceSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      gscServiceAccountJson?: string;
      gscSiteUrl?: string;
      psiApiKey?: string;
      siteOrigin?: string;
      clearGsc?: boolean;
      clearPsi?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const cur = await getSettingsRow();
    let saJson = text(cur.gsc_service_account_json);
    let saEmail = text(cur.gsc_service_account_email);
    if (data.clearGsc || data.gscServiceAccountJson === "CLEAR") {
      saJson = "";
      saEmail = "";
    } else if (data.gscServiceAccountJson && data.gscServiceAccountJson.trim() && data.gscServiceAccountJson !== "••••••••") {
      const parsed = parseSaJson(data.gscServiceAccountJson.trim());
      if (!parsed) throw new Error("Service account JSON is invalid (need client_email + private_key).");
      saJson = data.gscServiceAccountJson.trim();
      saEmail = text(parsed.client_email);
    }
    let psi = text(cur.psi_api_key);
    if (data.clearPsi || data.psiApiKey === "CLEAR") psi = "";
    else if (data.psiApiKey && data.psiApiKey !== "••••••••") psi = data.psiApiKey.trim();

    await q(
      `update seo_intelligence_settings set
         gsc_service_account_json = $1,
         gsc_service_account_email = $2,
         gsc_site_url = coalesce(nullif($3,''), gsc_site_url),
         psi_api_key = $4,
         site_origin = coalesce(nullif($5,''), site_origin),
         updated_at = now()
       where id = 1`,
      [saJson, saEmail, text(data.gscSiteUrl), psi, text(data.siteOrigin)],
    );
    return { ok: true };
  });

async function googleAccessToken(saJson: string): Promise<string> {
  const sa = parseSaJson(saJson);
  if (!sa?.private_key || !sa.client_email) throw new Error("GSC service account not configured.");
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const claim = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  ).toString("base64url");
  const sign = createSign("RSA-SHA256");
  sign.update(`${header}.${claim}`);
  sign.end();
  const sig = sign.sign(sa.private_key.replace(/\\n/g, "\n"), "base64url");
  const jwt = `${header}.${claim}.${sig}`;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  if (!res.ok) throw new Error(`Google token error: ${res.status}`);
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("No access token from Google.");
  return data.access_token;
}

export const syncGscFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const s = await getSettingsRow();
    const saJson = text(s.gsc_service_account_json);
    let siteUrl = text(s.gsc_site_url) || text(s.site_origin);
    if (!siteUrl) throw new Error("Set GSC property URL (or site origin) in SEO settings.");
    if (!siteUrl.startsWith("sc-domain:") && !siteUrl.endsWith("/")) siteUrl = siteUrl + "/";

    const token = await googleAccessToken(saJson);
    const end = new Date();
    const start = new Date(Date.now() - 28 * 86400000);
    const startStr = start.toISOString().slice(0, 10);
    const endStr = end.toISOString().slice(0, 10);

    async function pull(dimensions: string[], rowType: string) {
      const res = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            startDate: startStr,
            endDate: endStr,
            dimensions,
            rowLimit: 500,
          }),
        },
      );
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`GSC query failed (${res.status}): ${t.slice(0, 200)}`);
      }
      const body = (await res.json()) as { rows?: any[] };
      for (const row of body.rows || []) {
        const keys = row.keys || [];
        const query = dimensions.includes("query") ? text(keys[dimensions.indexOf("query")]) : null;
        const page = dimensions.includes("page") ? text(keys[dimensions.indexOf("page")]) : null;
        const country = dimensions.includes("country") ? text(keys[dimensions.indexOf("country")]) : null;
        const device = dimensions.includes("device") ? text(keys[dimensions.indexOf("device")]) : null;
        const rid = createHash("sha256")
          .update([siteUrl, endStr, query || "", page || "", country || "", device || "", rowType].join("|"))
          .digest("hex")
          .slice(0, 24);
        await q(`delete from seo_gsc_rows where id = $1`, [rid]).catch(() => null);
        await q(
          `insert into seo_gsc_rows (id, site_url, date, query, page, country, device, row_type, clicks, impressions, ctr, position)
           values ($1,$2,$3::date,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           on conflict (id) do update set clicks = excluded.clicks, impressions = excluded.impressions, ctr = excluded.ctr,
             position = excluded.position, fetched_at = now()`,
          [
            rid,
            siteUrl,
            endStr,
            query,
            page,
            country,
            device,
            rowType,
            num(row.clicks),
            num(row.impressions),
            num(row.ctr),
            num(row.position),
          ],
        );
      }
    }

    await pull(["query"], "query");
    await pull(["page"], "page");
    await q(`update seo_intelligence_settings set last_gsc_sync_at = now() where id = 1`);
    return { ok: true, message: "GSC data synced (28-day snapshot)." };
  });

export const runPageSpeedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { url: string; strategy?: "mobile" | "desktop" }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const s = await getSettingsRow();
    const url = assertSafePublicUrl(text(data.url));
    const strategy = data.strategy === "desktop" ? "desktop" : "mobile";
    const key = text(s.psi_api_key);
    const api = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
    api.searchParams.set("url", url);
    api.searchParams.set("strategy", strategy);
    api.searchParams.set("category", "performance");
    api.searchParams.set("category", "seo");
    if (key) api.searchParams.set("key", key);
    const res = await fetch(api.toString(), {
      headers: { "User-Agent": "LedgerlinePress-SEO-Intelligence/1.0" },
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error(`PageSpeed failed: ${res.status}`);
    const json = await res.json();
    const cats = json?.lighthouseResult?.categories || {};
    const audits = json?.lighthouseResult?.audits || {};
    const rid = id();
    await q(
      `insert into seo_psi_results (id, url, strategy, performance_score, seo_score, accessibility_score, best_practices_score, lcp_ms, cls, inp_ms, raw_json)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        rid,
        url,
        strategy,
        num(cats.performance?.score) * 100,
        num(cats.seo?.score) * 100,
        num(cats.accessibility?.score) * 100,
        num(cats["best-practices"]?.score) * 100,
        num(audits["largest-contentful-paint"]?.numericValue),
        num(audits["cumulative-layout-shift"]?.numericValue),
        num(audits["interaction-to-next-paint"]?.numericValue) || num(audits["max-potential-fid"]?.numericValue),
        JSON.stringify(json).slice(0, 500000),
      ],
    );
    return {
      id: rid,
      performance: num(cats.performance?.score) * 100,
      seo: num(cats.seo?.score) * 100,
      strategy,
      url,
    };
  });

export const runInternalSeoAuditFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const s = await getSettingsRow();
    const origin = text(s.site_origin) || text(process.env.SITE_URL) || text(process.env.BETTER_AUTH_URL);
    if (!origin) throw new Error("Set site origin in SEO Intelligence settings.");
    const base = origin.replace(/\/$/, "");
    const runId = id();
    await q(`insert into seo_audit_runs (id, status) values ($1,'running')`, [runId]);

    const paths = ["/", "/jobs", "/classifieds", "/heartbridge", "/reporters", "/courses", "/events"];
    try {
      const stories = await q(`select slug from articles where status = 'published' order by published_on desc nulls last limit 30`);
      for (const st of stories) paths.push(`/story/${text(st.slug)}`);
    } catch {
      /* */
    }

    let issues = 0;
    let checked = 0;
    for (const path of paths.slice(0, 50)) {
      const url = `${base}${path.startsWith("/") ? path : "/" + path}`;
      try {
        assertSafePublicUrl(url, base);
      } catch {
        continue;
      }
      checked++;
      try {
        const res = await fetch(url, {
          headers: { "User-Agent": "LedgerlinePress-SEO-Audit/1.0" },
          redirect: "follow",
          signal: AbortSignal.timeout(12000),
        });
        const html = await res.text();
        if (res.status >= 400) {
          issues++;
          await q(
            `insert into seo_audit_issues (id, run_id, url, issue_type, severity, detail) values ($1,$2,$3,'http_error','error',$4)`,
            [id(), runId, url, `HTTP ${res.status}`],
          );
        }
        if (!/<title[^>]*>[^<]+<\/title>/i.test(html)) {
          issues++;
          await q(
            `insert into seo_audit_issues (id, run_id, url, issue_type, severity, detail) values ($1,$2,$3,'missing_title','warn','Missing or empty title')`,
            [id(), runId, url],
          );
        }
        if (!/<meta[^>]+name=["']description["'][^>]+content=["'][^"']+/i.test(html)) {
          issues++;
          await q(
            `insert into seo_audit_issues (id, run_id, url, issue_type, severity, detail) values ($1,$2,$3,'missing_description','warn','Missing meta description')`,
            [id(), runId, url],
          );
        }
        if (!/<h1[\s>]/i.test(html)) {
          issues++;
          await q(
            `insert into seo_audit_issues (id, run_id, url, issue_type, severity, detail) values ($1,$2,$3,'missing_h1','info','No H1 found')`,
            [id(), runId, url],
          );
        }
        if (/name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html)) {
          issues++;
          await q(
            `insert into seo_audit_issues (id, run_id, url, issue_type, severity, detail) values ($1,$2,$3,'noindex','warn','Page has noindex')`,
            [id(), runId, url],
          );
        }
      } catch (e) {
        issues++;
        await q(
          `insert into seo_audit_issues (id, run_id, url, issue_type, severity, detail) values ($1,$2,$3,'http_error','error',$4)`,
          [id(), runId, url, e instanceof Error ? e.message : "fetch failed"],
        );
      }
    }
    await q(
      `update seo_audit_runs set finished_at = now(), pages_checked = $2, issues_found = $3, status = 'done' where id = $1`,
      [runId, checked, issues],
    );
    await q(`update seo_intelligence_settings set last_audit_at = now() where id = 1`);
    return { runId, pagesChecked: checked, issuesFound: issues };
  });

export const listSeoDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const settings = await getSeoIntelligenceSettingsFn({ data: undefined as never }).catch(() => null);
    const topQueries = await q(
      `select query, clicks, impressions, ctr, position from seo_gsc_rows where row_type = 'query' and query is not null order by clicks desc limit 20`,
    ).catch(() => []);
    const topPages = await q(
      `select page, clicks, impressions, ctr, position from seo_gsc_rows where row_type = 'page' and page is not null order by clicks desc limit 20`,
    ).catch(() => []);
    const psi = await q(
      `select url, strategy, performance_score, seo_score, fetched_at from seo_psi_results order by fetched_at desc limit 10`,
    ).catch(() => []);
    const issues = await q(
      `select url, issue_type, severity, detail, created_at from seo_audit_issues order by created_at desc limit 40`,
    ).catch(() => []);
    const recs = await q(
      `select id, query, page, opportunity_score, reason, status, clicks, impressions from seo_content_recommendations where status = 'open' order by opportunity_score desc limit 20`,
    ).catch(() => []);
    return {
      settings,
      topQueries,
      topPages,
      psi,
      issues,
      recommendations: recs,
    };
  });

export const generateSeoRecommendationsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const rows = await q(
      `select query, page, clicks, impressions, ctr, position from seo_gsc_rows where row_type = 'query' and coalesce(impressions,0) > 20 order by impressions desc limit 100`,
    ).catch(() => []);
    let n = 0;
    for (const r of rows) {
      const ctr = num(r.ctr);
      const pos = num(r.position);
      const imp = num(r.impressions);
      if (ctr > 0.08 && pos < 8) continue; // already strong
      const score = imp * (pos > 10 ? 1.5 : 1) * (ctr < 0.03 ? 1.4 : 1);
      const reason =
        pos > 10
          ? "High impressions but ranking outside top 10 — strengthen content and internal links."
          : "Solid visibility with low CTR — improve title/meta to earn more clicks.";
      await q(
        `insert into seo_content_recommendations (id, query, page, opportunity_score, reason, clicks, impressions, ctr, position)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [id(), text(r.query), text(r.page), score, reason, num(r.clicks), imp, ctr, pos],
      );
      n++;
    }
    return { ok: true, created: n };
  });
