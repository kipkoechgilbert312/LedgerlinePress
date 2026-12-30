import { createServerFn } from "@tanstack/react-start";

export const FEED_PAGE = 10;

/** Public, published stories only; newest first. */
export const feedPageFn = createServerFn({ method: "GET" })
  .validator((d: { offset: number; category: string }) => d)
  .handler(async ({ data }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const offset = Math.min(2000, Math.max(0, Math.floor(Number(data.offset) || 0)));
    const category = String(data.category || "").slice(0, 60).toLowerCase();
    const rows = await sql`
      select a.id::text as id, a.title, a.slug, a.cover_url,
             coalesce(a.published_at, a.created_at)::text as at,
             coalesce(p.display_name, 'Staff') as author_name
      from articles a
      left join profiles p on p.user_id = a.author_id
      where a.status in ('approved','published')
        and coalesce(a.published_at, a.created_at) <= now()
        and (${category} = '' or lower(a.category) = ${category})
      order by coalesce(a.published_at, a.created_at) desc, a.id
      limit ${FEED_PAGE} offset ${offset}`;
    return rows as any;
  });
