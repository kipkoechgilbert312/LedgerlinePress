import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function clean(s: string, max: number) {
  return s.trim().replace(/\s+/g, " ").slice(0, max);
}

export async function submitContentReport(input: {
  articleId?: string;
  kind: string;
  email: string;
  name: string;
  detail: string;
}): Promise<string> {
  const sql = await getSql();
  const kind = ["inaccuracy", "plagiarism", "copyright", "harassment", "spam", "other"].includes(input.kind)
    ? input.kind
    : "other";
  const email = clean(input.email, 120).toLowerCase();
  const detail = clean(input.detail, 2000);
  if (detail.length < 12) throw new Error("Please describe the issue in a few sentences.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email.");
  const id = crypto.randomUUID();
  await sql`
    insert into content_reports (id, article_id, kind, reporter_email, reporter_name, detail)
    values (
      ${id},
      ${input.articleId || null},
      ${kind},
      ${email},
      ${clean(input.name, 80)},
      ${detail}
    )
  `;
  return "Report received. Editors will review it.";
}

export async function listContentReports(status?: string) {
  const sql = await getSql();
  const rows = status
    ? await sql`select * from content_reports where status = ${status} order by created_at desc limit 100`
    : await sql`select * from content_reports order by created_at desc limit 100`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    articleId: text(r.article_id),
    kind: text(r.kind),
    email: text(r.reporter_email),
    name: text(r.reporter_name),
    detail: text(r.detail),
    status: text(r.status),
    adminNote: text(r.admin_note),
    createdAt: text(r.created_at),
  }));
}

export async function resolveContentReport(adminId: string, id: string, status: string, note: string) {
  const sql = await getSql();
  const st = ["reviewing", "resolved", "dismissed"].includes(status) ? status : "resolved";
  await sql`
    update content_reports
    set status = ${st},
        admin_note = ${clean(note, 500)},
        resolved_at = case when ${st} in ('resolved', 'dismissed') then now() else resolved_at end
    where id = ${id}
  `;
  try {
    await sql`
      insert into audit_log (id, actor_id, action, target, detail)
      values (${crypto.randomUUID()}, ${adminId}, ${"content-report-" + st}, ${id}, ${clean(note, 200)})
    `;
  } catch { /* */ }
}

export const submitReportFn = createServerFn({ method: "POST" })
  .validator((input: {
    articleId?: string;
    kind: string;
    email: string;
    name: string;
    detail: string;
  }) => input)
  .handler(async ({ data }) => submitContentReport(data));

export const listReportsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (!["admin", "editor"].includes(String(rows[0]?.role))) throw new Error("Editors only.");
    return listContentReports();
  });

export const resolveReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; status: string; note: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (!["admin", "editor"].includes(String(rows[0]?.role))) throw new Error("Editors only.");
    await resolveContentReport((context as any).userId, data.id, data.status, data.note);
    return { ok: true };
  });
