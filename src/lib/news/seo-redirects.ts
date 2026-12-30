import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { redirectProblem, trimSlash, type Redirect } from "./seo-redirect-rules.ts";

async function db() {
  const { getSql } = await import("@/lib/db");
  return getSql();
}
async function admin(userId: string) {
  const sql = await db();
  const r = await sql`select role from profiles where user_id = ${userId} limit 1`;
  if (!["admin", "super_admin"].includes(String(r[0]?.role))) throw new Error("Admins only.");
  return sql;
}

let cache: { at: number; rows: Redirect[] } = { at: 0, rows: [] };
export async function loadRedirects(): Promise<Redirect[]> {
  if (Date.now() - cache.at > 60_000) {
    try {
      const sql = await db();
      cache = { at: Date.now(), rows: (await sql`select from_path, to_path from seo_path_redirects`) as any };
    } catch {
      cache = { at: Date.now(), rows: cache.rows };
    }
  }
  return cache.rows;
}

export const seoHealthFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await admin(context.userId);
    return {
      redirects: await sql`select from_path, to_path from seo_path_redirects order by created_at desc limit 200`,
      log: await sql`select id, action, detail, created_at::text as at from seo_audit_log order by id desc limit 20`,
      duplicates: await sql`
        select coalesce(nullif(seo_title, ''), title) as title, count(*)::int as n from articles
        where status in ('approved','published') group by 1 having count(*) > 1 order by 2 desc limit 20`,
    };
  });

export const seoRedirectSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { from: string; to: string; remove?: boolean }) => d)
  .handler(async ({ context, data }) => {
    const sql = await admin(context.userId);
    const from = trimSlash(String(data.from).trim());
    const to = trimSlash(String(data.to).trim());
    if (data.remove) {
      await sql`delete from seo_path_redirects where from_path = ${from}`;
    } else {
      const rows = (await sql`select from_path, to_path from seo_path_redirects`) as any;
      const problem = redirectProblem(from, to, rows);
      if (problem) throw new Error(problem);
      await sql`insert into seo_path_redirects (from_path, to_path) values (${from}, ${to})
        on conflict (from_path) do update set to_path = excluded.to_path`;
    }
    await sql`insert into seo_audit_log (changed_by, action, detail)
      values (${context.userId}, ${data.remove ? "redirect removed" : "redirect saved"}, ${`${from} → ${to}`})`;
    cache.at = 0;
    return { ok: true };
  });
