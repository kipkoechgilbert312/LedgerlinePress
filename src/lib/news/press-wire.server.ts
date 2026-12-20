/**
 * Press release wire — companies pay to distribute releases.
 */
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { collectPayment, newId, recordPlatformSale } from "./marketplace-pay.server";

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
function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || newId().slice(0, 8)
  );
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function requireUser(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

const STAFF = new Set(["admin", "super_admin", "editor"]);
async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

async function wireEnabled() {
  try {
    const rows = await q(
      `select coalesce(press_wire_enabled, true) as e, coalesce(press_wire_moderation, 'review') as m
       from site_settings where id = 1`,
    );
    return {
      enabled: rows[0]?.e == null ? true : flag(rows[0].e),
      moderation: text(rows[0]?.m) === "open" ? "open" : "review",
    };
  } catch {
    return { enabled: true, moderation: "review" as const };
  }
}

export const listPressPackagesFn = createServerFn({ method: "GET" }).handler(async () => {
  const cfg = await wireEnabled();
  const rows = await q(
    `select * from press_release_packages where active = true order by sort_order, price_cents`,
  ).catch(() => []);
  return {
    enabled: cfg.enabled,
    packages: rows.map((r) => ({
      id: text(r.id),
      name: text(r.name),
      description: text(r.description),
      priceCents: num(r.price_cents),
      currency: text(r.currency) || "KES",
      daysFeatured: num(r.days_featured),
      includeHomepage: flag(r.include_homepage),
      includeNewsletter: flag(r.include_newsletter),
    })),
  };
});

export const listPressReleasesFn = createServerFn({ method: "GET" })
  .validator((d: { q?: string; limit?: number } = {}) => d)
  .handler(async ({ data }) => {
    const cfg = await wireEnabled();
    if (!cfg.enabled) return { releases: [] };
    const limit = Math.min(40, Math.max(1, num(data.limit) || 20));
    const search = text(data.q).trim();
    let sql = `
      select id, company_name, title, slug, summary, package_id, featured_until, published_at, views
      from press_releases
      where status = 'published'`;
    const params: unknown[] = [];
    if (search) {
      sql += ` and (title ilike $1 or company_name ilike $1 or summary ilike $1)`;
      params.push(`%${search.slice(0, 120)}%`);
    }
    sql += ` order by
      case when featured_until is not null and featured_until > now() then 0 else 1 end,
      published_at desc nulls last
      limit ${limit}`;
    const rows = await q(sql, params).catch(() => []);
    return {
      releases: rows.map((r) => ({
        id: text(r.id),
        companyName: text(r.company_name),
        title: text(r.title),
        slug: text(r.slug),
        summary: text(r.summary),
        packageId: text(r.package_id),
        featuredUntil: text(r.featured_until),
        publishedAt: text(r.published_at),
        views: num(r.views),
        featured: r.featured_until != null && new Date(String(r.featured_until)) > new Date(),
      })),
    };
  });

export const getPressReleaseFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(
      `select * from press_releases where slug = $1 or id = $1 limit 1`,
      [text(data.slug)],
    );
    if (!rows[0] || text(rows[0].status) !== "published") throw new Error("Release not found");
    await q(`update press_releases set views = views + 1 where id = $1`, [text(rows[0].id)]).catch(
      () => null,
    );
    let media: string[] = [];
    try {
      media = JSON.parse(text(rows[0].media_urls) || "[]");
    } catch {
      media = [];
    }
    return {
      release: {
        id: text(rows[0].id),
        companyName: text(rows[0].company_name),
        title: text(rows[0].title),
        slug: text(rows[0].slug),
        summary: text(rows[0].summary),
        body: text(rows[0].body),
        media,
        publishedAt: text(rows[0].published_at),
        contactEmail: text(rows[0].contact_email),
      },
    };
  });

export const submitPressReleaseFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      packageId: string;
      companyName: string;
      contactEmail?: string;
      contactPhone?: string;
      title: string;
      summary?: string;
      body: string;
      mediaUrls?: string[];
      payMethod?: string;
      phone?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const cfg = await wireEnabled();
    if (!cfg.enabled) throw new Error("Press wire is disabled.");
    const packs = await q(
      `select * from press_release_packages where id = $1 and active = true`,
      [text(data.packageId)],
    );
    if (!packs[0]) throw new Error("Package not found.");
    const pack = packs[0];
    const price = num(pack.price_cents);
    const title = text(data.title).trim().slice(0, 200);
    if (title.length < 8) throw new Error("Title too short.");
    const body = text(data.body).trim();
    if (body.length < 40) throw new Error("Release body is too short.");

    const rid = newId();
    let slug = slugify(title);
    const clash = await q(`select 1 from press_releases where slug = $1`, [slug]);
    if (clash[0]) slug = `${slug}-${rid.slice(0, 4)}`;

    const pay = await collectPayment({
      userId,
      amountCents: price,
      payMethod: data.payMethod,
      phone: data.phone,
      accountRef: `PR-${rid.slice(0, 8)}`,
      description: `Press ${text(pack.name)}`.slice(0, 13),
    });

    let status = "pending_payment";
    if (pay.status === "paid") {
      status = cfg.moderation === "open" ? "published" : "pending_review";
    }

    const featuredUntil =
      pay.status === "paid"
        ? new Date(Date.now() + num(pack.days_featured) * 86400000).toISOString()
        : null;

    await q(
      `insert into press_releases (
         id, company_name, contact_email, contact_phone, title, slug, summary, body, media_urls,
         package_id, amount_cents, payment_method, payment_ref, status, submitted_by,
         featured_until, published_at
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
      [
        rid,
        text(data.companyName).slice(0, 160),
        text(data.contactEmail).slice(0, 120),
        text(data.contactPhone).slice(0, 40),
        title,
        slug,
        text(data.summary).slice(0, 500),
        body.slice(0, 50000),
        JSON.stringify((data.mediaUrls || []).slice(0, 8).map((u) => text(u).slice(0, 2000))),
        text(pack.id),
        price,
        pay.payMethod,
        pay.checkoutRequestId || "",
        status,
        userId,
        featuredUntil,
        status === "published" ? new Date().toISOString() : null,
      ],
    );

    if (pay.status === "paid") {
      await recordPlatformSale({
        userId,
        amountCents: price,
        sourceType: "press_wire",
        sourceId: rid,
        note: text(pack.name),
      });
    }

    return {
      id: rid,
      slug,
      status: pay.status === "paid" ? status : pay.status,
      message:
        pay.status === "paid"
          ? status === "published"
            ? "Release published on the wire."
            : "Payment received. Release is under review."
          : pay.message,
      payment: pay,
    };
  });

export const confirmPressPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { releaseId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const rows = await q(`select * from press_releases where id = $1`, [text(data.releaseId)]);
    if (!rows[0]) throw new Error("Not found");
    if (text(rows[0].submitted_by) !== userId) await requireStaff(userId);
    if (["published", "pending_review"].includes(text(rows[0].status))) return { ok: true };
    const cfg = await wireEnabled();
    const pack = await q(`select days_featured from press_release_packages where id = $1`, [
      text(rows[0].package_id),
    ]);
    const days = num(pack[0]?.days_featured) || 7;
    const status = cfg.moderation === "open" ? "published" : "pending_review";
    await q(
      `update press_releases set status = $2, featured_until = now() + ($3 || ' days')::interval,
         published_at = case when $2 = 'published' then now() else published_at end
       where id = $1`,
      [text(data.releaseId), status, days],
    );
    await recordPlatformSale({
      userId: text(rows[0].submitted_by),
      amountCents: num(rows[0].amount_cents),
      sourceType: "press_wire",
      sourceId: text(data.releaseId),
      note: "Press release",
    });
    return { ok: true, status };
  });

export const adminReviewPressReleaseFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { releaseId: string; status: "published" | "rejected" }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update press_releases set status = $2,
         published_at = case when $2 = 'published' then coalesce(published_at, now()) else published_at end
       where id = $1`,
      [text(data.releaseId), data.status],
    );
    return { ok: true };
  });
