/**
 * SEO Revenue Suite — Bing, scheduled crawls, programmatic pages, affiliates,
 * email digests, trending widgets, PAA, local/SEO/PR packages, CWV history,
 * hreflang, internal links, Discover desk, daily GSC history.
 */
import { createServerFn } from "@tanstack/react-start";
import { createHash, randomBytes } from "node:crypto";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function id(prefix = "") {
  return prefix + randomBytes(10).toString("hex");
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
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

function assertSafeUrl(urlStr: string, origin?: string) {
  const u = new URL(urlStr);
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("Invalid protocol");
  const host = u.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.startsWith("127.") ||
    host === "::1" ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /^169\.254\./.test(host)
  )
    throw new Error("Private hosts blocked");
  if (origin) {
    const o = new URL(origin);
    if (u.origin !== o.origin) throw new Error("URL must match site origin");
  }
  return u.toString();
}

// ── Bing ──────────────────────────────────────────────────────────
export const saveBingSeoSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { apiKey?: string; siteUrl?: string; clear?: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    if (data.clear) {
      await q(`update seo_bing_settings set api_key = '', updated_at = now() where id = 1`);
    } else {
      await q(
        `update seo_bing_settings set
           api_key = case when $1 is null or $1 = '' or $1 = '••••••••' then api_key else $1 end,
           site_url = coalesce(nullif($2,''), site_url),
           updated_at = now()
         where id = 1`,
        [data.apiKey ?? null, text(data.siteUrl)],
      );
    }
    return { ok: true };
  });

export const syncBingWebmasterFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const rows = await q(`select * from seo_bing_settings where id = 1`);
    const apiKey = text(rows[0]?.api_key);
    const siteUrl = text(rows[0]?.site_url);
    if (!apiKey || !siteUrl) throw new Error("Configure Bing API key and site URL first.");

    // Bing Webmaster API — query stats (best-effort; API shapes vary by account)
    const end = new Date();
    const start = new Date(Date.now() - 28 * 86400000);
    const endpoint = `https://ssl.bing.com/webmaster/api.svc/json/GetQueryStats?apikey=${encodeURIComponent(apiKey)}&siteUrl=${encodeURIComponent(siteUrl)}&startDate=${start.toISOString()}&endDate=${end.toISOString()}`;
    const res = await fetch(endpoint, {
      headers: { "User-Agent": "LedgerlinePress-SEO/1.0" },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(`Bing API error ${res.status}: ${t.slice(0, 180)}`);
    }
    const body = (await res.json()) as { d?: any[] } | any[];
    const list = Array.isArray(body) ? body : body.d || [];
    let n = 0;
    for (const row of list.slice(0, 500)) {
      const rid = createHash("sha256")
        .update([siteUrl, text(row.Query || row.query), text(row.Date || row.date)].join("|"))
        .digest("hex")
        .slice(0, 24);
      await q(`delete from seo_bing_rows where id = $1`, [rid]).catch(() => null);
      await q(
        `insert into seo_bing_rows (id, site_url, date, query, clicks, impressions, ctr, position)
         values ($1,$2,coalesce($3::date, current_date),$4,$5,$6,$7,$8)
         on conflict (id) do update set clicks = excluded.clicks, impressions = excluded.impressions`,
        [
          rid,
          siteUrl,
          text(row.Date || row.date) || null,
          text(row.Query || row.query),
          num(row.Clicks ?? row.clicks),
          num(row.Impressions ?? row.impressions),
          num(row.Ctr ?? row.ctr),
          num(row.AvgImpressionPosition ?? row.position),
        ],
      );
      n++;
    }
    await q(`update seo_bing_settings set last_sync_at = now() where id = 1`);
    return { ok: true, rows: n };
  });

// ── Daily GSC history (extend intelligence sync) ──────────────────
export const recordGscDailyHistoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    // Aggregate latest snapshot rows into daily site totals
    const agg = await q(
      `select site_url, date, sum(clicks) as clicks, sum(impressions) as impressions,
              avg(ctr) as ctr, avg(position) as position
       from seo_gsc_rows where row_type = 'query' group by site_url, date`,
    ).catch(() => []);
    let n = 0;
    for (const r of agg) {
      const rid = createHash("sha256")
        .update([text(r.site_url), text(r.date), "site"].join("|"))
        .digest("hex")
        .slice(0, 24);
      await q(
        `insert into seo_gsc_daily (id, site_url, date, clicks, impressions, ctr, position, row_type)
         values ($1,$2,$3::date,$4,$5,$6,$7,'site')
         on conflict (id) do update set clicks = excluded.clicks, impressions = excluded.impressions,
           ctr = excluded.ctr, position = excluded.position, fetched_at = now()`,
        [rid, text(r.site_url), text(r.date), num(r.clicks), num(r.impressions), num(r.ctr), num(r.position)],
      );
      n++;
    }
    return { ok: true, days: n };
  });

export const listGscDailyHistoryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(
      `select date, clicks, impressions, ctr, position from seo_gsc_daily where row_type = 'site' order by date desc limit 90`,
    );
  });

// ── Scheduled crawls + fix queue ──────────────────────────────────
export const runScheduledSeoCrawlFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const jobId = id("crawl_");
    await q(`insert into seo_crawl_jobs (id, status, started_at) values ($1,'running', now())`, [jobId]);

    let origin = "";
    try {
      const s = await q(`select site_origin from seo_intelligence_settings where id = 1`);
      origin = text(s[0]?.site_origin) || text(process.env.SITE_URL) || "";
    } catch {
      origin = text(process.env.SITE_URL);
    }
    if (!origin) throw new Error("Set site origin in SEO Intelligence settings.");

    const base = origin.replace(/\/$/, "");
    const paths = ["/", "/jobs", "/classifieds", "/heartbridge", "/reporters", "/courses", "/events", "/search"];
    try {
      const stories = await q(
        `select slug from articles where status = 'published' order by published_on desc nulls last limit 80`,
      );
      for (const st of stories) paths.push(`/story/${text(st.slug)}`);
    } catch {
      /* */
    }

    let checked = 0;
    let issues = 0;
    for (const path of paths.slice(0, 120)) {
      const url = `${base}${path}`;
      try {
        assertSafeUrl(url, base);
      } catch {
        continue;
      }
      checked++;
      try {
        const res = await fetch(url, {
          headers: { "User-Agent": "LedgerlinePress-ScheduledCrawl/1.0" },
          signal: AbortSignal.timeout(12000),
        });
        const html = await res.text();
        const problems: { type: string; severity: string; detail: string }[] = [];
        if (res.status >= 400) problems.push({ type: "http_error", severity: "error", detail: `HTTP ${res.status}` });
        if (!/<title[^>]*>[^<]+<\/title>/i.test(html))
          problems.push({ type: "missing_title", severity: "warn", detail: "Missing title" });
        if (!/<meta[^>]+name=["']description["']/i.test(html))
          problems.push({ type: "missing_description", severity: "warn", detail: "Missing meta description" });
        if (!/<h1[\s>]/i.test(html)) problems.push({ type: "missing_h1", severity: "info", detail: "No H1" });
        for (const p of problems) {
          issues++;
          await q(
            `insert into seo_fix_queue (id, url, issue_type, severity, detail, status)
             values ($1,$2,$3,$4,$5,'open')`,
            [id("fix_"), url, p.type, p.severity, p.detail],
          );
        }
      } catch (e) {
        issues++;
        await q(
          `insert into seo_fix_queue (id, url, issue_type, severity, detail, status)
           values ($1,$2,'fetch_error','error',$3,'open')`,
          [id("fix_"), url, e instanceof Error ? e.message : "fetch failed"],
        );
      }
    }
    await q(
      `update seo_crawl_jobs set status='done', pages_checked=$2, issues_found=$3, finished_at=now() where id=$1`,
      [jobId, checked, issues],
    );

    // Email alert if schedule has alert_email
    try {
      const sch = await q(`select alert_email from seo_crawl_schedules where enabled = true limit 1`);
      const email = text(sch[0]?.alert_email);
      if (email && issues > 0) {
        const { sendAuthEmail } = await import("@/lib/auth/send-auth-email");
        await sendAuthEmail({
          to: email,
          subject: `SEO crawl: ${issues} issues on LedgerlinePress`,
          html: `<p>Scheduled crawl finished. Pages: ${checked}, issues: ${issues}. Open Desk → SEO → Fix queue.</p>`,
        });
      }
    } catch {
      /* */
    }
    return { jobId, pagesChecked: checked, issuesFound: issues };
  });

export const listSeoFixQueueFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(`select * from seo_fix_queue where status = 'open' order by created_at desc limit 100`);
  });

export const updateSeoFixItemFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(`update seo_fix_queue set status = $2, updated_at = now() where id = $1`, [
      data.id,
      text(data.status).slice(0, 20),
    ]);
    return { ok: true };
  });

export const saveCrawlScheduleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled: boolean; alertEmail?: string; maxPages?: number }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const existing = await q(`select id from seo_crawl_schedules limit 1`);
    if (existing[0]) {
      await q(
        `update seo_crawl_schedules set enabled = $1, alert_email = coalesce($2, alert_email),
           max_pages = coalesce($3, max_pages) where id = $4`,
        [data.enabled, data.alertEmail ?? null, data.maxPages ?? null, text(existing[0].id)],
      );
    } else {
      await q(
        `insert into seo_crawl_schedules (id, enabled, alert_email, max_pages) values ($1,$2,$3,$4)`,
        [id("sch_"), data.enabled, text(data.alertEmail), data.maxPages ?? 200],
      );
    }
    return { ok: true };
  });

// ── Programmatic SEO pages ────────────────────────────────────────
export const saveProgrammaticTemplateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      name: string;
      pathPattern: string;
      titleTemplate: string;
      h1Template: string;
      bodyTemplate: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const tid = data.id || id("tpl_");
    await q(
      `insert into seo_programmatic_templates (id, name, path_pattern, title_template, h1_template, body_template)
       values ($1,$2,$3,$4,$5,$6)
       on conflict (id) do update set name = excluded.name, path_pattern = excluded.path_pattern,
         title_template = excluded.title_template, h1_template = excluded.h1_template, body_template = excluded.body_template`,
      [tid, data.name, data.pathPattern, data.titleTemplate, data.h1Template, data.bodyTemplate],
    );
    return { id: tid };
  });

export const generateProgrammaticPagesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { templateId: string; counties: string[]; topics: string[] }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const t = (await q(`select * from seo_programmatic_templates where id = $1`, [data.templateId]))[0];
    if (!t) throw new Error("Template not found");
    let created = 0;
    for (const county of data.counties.slice(0, 50)) {
      for (const topic of data.topics.slice(0, 20)) {
        const fill = (s: string) =>
          text(s)
            .replace(/\{county\}/gi, county)
            .replace(/\{topic\}/gi, topic)
            .replace(/\{city\}/gi, county);
        const title = fill(text(t.title_template)) || `${topic} in ${county} — LedgerlinePress`;
        const h1 = fill(text(t.h1_template)) || title;
        const body = fill(text(t.body_template)) ||
          `<p>Latest ${topic} coverage and local services in ${county}. Updated by LedgerlinePress.</p>
           <p>Explore news, jobs, and community updates relevant to ${county}.</p>`;
        const slug = `${county}-${topic}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 80);
        try {
          await q(
            `insert into seo_programmatic_pages (id, template_id, slug, title, h1, body_html, county, topic, meta_description, published)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)
             on conflict (slug) do update set title = excluded.title, body_html = excluded.body_html, updated_at = now()`,
            [id("pp_"), data.templateId, slug, title, h1, body, county, topic, `${title}`.slice(0, 160)],
          );
          created++;
        } catch {
          /* */
        }
      }
    }
    return { ok: true, created };
  });

export const getProgrammaticPageFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(`select * from seo_programmatic_pages where slug = $1 and published = true limit 1`, [
      data.slug,
    ]);
    return rows[0] || null;
  });

// ── Affiliates ────────────────────────────────────────────────────
export const listAffiliateOffersFn = createServerFn({ method: "GET" })
  .validator((d?: { category?: string }) => d || {})
  .handler(async ({ data }) => {
    if (data.category)
      return q(`select * from seo_affiliate_offers where active = true and category = $1 order by name`, [
        data.category,
      ]);
    return q(`select * from seo_affiliate_offers where active = true order by name`);
  });

export const saveAffiliateOfferFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      name: string;
      category?: string;
      url: string;
      merchant?: string;
      disclosure?: string;
      priceLabel?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const oid = data.id || id("aff_");
    await q(
      `insert into seo_affiliate_offers (id, name, category, url, merchant, disclosure, price_label)
       values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (id) do update set name = excluded.name, url = excluded.url, category = excluded.category`,
      [
        oid,
        data.name,
        data.category || "general",
        data.url,
        data.merchant || "",
        data.disclosure || "We may earn a commission if you buy through links on this page.",
        data.priceLabel || "",
      ],
    );
    return { id: oid };
  });

export const trackAffiliateClickFn = createServerFn({ method: "POST" })
  .validator((d: { offerId: string; pagePath?: string }) => d)
  .handler(async ({ data }) => {
    await q(`insert into seo_affiliate_clicks (id, offer_id, page_path) values ($1,$2,$3)`, [
      id("ac_"),
      data.offerId,
      text(data.pagePath).slice(0, 300),
    ]);
    const o = await q(`select url from seo_affiliate_offers where id = $1`, [data.offerId]);
    return { url: text(o[0]?.url) };
  });

// ── Email digests ─────────────────────────────────────────────────
export const subscribeSeoEmailFn = createServerFn({ method: "POST" })
  .validator((d: { email: string; sourcePage?: string; topics?: string }) => d)
  .handler(async ({ data }) => {
    const email = text(data.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email");
    await q(
      `insert into seo_email_subscribers (id, email, source_page, topics)
       values ($1,$2,$3,$4)
       on conflict (email) do update set active = true, source_page = excluded.source_page`,
      [id("em_"), email, text(data.sourcePage).slice(0, 300), text(data.topics).slice(0, 200)],
    );
    return { ok: true, message: "Subscribed. You will receive LedgerlinePress digests when enabled." };
  });

export const sendSeoDigestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const settings = await q(`select * from seo_digest_settings where id = 1`);
    const subject = text(settings[0]?.subject_template) || "Your LedgerlinePress briefing";
    const subs = await q(`select email from seo_email_subscribers where active = true limit 2000`);
    // Top stories for digest body
    let links = "";
    try {
      const arts = await q(
        `select title, slug from articles where status = 'published' order by published_on desc nulls last limit 8`,
      );
      links = arts
        .map((a) => `<li><a href="/story/${text(a.slug)}">${text(a.title)}</a></li>`)
        .join("");
    } catch {
      links = "<li>Visit LedgerlinePress for the latest.</li>";
    }
    const html = `<p>Today’s top stories from LedgerlinePress:</p><ul>${links}</ul><p style="font-size:12px;color:#666">Unsubscribe by replying stop.</p>`;
    let sent = 0;
    try {
      const { sendAuthEmail } = await import("@/lib/auth/send-auth-email");
      for (const s of subs) {
        try {
          await sendAuthEmail({ to: text(s.email), subject, html });
          sent++;
        } catch {
          /* */
        }
      }
    } catch {
      /* SMTP not configured */
    }
    await q(`insert into seo_digest_log (id, recipient_count, subject, note) values ($1,$2,$3,$4)`, [
      id("dig_"),
      sent,
      subject,
      `attempted ${subs.length}`,
    ]);
    await q(`update seo_digest_settings set last_sent_at = now() where id = 1`);
    return { ok: true, sent, total: subs.length };
  });

export const saveDigestSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled: boolean; frequency?: string; subjectTemplate?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `update seo_digest_settings set enabled = $1, frequency = coalesce($2, frequency),
         subject_template = coalesce($3, subject_template), updated_at = now() where id = 1`,
      [data.enabled, data.frequency ?? null, data.subjectTemplate ?? null],
    );
    return { ok: true };
  });

// ── Trending queries widget (public) ──────────────────────────────
export const trendingSearchQueriesFn = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await q(
    `select query, sum(clicks)::int as clicks, sum(impressions)::int as impressions
     from seo_gsc_rows where row_type = 'query' and coalesce(query,'') <> ''
     group by query order by sum(clicks) desc limit 12`,
  ).catch(() => []);
  return rows;
});

// ── PAA blocks ────────────────────────────────────────────────────
export const listPaaForArticleFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    return q(
      `select id, question, answer_html, sort_order from seo_paa_blocks
       where article_slug = $1 and approved = true order by sort_order, created_at`,
      [data.slug],
    );
  });

export const savePaaBlockFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; slug: string; question: string; answerHtml: string; approved?: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const pid = data.id || id("paa_");
    await q(
      `insert into seo_paa_blocks (id, article_slug, question, answer_html, approved)
       values ($1,$2,$3,$4,$5)
       on conflict (id) do update set question = excluded.question, answer_html = excluded.answer_html, approved = excluded.approved`,
      [pid, data.slug, data.question, data.answerHtml, data.approved !== false],
    );
    return { id: pid };
  });

// ── Local SEO packs + SEO service packages + PR ───────────────────
export const listLocalSeoPacksFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(`select * from seo_local_packs where active = true order by price_cents`);
});

export const orderLocalSeoPackFn = createServerFn({ method: "POST" })
  .validator(
    (d: { packId: string; businessName: string; contactEmail: string; contactPhone?: string; city?: string }) => d,
  )
  .handler(async ({ data }) => {
    const oid = id("lpo_");
    await q(
      `insert into seo_local_pack_orders (id, pack_id, business_name, contact_email, contact_phone, city)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        oid,
        data.packId,
        data.businessName,
        data.contactEmail,
        text(data.contactPhone),
        text(data.city),
      ],
    );
    return {
      orderId: oid,
      message: "Order received. Complete payment via LedgerlinePress payment methods; we will contact you.",
    };
  });

export const listSeoServicePackagesFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(`select * from seo_service_packages where active = true order by price_cents`);
});

export const orderSeoServicePackageFn = createServerFn({ method: "POST" })
  .validator((d: { packageId: string; clientName: string; clientEmail: string; websiteUrl?: string }) => d)
  .handler(async ({ data }) => {
    const oid = id("spo_");
    await q(
      `insert into seo_service_orders (id, package_id, client_name, client_email, website_url)
       values ($1,$2,$3,$4,$5)`,
      [oid, data.packageId, data.clientName, data.clientEmail, text(data.websiteUrl)],
    );
    return { orderId: oid, message: "SEO package order received. Pay to activate monthly delivery." };
  });

export const listPrPackagesFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(`select * from seo_pr_packages where active = true order by price_cents`);
});

export const orderPrPackageFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      packageId: string;
      brandName: string;
      contactEmail: string;
      targetUrl?: string;
      brief?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const oid = id("pro_");
    await q(
      `insert into seo_pr_orders (id, package_id, brand_name, contact_email, target_url, brief, labelled_sponsored)
       values ($1,$2,$3,$4,$5,$6,true)`,
      [
        oid,
        data.packageId,
        data.brandName,
        data.contactEmail,
        text(data.targetUrl),
        text(data.brief).slice(0, 5000),
      ],
    );
    return {
      orderId: oid,
      message: "Sponsored content order received. All published pieces are clearly labelled as sponsored.",
    };
  });

// ── CWV history ───────────────────────────────────────────────────
export const recordCwvSampleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { url: string; strategy?: "mobile" | "desktop" }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const url = assertSafeUrl(data.url);
    const strategy = data.strategy === "desktop" ? "desktop" : "mobile";
    let key = "";
    try {
      const s = await q(`select psi_api_key from seo_intelligence_settings where id = 1`);
      key = text(s[0]?.psi_api_key);
    } catch {
      /* */
    }
    const api = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
    api.searchParams.set("url", url);
    api.searchParams.set("strategy", strategy);
    api.searchParams.set("category", "performance");
    if (key) api.searchParams.set("key", key);
    const res = await fetch(api.toString(), { signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`PSI ${res.status}`);
    const json = await res.json();
    const audits = json?.lighthouseResult?.audits || {};
    const perf = num(json?.lighthouseResult?.categories?.performance?.score) * 100;
    const lcp = num(audits["largest-contentful-paint"]?.numericValue);
    const cls = num(audits["cumulative-layout-shift"]?.numericValue);
    const inp = num(audits["interaction-to-next-paint"]?.numericValue);
    const sid = id("cwv_");
    await q(
      `insert into seo_cwv_samples (id, url, strategy, lcp_ms, cls, inp_ms, performance_score)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [sid, url, strategy, lcp, cls, inp, perf],
    );
    // Alert thresholds (rough)
    if (lcp > 4000) {
      await q(
        `insert into seo_cwv_alerts (id, url, metric, threshold, observed) values ($1,$2,'LCP',4000,$3)`,
        [id("al_"), url, lcp],
      );
    }
    if (cls > 0.25) {
      await q(
        `insert into seo_cwv_alerts (id, url, metric, threshold, observed) values ($1,$2,'CLS',0.25,$3)`,
        [id("al_"), url, cls],
      );
    }
    return { id: sid, performance: perf, lcp, cls, inp };
  });

export const listCwvHistoryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { url?: string }) => d || {})
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    if (data.url)
      return q(`select * from seo_cwv_samples where url = $1 order by fetched_at desc limit 30`, [data.url]);
    return q(`select * from seo_cwv_samples order by fetched_at desc limit 50`);
  });

// ── hreflang ──────────────────────────────────────────────────────
export const listLocalesFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(`select * from seo_locales where active = true order by lang_code`);
});

export const saveHreflangFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { canonicalPath: string; langCode: string; localizedPath: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into seo_hreflang_map (id, canonical_path, lang_code, localized_path)
       values ($1,$2,$3,$4)
       on conflict (canonical_path, lang_code) do update set localized_path = excluded.localized_path`,
      [id("hf_"), data.canonicalPath, data.langCode, data.localizedPath],
    );
    return { ok: true };
  });

export const hreflangForPathFn = createServerFn({ method: "GET" })
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => {
    return q(`select lang_code, localized_path from seo_hreflang_map where canonical_path = $1`, [
      data.path,
    ]);
  });

// ── Internal link suggestions ─────────────────────────────────────
export const generateInternalLinkSuggestionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { sourceSlug: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const source = await q(`select title, category from articles where slug = $1 limit 1`, [data.sourceSlug]).catch(
      () => [],
    );
    const cat = text(source[0]?.category);
    const targets = await q(
      `select slug, title from articles where status = 'published' and slug <> $1
       and ($2 = '' or category = $2) order by published_on desc nulls last limit 15`,
      [data.sourceSlug, cat],
    ).catch(() => []);
    let n = 0;
    for (const t of targets) {
      await q(
        `insert into seo_internal_link_suggestions (id, source_slug, target_slug, anchor_text, score, status)
         values ($1,$2,$3,$4,$5,'suggested')`,
        [id("il_"), data.sourceSlug, text(t.slug), text(t.title).slice(0, 80), 10 - n],
      );
      n++;
    }
    return { ok: true, suggestions: n };
  });

export const listInternalLinkSuggestionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { sourceSlug: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    return q(
      `select * from seo_internal_link_suggestions where source_slug = $1 and status = 'suggested' order by score desc`,
      [data.sourceSlug],
    );
  });

// ── Discover / news desk ──────────────────────────────────────────
export const listDiscoverDeskFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const fromGsc = await q(
      `select page as article_slug, sum(clicks)::int as clicks, sum(impressions)::int as impressions
       from seo_gsc_rows where row_type = 'page' and page is not null
       group by page order by sum(clicks) desc limit 30`,
    ).catch(() => []);
    const recent = await q(
      `select slug, title, published_on from articles where status = 'published'
       order by published_on desc nulls last limit 20`,
    ).catch(() => []);
    return { topPages: fromGsc, recentArticles: recent };
  });

export const recordDiscoverStatFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { slug: string; clicks?: number; impressions?: number; date?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(
      `insert into seo_discover_stats (id, article_slug, date, clicks, impressions, source)
       values ($1,$2,coalesce($3::date, current_date),$4,$5,'manual')`,
      [id("ds_"), data.slug, data.date || null, data.clicks ?? 0, data.impressions ?? 0],
    );
    return { ok: true };
  });

// ── Admin overview ────────────────────────────────────────────────
export const seoRevenueSuiteOverviewFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const fixOpen = await q(`select count(*)::int as n from seo_fix_queue where status = 'open'`).catch(
      () => [{ n: 0 }],
    );
    const subs = await q(`select count(*)::int as n from seo_email_subscribers where active = true`).catch(
      () => [{ n: 0 }],
    );
    const prog = await q(`select count(*)::int as n from seo_programmatic_pages where published = true`).catch(
      () => [{ n: 0 }],
    );
    const pr = await q(`select count(*)::int as n from seo_pr_orders where status = 'pending'`).catch(
      () => [{ n: 0 }],
    );
    const bing = await q(`select last_sync_at, (api_key <> '') as configured from seo_bing_settings where id = 1`).catch(
      () => [],
    );
    return {
      openFixItems: num(fixOpen[0]?.n),
      emailSubscribers: num(subs[0]?.n),
      programmaticPages: num(prog[0]?.n),
      pendingPrOrders: num(pr[0]?.n),
      bingConfigured: flag(bing[0]?.configured),
      bingLastSync: text(bing[0]?.last_sync_at),
    };
  });
