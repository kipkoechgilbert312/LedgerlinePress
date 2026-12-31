/**
 * Sample CVs gallery — admin & employers publish examples shown on /jobs.
 * Rendered with the same premium templates as the paid CV builder.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { renderPremiumCvHtml, type CvTplPayload } from "./cv-templates";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export const SAMPLE_CV_CATEGORIES = [
  { key: "health", label: "Health CV" },
  { key: "it", label: "IT CV" },
  { key: "finance", label: "Finance CV" },
  { key: "sales", label: "Sales CV" },
  { key: "hr", label: "HR CV" },
  { key: "education", label: "Education CV" },
  { key: "engineering", label: "Engineering CV" },
  { key: "marketing", label: "Marketing CV" },
  { key: "legal", label: "Legal CV" },
  { key: "hospitality", label: "Hospitality CV" },
  { key: "media", label: "Media & Journalism CV" },
  { key: "general", label: "General professional" },
] as const;

export type SampleCv = {
  id: string;
  title: string;
  category: string;
  summary: string;
  guidance: string;
  templateId: string;
  payload: CvTplPayload;
  status: string;
  publishedBy: string | null;
  publisherRole: string;
  companyName: string;
  sortOrder: number;
  publishedAt: string | null;
  createdAt: string;
};

async function ensure() {
  const sql = await getSql();
  await sql`
    create table if not exists sample_cvs (
      id text primary key,
      title text not null,
      category text not null default 'general',
      summary text not null default '',
      guidance text not null default '',
      template_id text not null default 'executive',
      payload jsonb not null default '{}'::jsonb,
      status text not null default 'draft',
      published_by text,
      publisher_role text not null default 'admin',
      company_name text not null default '',
      sort_order int not null default 0,
      published_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `.catch(() => null);
}

function mapRow(r: any): SampleCv {
  let payload = r.payload;
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      payload = {};
    }
  }
  return {
    id: text(r.id),
    title: text(r.title),
    category: text(r.category) || "general",
    summary: text(r.summary),
    guidance: text(r.guidance),
    templateId: text(r.template_id) || "executive",
    payload: (payload || {}) as CvTplPayload,
    status: text(r.status) || "draft",
    publishedBy: r.published_by ? text(r.published_by) : null,
    publisherRole: text(r.publisher_role) || "admin",
    companyName: text(r.company_name),
    sortOrder: num(r.sort_order),
    publishedAt: r.published_at ? String(r.published_at) : null,
    createdAt: r.created_at ? String(r.created_at) : "",
  };
}

export async function actorContext(userId: string) {
  const sql = await getSql();
  const rows = await sql`
    select role, job_role, account_type, company_name, display_name
    from profiles where user_id = ${userId} limit 1
  `;
  const r = rows[0] || {};
  const role = text(r.role);
  const jobRole = text(r.job_role);
  const accountType = text(r.account_type);
  const isAdmin = ["admin", "super_admin", "editor"].includes(role);
  const isEmployer =
    role === "employer" || jobRole === "employer" || accountType === "employer";
  return {
    isAdmin,
    isEmployer,
    canPublish: isAdmin || isEmployer,
    companyName: text(r.company_name) || text(r.display_name),
    role: isAdmin ? "admin" : isEmployer ? "employer" : role,
  };
}

export async function listPublishedSampleCvs(category?: string): Promise<SampleCv[]> {
  await ensure();
  await ensureCategories();
  const sql = await getSql();
  const cat = text(category);
  // Samples show only when their category is switched on in the admin.
  const rows = cat
    ? await sql`
        select * from sample_cvs
        where status = 'published'
          and lower(category) = lower(${cat})
          and lower(category) in (select lower(key) from sample_cv_categories where active = true)
        order by sort_order asc, published_at desc nulls last
        limit 60
      `
    : await sql`
        select * from sample_cvs
        where status = 'published'
          and lower(category) in (select lower(key) from sample_cv_categories where active = true)
        order by sort_order asc, published_at desc nulls last
        limit 60
      `;
  return rows.map(mapRow);
}

export async function listAllSampleCvs(actorId: string): Promise<SampleCv[]> {
  await ensure();
  const ctx = await actorContext(actorId);
  if (!ctx.canPublish) throw new Error("Only admins and employers can manage sample CVs");
  const sql = await getSql();
  if (ctx.isAdmin) {
    const rows = await sql`select * from sample_cvs order by updated_at desc limit 200`;
    return rows.map(mapRow);
  }
  const rows = await sql`
    select * from sample_cvs
    where published_by = ${actorId}
    order by updated_at desc
    limit 100
  `;
  return rows.map(mapRow);
}

export type SampleCvInput = {
  id?: string;
  title: string;
  category: string;
  summary: string;
  guidance: string;
  templateId?: string;
  payload: CvTplPayload;
  status?: string;
  sortOrder?: number;
};

export async function saveSampleCv(actorId: string, input: SampleCvInput): Promise<SampleCv> {
  await ensure();
  const ctx = await actorContext(actorId);
  if (!ctx.canPublish) throw new Error("Only admins and employers can publish sample CVs");
  const sql = await getSql();
  const id = text(input.id) || crypto.randomUUID();
  const status = text(input.status) || "draft";
  if (status === "published" && !ctx.canPublish) throw new Error("Not allowed to publish");
  const existing = await sql`select published_by from sample_cvs where id = ${id} limit 1`;
  if (existing[0] && !ctx.isAdmin && text(existing[0].published_by) !== actorId) {
    throw new Error("You can only edit your own sample CVs");
  }
  const publishedAt = status === "published" ? new Date().toISOString() : null;
  await sql`
    insert into sample_cvs (
      id, title, category, summary, guidance, template_id, payload, status,
      published_by, publisher_role, company_name, sort_order, published_at, updated_at
    ) values (
      ${id},
      ${text(input.title).slice(0, 160)},
      ${text(input.category).slice(0, 40) || "general"},
      ${text(input.summary).slice(0, 2000)},
      ${text(input.guidance).slice(0, 4000)},
      ${text(input.templateId) || "executive"},
      ${JSON.stringify(input.payload || {})}::jsonb,
      ${status},
      ${actorId},
      ${ctx.role},
      ${ctx.companyName.slice(0, 120)},
      ${num(input.sortOrder)},
      ${publishedAt},
      now()
    )
    on conflict (id) do update set
      title = excluded.title,
      category = excluded.category,
      summary = excluded.summary,
      guidance = excluded.guidance,
      template_id = excluded.template_id,
      payload = excluded.payload,
      status = excluded.status,
      sort_order = excluded.sort_order,
      published_at = case when excluded.status = 'published' then coalesce(sample_cvs.published_at, now()) else sample_cvs.published_at end,
      company_name = excluded.company_name,
      updated_at = now()
  `;
  const rows = await sql`select * from sample_cvs where id = ${id}`;
  return mapRow(rows[0]);
}

export async function deleteSampleCv(actorId: string, id: string) {
  const ctx = await actorContext(actorId);
  if (!ctx.canPublish) throw new Error("Not allowed");
  const sql = await getSql();
  if (ctx.isAdmin) {
    await sql`delete from sample_cvs where id = ${id}`;
  } else {
    await sql`delete from sample_cvs where id = ${id} and published_by = ${actorId}`;
  }
  return "Deleted";
}

export function renderSampleCvHtml(sample: SampleCv, locked = true) {
  return renderPremiumCvHtml(
    { ...sample.payload, templateId: sample.templateId },
    { locked, templateId: sample.templateId },
  );
}


async function ensureCategories() {
  const sql = await getSql();
  await sql`
    create table if not exists sample_cv_categories (
      id text primary key,
      key text not null unique,
      label text not null,
      sort_order int not null default 0,
      active boolean not null default true,
      created_at timestamptz not null default now()
    )
  `.catch(() => null);
  await sql`
    insert into sample_cv_categories (id, key, label, sort_order) values
      ('sc-health', 'health', 'Health CV', 1),
      ('sc-it', 'it', 'IT CV', 2),
      ('sc-finance', 'finance', 'Finance CV', 3),
      ('sc-sales', 'sales', 'Sales CV', 4),
      ('sc-hr', 'hr', 'HR CV', 5),
      ('sc-education', 'education', 'Education CV', 6),
      ('sc-engineering', 'engineering', 'Engineering CV', 7),
      ('sc-marketing', 'marketing', 'Marketing CV', 8),
      ('sc-legal', 'legal', 'Legal CV', 9),
      ('sc-hospitality', 'hospitality', 'Hospitality CV', 10),
      ('sc-media', 'media', 'Media & Journalism CV', 11),
      ('sc-general', 'general', 'General professional', 12)
    on conflict (key) do nothing
  `.catch(() => null);
}

export async function listSampleCvCategories(activeOnly = false) {
  await ensureCategories();
  const sql = await getSql();
  const rows = activeOnly
    ? await sql`select * from sample_cv_categories where active = true order by sort_order asc, label asc`
    : await sql`select * from sample_cv_categories order by sort_order asc, label asc`;
  return rows.map((r: any) => ({
    id: text(r.id),
    key: text(r.key),
    label: text(r.label),
    sortOrder: num(r.sort_order),
    active: r.active !== false && r.active !== "f",
  }));
}

export async function saveSampleCvCategory(actorId: string, input: { id?: string; key: string; label: string; sortOrder?: number; active?: boolean }) {
  const ctx = await actorContext(actorId);
  if (!ctx.isAdmin) throw new Error("Only admins can manage CV categories");
  await ensureCategories();
  const sql = await getSql();
  const id = text(input.id) || crypto.randomUUID();
  const key = text(input.key).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40) || "general";
  await sql`
    insert into sample_cv_categories (id, key, label, sort_order, active)
    values (${id}, ${key}, ${text(input.label).slice(0, 80)}, ${num(input.sortOrder)}, ${input.active !== false})
    on conflict (key) do update set
      label = excluded.label,
      sort_order = excluded.sort_order,
      active = excluded.active
  `;
  return listSampleCvCategories(false);
}

export async function deleteSampleCvCategory(actorId: string, idOrKey: string) {
  const ctx = await actorContext(actorId);
  if (!ctx.isAdmin) throw new Error("Only admins can delete CV categories");
  await ensureCategories();
  const sql = await getSql();
  const [cat] = await sql`select key from sample_cv_categories where id = ${idOrKey} or key = ${idOrKey} limit 1`;
  if (!cat) return listSampleCvCategories(false);
  if (cat.key === "general") throw new Error("General professional is the fallback category. Hide it instead of deleting it.");
  // Samples in the deleted category move to the fallback, so none are left without a category.
  await sql`update sample_cvs set category = 'general', updated_at = now() where lower(category) = lower(${cat.key})`;
  await sql`delete from sample_cv_categories where key = ${cat.key}`;
  return listSampleCvCategories(false);
}


export const listPublishedSampleCvsFn = createServerFn({ method: "GET" })
  .validator((d?: { category?: string }) => d || {})
  .handler(async ({ data }) => {
    const list = await listPublishedSampleCvs(data?.category);
    const cats = await listSampleCvCategories(true);
    return {
      categories: cats.length ? cats : SAMPLE_CV_CATEGORIES,
      samples: list.map((s) => ({
        ...s,
        previewHtml: renderSampleCvHtml(s, true),
      })),
    };
  });

export const listManageSampleCvsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const uid = (context as any).userId;
    const list = await listAllSampleCvs(uid);
    const ctx = await actorContext(uid);
    const cats = await listSampleCvCategories(ctx.isAdmin ? false : true);
    return { categories: cats.length ? cats : SAMPLE_CV_CATEGORIES, samples: list };
  });

export const saveSampleCvFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: SampleCvInput) => d)
  .handler(async ({ context, data }) => {
    const row = await saveSampleCv((context as any).userId, data);
    return { ok: true as const, sample: row, message: "Sample CV saved." };
  });

export const deleteSampleCvFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    await deleteSampleCv((context as any).userId, data.id);
    return { ok: true as const, message: "Deleted." };
  });

export const listSampleCvCategoriesFn = createServerFn({ method: "GET" })
  .handler(async () => listSampleCvCategories(true));

export const saveSampleCvCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; key: string; label: string; sortOrder?: number; active?: boolean }) => d)
  .handler(async ({ context, data }) => {
    const cats = await saveSampleCvCategory((context as any).userId, data);
    return { ok: true as const, categories: cats };
  });

export const deleteSampleCvCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    const cats = await deleteSampleCvCategory((context as any).userId, data.id);
    return { ok: true as const, categories: cats };
  });
