/**
 * One-click site content setup for admins.
 * Seeds editorial articles, service categories, provider spaces & live services,
 * and refreshes category metadata — without requiring CLI commands.
 */
import { createHash, randomBytes } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

export async function requireAdminUser(userId: string): Promise<string> {
  return requireAdmin({ userId });
}

async function requireAdmin(context: unknown): Promise<string> {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  const rows = await q<{ role: string }>(
    `select coalesce(role, '') as role from profiles where user_id = $1 limit 1`,
    [userId],
  );
  const role = text(rows[0]?.role);
  if (role !== "admin" && role !== "super_admin") {
    throw new Error("Admin or super admin only");
  }
  return userId;
}

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 90) || "item"
  );
}

function img(seed: string) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed.slice(0, 40))}/1200/630`;
}

function buildArticleBody(title: string, dek: string, sections: { h: string; tips: string[] }[]) {
  const base = slugify(title);
  const parts: string[] = [];
  parts.push(
    `<figure class="article-figure"><img src="${img(base + "-a")}" alt="${title}" loading="lazy" width="1200" height="630" /></figure>`,
  );
  parts.push(
    `<p>${esc(dek)} People who look up this topic usually need steps that survive ordinary busy weeks. The sections below focus on decisions, habits, and checkpoints you can measure.</p>`,
  );
  parts.push(
    `<p>Your situation will differ. Treat each idea as a menu: adopt what fits, adapt what almost fits, and skip the rest. One durable change kept for a month beats a dramatic overhaul abandoned after ten days.</p>`,
  );
  sections.forEach((sec, i) => {
    parts.push(`<h2>${esc(sec.h)}</h2>`);
    parts.push(
      `<p>When working on ${esc(sec.h.toLowerCase())}, write the current state in concrete terms—numbers, frequencies, or observable behaviours. Specific baselines make progress visible.</p>`,
    );
    for (const tip of sec.tips) {
      parts.push(
        `<p>${esc(tip)} Choose the smallest version of the change that still moves the outcome, and schedule a short weekly review so the habit survives imperfect weeks.</p>`,
      );
    }
    parts.push(
      `<p>Write one next action for the next seven days related to ${esc(sec.h.toLowerCase())}, and how you will know it happened.</p>`,
    );
    if (i === 0) {
      parts.push(
        `<figure class="article-figure"><img src="${img(base + "-b")}" alt="${title}" loading="lazy" width="1200" height="630" /></figure>`,
      );
    }
    if (i === 2) {
      parts.push(
        `<figure class="article-figure"><img src="${img(base + "-c")}" alt="${title}" loading="lazy" width="1200" height="630" /></figure>`,
      );
    }
  });
  parts.push(`<h2>Putting it into practice this month</h2>`);
  parts.push(
    `<p>Pick two ideas only. Track them for thirty days. Keep what reduces friction; drop what only adds guilt. Resume at the smallest step after interruptions.</p>`,
  );
  parts.push(
    `<figure class="article-figure"><img src="${img(base + "-d")}" alt="${title}" loading="lazy" width="1200" height="630" /></figure>`,
  );
  parts.push(
    `<p>Sustainable improvement looks like fewer surprises and a slightly larger buffer of time or money than last quarter. Consistency under ordinary conditions is the skill that lasts.</p>`,
  );
  return parts.join("\n");
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function loadCatalog(): { cat: string; title: string; dek: string; sections: { h: string; tips: string[] }[] }[] {
  const candidates = [
    join(process.cwd(), "scripts", "catalog.json"),
    join(process.cwd(), "..", "scripts", "catalog.json"),
  ];
  for (const p of candidates) {
    try {
      if (existsSync(p)) {
        return JSON.parse(readFileSync(p, "utf8"));
      }
    } catch {
      /* */
    }
  }
  // Minimal fallback if catalog file missing
  return [
    {
      cat: "money",
      title: "How to Build a Simple Monthly Budget That Actually Sticks",
      dek: "A practical system for tracking income, fixed costs, and savings.",
      sections: [
        { h: "Start with real take-home numbers", tips: ["Use net pay", "List fixed obligations first"] },
        { h: "Weekly ten-minute review", tips: ["Move leftovers to savings", "Track cash too"] },
        { h: "Irregular income", tips: ["Budget from the lowest month", "Split surplus on purpose"] },
        { h: "Cut waste without misery", tips: ["Cancel unused subscriptions", "Plan staple meals"] },
      ],
    },
    {
      cat: "technology",
      title: "A Practical Cybersecurity Checklist for Small Teams",
      dek: "Passwords, updates, and phishing habits that stop most attacks.",
      sections: [
        { h: "Account security", tips: ["Unique passwords", "Multi-factor authentication"] },
        { h: "Devices and backups", tips: ["Automatic updates", "Tested restores"] },
        { h: "People and messages", tips: ["Pause on urgency", "Verify by second channel"] },
        { h: "Incident readiness", tips: ["One-page response plan", "Revoke access on offboarding"] },
      ],
    },
    {
      cat: "relationships",
      title: "Healthy Boundaries in Early Dating",
      dek: "Pace, privacy, and consent as foundations for connection.",
      sections: [
        { h: "What boundaries are", tips: ["Limits protect dignity", "Reactions to no are information"] },
        { h: "Reliability over charm", tips: ["Watch consistency", "Negotiate pace"] },
        { h: "Money and privacy", tips: ["No early large transfers", "Passwords stay private"] },
        { h: "Consent ongoing", tips: ["Check in", "Move hard talks offline"] },
      ],
    },
    {
      cat: "health",
      title: "Sleep Routines That Support Daytime Energy",
      dek: "Consistent schedules and light exposure for steadier rest.",
      sections: [
        { h: "Fixed wake time", tips: ["Stay within one hour", "Morning light helps"] },
        { h: "Wind-down", tips: ["Short repeated ritual", "Earlier caffeine cutoff"] },
        { h: "Room design", tips: ["Darker quieter cooler", "Avoid clock-watching"] },
        { h: "Daytime support", tips: ["Daytime movement", "Written worry list"] },
      ],
    },
  ];
}

const DEMO_SERVICES: {
  spaceName: string;
  spaceSlug: string;
  city: string;
  categoryId: string;
  services: { title: string; summary: string; priceLabel: string; priceCents: number }[];
}[] = [
  {
    spaceName: "Nairobi Tech Fix",
    spaceSlug: "nairobi-tech-fix",
    city: "Nairobi",
    categoryId: "sc_tech_it",
    services: [
      { title: "Laptop repair and diagnostics", summary: "Hardware checks, software cleanup, and data backup advice for home and office laptops.", priceLabel: "From KES 1,500", priceCents: 150000 },
      { title: "Home Wi-Fi setup", summary: "Router placement, password hardening, and device connection support.", priceLabel: "From KES 2,000", priceCents: 200000 },
      { title: "Office printer & network support", summary: "On-site troubleshooting for small offices in Nairobi.", priceLabel: "From KES 3,000", priceCents: 300000 },
    ],
  },
  {
    spaceName: "Bright Path Tutors",
    spaceSlug: "bright-path-tutors",
    city: "Nairobi",
    categoryId: "sc_edu_tutor",
    services: [
      { title: "KCSE mathematics tutoring", summary: "One-to-one and small group sessions focused on exam techniques.", priceLabel: "From KES 800/hr", priceCents: 80000 },
      { title: "Primary English reading support", summary: "Phonics and comprehension sessions for grades 3–6.", priceLabel: "From KES 600/hr", priceCents: 60000 },
      { title: "University application essay coaching", summary: "Structure, clarity, and proofreading for applications.", priceLabel: "From KES 2,500", priceCents: 250000 },
    ],
  },
  {
    spaceName: "HomeSure Repairs",
    spaceSlug: "homesure-repairs",
    city: "Mombasa",
    categoryId: "sc_home_repair",
    services: [
      { title: "Plumbing leak repair", summary: "Fast response for taps, toilets, and pipe leaks in residential units.", priceLabel: "From KES 1,200", priceCents: 120000 },
      { title: "Electrical socket and lighting fixes", summary: "Licensed basic electrical repairs for homes.", priceLabel: "From KES 1,500", priceCents: 150000 },
      { title: "Door and lock replacement", summary: "Security-focused lock changes and alignment.", priceLabel: "From KES 2,000", priceCents: 200000 },
    ],
  },
  {
    spaceName: "Pixel Craft Studio",
    spaceSlug: "pixel-craft-studio",
    city: "Nairobi",
    categoryId: "sc_tech_web",
    services: [
      { title: "Business website starter package", summary: "Five-page responsive site with contact form and basic SEO setup.", priceLabel: "From KES 25,000", priceCents: 2500000 },
      { title: "Logo and brand kit", summary: "Logo variants, colour palette, and social templates.", priceLabel: "From KES 12,000", priceCents: 1200000 },
      { title: "Landing page for campaigns", summary: "Single high-converting page for offers and lead capture.", priceLabel: "From KES 15,000", priceCents: 1500000 },
    ],
  },
  {
    spaceName: "FitLife Coaching",
    spaceSlug: "fitlife-coaching",
    city: "Kisumu",
    categoryId: "sc_health_fit",
    services: [
      { title: "Personal training starter block", summary: "Eight sessions with programme design for beginners.", priceLabel: "From KES 8,000", priceCents: 800000 },
      { title: "Group outdoor fitness class", summary: "Weekend park sessions focused on strength and mobility.", priceLabel: "From KES 500/class", priceCents: 50000 },
    ],
  },
  {
    spaceName: "Sparkle Clean Co",
    spaceSlug: "sparkle-clean-co",
    city: "Nairobi",
    categoryId: "sc_home_clean",
    services: [
      { title: "Home deep clean", summary: "Kitchen, bathrooms, and living areas with vetted team.", priceLabel: "From KES 4,500", priceCents: 450000 },
      { title: "Office end-of-day clean", summary: "Scheduled cleaning for small offices.", priceLabel: "From KES 3,000", priceCents: 300000 },
    ],
  },
];

export async function runOneClickSetup(adminId: string, data: { includeArticles?: boolean; includeServices?: boolean; maxArticles?: number }) {
    const includeArticles = data.includeArticles !== false;
    const includeServices = data.includeServices !== false;
    const maxArticles = Math.min(180, Math.max(12, num(data.maxArticles) || 180));

    const report: {
      articles: number;
      services: number;
      spaces: number;
      categories: number;
      errors: string[];
      message: string;
    } = { articles: 0, services: 0, spaces: 0, categories: 0, errors: [], message: "" };

    // Desk author
    const authorId = "seed-ledgerline-desk";
    try {
      await q(
        `insert into profiles (user_id, display_name, handle, role, status, referral_code)
         values ($1, 'Ledgerline Desk', 'ledgerline-desk', 'admin', 'active', 'SEEDDESK')
         on conflict (user_id) do nothing`,
        [authorId],
      );
    } catch (e) {
      report.errors.push("profile: " + text((e as Error).message));
    }

    // Article categories table may exist from 0074
    if (includeArticles) {
      try {
        const cats = [
          ["money", "Money & Personal Finance"],
          ["technology", "Technology & Innovation"],
          ["relationships", "Love, Dating & Relationships"],
          ["business", "Business & Entrepreneurship"],
          ["careers", "Careers & Jobs"],
          ["food", "Food & Recipes"],
          ["health", "Health & Wellness"],
          ["fashion", "Fashion & Style"],
          ["family", "Family & Parenting"],
          ["travel", "Travel & Tourism"],
          ["sports", "Sports & Fitness"],
          ["entertainment", "Entertainment"],
          ["music", "Music & Artists"],
          ["education", "Education & Learning"],
          ["home", "Home & Living"],
          ["side-hustles", "Side Hustles"],
          ["news", "News & Current Affairs"],
          ["science", "Science & Discoveries"],
          ["environment", "Environment & Climate"],
          ["cars", "Cars & Transportation"],
          ["digital-tools", "Digital Tools"],
          ["motivation", "Motivation"],
          ["society", "Society"],
          ["shopping", "Shopping"],
          ["real-estate", "Real Estate"],
          ["culture", "Culture"],
          ["true-stories", "True Stories"],
          ["human-interest", "Human Interest"],
          ["digital-marketing", "Digital Marketing"],
          ["agriculture", "Agriculture"],
        ];
        for (const [slug, name] of cats) {
          try {
            await q(
              `insert into article_categories (slug, name, description, seo_title, seo_description, sort_order, enabled)
               values ($1,$2,$3,$4,$5,$6,true)
               on conflict (slug) do update set name = excluded.name, enabled = true`,
              [slug, name, name, name + " · Ledgerline", name, report.categories * 10],
            );
            report.categories++;
          } catch {
            /* table may not exist yet — migration 0074 */
          }
        }
      } catch (e) {
        report.errors.push("categories: " + text((e as Error).message));
      }

      const catalog = loadCatalog().slice(0, maxArticles);
      for (const art of catalog) {
        try {
          const slug = slugify(art.title);
          const id = createHash("sha1").update("clickseed:" + art.cat + ":" + slug).digest("hex").slice(0, 24);
          const body = buildArticleBody(art.title, art.dek, art.sections || []);
          const plain = body.replace(/<[^>]+>/g, " ");
          const wordCount = plain.split(/\s+/).filter(Boolean).length;
          const minutes = Math.max(6, Math.round(wordCount / 180));
          const cover = img(slug + "-cover");
          const photos = JSON.stringify(
            [1, 2, 3, 4].map((n) => ({ url: img(slug + "-" + n), caption: art.title })),
          );
          await q(
            `insert into articles (
               id, author_id, title, slug, dek, body, category, status,
               monetized, featured, views, minutes, published_at,
               cover_url, photos, word_count, seo_title, seo_description
             ) values (
               $1,$2,$3,$4,$5,$6,$7,'approved',
               true, $8, 0, $9, now() - ($10 || ' hours')::interval,
               $11, $12, $13, $14, $15
             )
             on conflict (slug) do update set
               title = excluded.title, dek = excluded.dek, body = excluded.body,
               category = excluded.category, status = 'approved',
               cover_url = excluded.cover_url, photos = excluded.photos,
               word_count = excluded.word_count, minutes = excluded.minutes,
               published_at = coalesce(articles.published_at, excluded.published_at)`,
            [
              id,
              authorId,
              art.title,
              slug,
              art.dek,
              body,
              art.cat,
              report.articles < 6,
              minutes,
              String((report.articles % 48) + 1),
              cover,
              photos,
              wordCount,
              art.title + " · Ledgerline",
              art.dek.slice(0, 155),
            ],
          );
          report.articles++;
        } catch (e) {
          report.errors.push("article " + art.title.slice(0, 40) + ": " + text((e as Error).message));
        }
      }
    }

    if (includeServices) {
      // Ensure space categories exist (from migration inserts)
      for (const demo of DEMO_SERVICES) {
        try {
          const spaceId = createHash("sha1").update("space:" + demo.spaceSlug).digest("hex").slice(0, 24);
          await q(
            `insert into provider_spaces (
               id, user_id, slug, display_name, tagline, about_md, city, country,
               phone, email, status, plan_key, category_id, cover_url, logo_url
             ) values (
               $1,$2,$3,$4,$5,$6,$7,'KE',$8,$9,'active','basic',$10,$11,$12
             )
             on conflict (slug) do update set
               display_name = excluded.display_name, status = 'active',
               city = excluded.city, updated_at = now()`,
            [
              spaceId,
              adminId,
              demo.spaceSlug,
              demo.spaceName,
              "Trusted local provider on Ledgerline",
              `## About ${demo.spaceName}\n\nDemo provider profile seeded for marketplace display. Replace with real business details when ready.`,
              demo.city,
              "+254700000000",
              "hello@" + demo.spaceSlug + ".example",
              demo.categoryId,
              img(demo.spaceSlug + "-cover"),
              img(demo.spaceSlug + "-logo"),
            ],
          );
          report.spaces++;

          for (const svc of demo.services) {
            const sslug = slugify(svc.title);
            const sid = createHash("sha1").update("svc:" + demo.spaceSlug + ":" + sslug).digest("hex").slice(0, 24);
            await q(
              `insert into provider_services (
                 id, space_id, user_id, category_id, title, slug, summary, body_md,
                 price_cents, price_label, currency, location, availability, status,
                 featured, cover_url, published_at
               ) values (
                 $1,$2,$3,$4,$5,$6,$7,$8,
                 $9,$10,'KES',$11,'available','live',
                 $12,$13, now()
               )
               on conflict (space_id, slug) do update set
                 title = excluded.title, summary = excluded.summary, status = 'live',
                 price_cents = excluded.price_cents, price_label = excluded.price_label,
                 published_at = coalesce(provider_services.published_at, now())`,
              [
                sid,
                spaceId,
                adminId,
                demo.categoryId,
                svc.title,
                sslug,
                svc.summary,
                `## ${svc.title}\n\n${svc.summary}\n\n### What you get\n- Clear scope and pricing\n- Local provider in ${demo.city}\n- Contact via Ledgerline enquiry\n\n*Demo listing — update with your real offer.*`,
                svc.priceCents,
                svc.priceLabel,
                demo.city,
                report.services < 4,
                img(sslug + "-svc"),
              ],
            );
            report.services++;
          }
        } catch (e) {
          report.errors.push("space " + demo.spaceSlug + ": " + text((e as Error).message));
        }
      }
    }

    report.message = `Setup complete: ${report.articles} articles, ${report.spaces} provider spaces, ${report.services} live services, ${report.categories} article categories.${
      report.errors.length ? ` (${report.errors.length} warnings)` : ""
    } Open Home, Categories, and Services to see content.`;

    try {
      await q(
        `insert into fin_audit_log (actor_id, action, entity_type, entity_id, reason)
         values ($1,'one_click_setup','site','content',$2)`,
        [adminId, report.message.slice(0, 500)],
      );
    } catch {
      /* optional */
    }

    return report;
}

export async function setupStatus() {
    let articles = 0;
    let services = 0;
    let spaces = 0;
    try {
      const a = await q<{ c: number }>(`select count(*)::int as c from articles where status = 'approved'`);
      articles = num(a[0]?.c);
    } catch {
      /* */
    }
    try {
      const s = await q<{ c: number }>(`select count(*)::int as c from provider_services where status = 'live'`);
      services = num(s[0]?.c);
    } catch {
      /* */
    }
    try {
      const sp = await q<{ c: number }>(`select count(*)::int as c from provider_spaces where status = 'active'`);
      spaces = num(sp[0]?.c);
    } catch {
      /* */
    }
    return { articles, services, spaces };
}


// ── Database migrations from Desk (admin only) ───────────────────────────
function migrationsDir(): string {
  return join(process.cwd(), "migrations");
}

function migrationName(path: string) {
  return path.split("/").pop() ?? path;
}

function pendingMigrationNames(entries: string[], applied: string[]) {
  const done = new Set(applied);
  return entries
    .filter((e) => e.endsWith(".sql") && !e.includes("/"))
    .map((e) => migrationName(e))
    .filter((n) => !done.has(n))
    .sort();
}

export async function migrationStatus() {
    let applied: string[] = [];
    try {
      await q(
        `CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
      );
      const rows = await q<{ name: string }>(`SELECT name FROM _migrations ORDER BY name`);
      applied = rows.map((r) => text(r.name));
    } catch (e) {
      return { applied: [], pending: [], error: text((e as Error).message) };
    }
    let entries: string[] = [];
    try {
      entries = await readdir(migrationsDir());
    } catch {
      entries = [];
    }
    const pending = pendingMigrationNames(entries, applied);
    return { applied, pending, appliedCount: applied.length, pendingCount: pending.length };
}

export async function runMigrations(adminId: string) {
    const dir = migrationsDir();
    let entries: string[] = [];
    try {
      entries = await readdir(dir);
    } catch {
      return { applied: [] as string[], failed: null as string | null, message: "No migrations/ directory found." };
    }

    await q(
      `CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
    );
    const appliedRows = await q<{ name: string }>(`SELECT name FROM _migrations`);
    const already = appliedRows.map((r) => text(r.name));
    const pending = pendingMigrationNames(entries, already);
    const newly: string[] = [];
    let failed: string | null = null;
    let errorDetail = "";

    for (const name of pending) {
      const sqlText = await readFile(join(dir, name), "utf8");
      // Each file runs in one transaction: a failure leaves no half-applied change.
      const WRAP_PREFIX = "BEGIN;\n";
      try {
        await q(WRAP_PREFIX + sqlText + "\nCOMMIT;");
        await q(`INSERT INTO _migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`, [name]);
        newly.push(name);
      } catch (e) {
        const err = e as { message?: string; position?: string | number };
        // Show the SQL around the failing position, so the exact statement can be fixed.
        const pos = Number(err.position) - WRAP_PREFIX.length;
        const excerpt =
          Number.isFinite(pos) && pos >= 0
            ? sqlText.slice(Math.max(0, pos - 160), pos + 120).replace(/\s+/g, " ").trim()
            : "";
        failed = name;
        errorDetail = text(err.message) + (excerpt ? ` — near: "${excerpt}"` : "");
        try {
          await q("ROLLBACK");
        } catch {
          /* no open transaction */
        }
        try {
          await q(
            `insert into migration_run_errors (migration_name, error_message, sql_excerpt)
             values ($1,$2,$3)`,
            [name, errorDetail.slice(0, 2000), excerpt.slice(0, 1000)],
          );
        } catch {
          /* */
        }
        break;
      }
    }

    try {
      await q(
        `insert into fin_audit_log (actor_id, action, entity_type, entity_id, reason)
         values ($1,'run_migrations','database','migrations',$2)`,
        [adminId, `applied ${newly.length}: ${newly.join(", ")}`.slice(0, 500)],
      );
    } catch {
      /* */
    }

    const message = failed
      ? `Stopped at ${failed}: ${errorDetail}. Applied before failure: ${newly.join(", ") || "none"}.`
      : newly.length
        ? `Applied ${newly.length} migration(s): ${newly.join(", ")}.`
        : "Database is already up to date — no pending migrations.";

    return { applied: newly, failed, message };
}


export const listMigrationErrorsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    try {
      return await q(
        `select * from migration_run_errors where resolved = false order by created_at desc limit 30`,
      );
    } catch {
      return [];
    }
  });

export const resolveMigrationErrorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    await q(`update migration_run_errors set resolved = true where id = $1`, [text(data.id)]);
    return { ok: true };
  });
