/**
 * Admin-managed Career Resources hub links (no hardcoded public items).
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

async function ensureTable() {
  const sql = await getSql();
  await sql`
    create table if not exists career_resources (
      id text primary key,
      title text not null,
      summary text not null default '',
      href text not null default '',
      category text not null default 'general',
      sort_order int not null default 0,
      active boolean not null default true,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `;
}

async function isStaff(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  const role = text(rows[0]?.role).toLowerCase();
  return role === "admin" || role === "super_admin" || role === "editor";
}

export const listCareerResourcesFn = createServerFn({ method: "GET" })
  .validator((d: { all?: boolean } = {}) => d)
  .handler(async ({ data }) => {
    try {
      await ensureTable();
      const sql = await getSql();
      const rows = data.all
        ? await sql`select * from career_resources order by sort_order, title`
        : await sql`select * from career_resources where active = true order by sort_order, title`;
      return {
        resources: (rows || []).map((r: any) => ({
          id: text(r.id),
          title: text(r.title),
          summary: text(r.summary),
          href: text(r.href),
          category: text(r.category) || "general",
          sortOrder: num(r.sort_order),
          active: flag(r.active),
        })),
      };
    } catch (e) {
      console.error("[listCareerResourcesFn]", e);
      return { resources: [] };
    }
  });

export const adminSaveCareerResourceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      title: string;
      summary?: string;
      href: string;
      category?: string;
      sortOrder?: number;
      active?: boolean;
    }) => d,
  )
  .handler(async ({ context, data }) => {
    const userId = (context as any).userId as string;
    if (!(await isStaff(userId))) throw new Error("Staff only");
    await ensureTable();
    const sql = await getSql();
    const id = text(data.id) || crypto.randomUUID();
    await sql`
      insert into career_resources (id, title, summary, href, category, sort_order, active, updated_at)
      values (
        ${id},
        ${text(data.title).slice(0, 120)},
        ${text(data.summary).slice(0, 500)},
        ${text(data.href).slice(0, 500)},
        ${text(data.category || "general").slice(0, 60)},
        ${Math.round(num(data.sortOrder))},
        ${data.active !== false},
        now()
      )
      on conflict (id) do update set
        title = excluded.title,
        summary = excluded.summary,
        href = excluded.href,
        category = excluded.category,
        sort_order = excluded.sort_order,
        active = excluded.active,
        updated_at = now()
    `;
    return { ok: true, id };
  });

export const adminDeleteCareerResourceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    const userId = (context as any).userId as string;
    if (!(await isStaff(userId))) throw new Error("Staff only");
    await ensureTable();
    const sql = await getSql();
    await sql`delete from career_resources where id = ${text(data.id)}`;
    return { ok: true };
  });
