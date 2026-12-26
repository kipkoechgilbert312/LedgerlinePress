/** Daily visitor tracking + admin reports */
import { getSql } from "@/lib/db";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }

export async function recordVisit(input: {
  visitorKey: string; path: string; country?: string; region?: string; city?: string; userAgent?: string;
}) {
  try {
    const sql = await getSql();
    await sql`
      insert into site_visits (id, visitor_key, path, country, region, city, user_agent)
      values (${crypto.randomUUID()}, ${input.visitorKey.slice(0,64)}, ${input.path.slice(0,200)},
        ${(input.country||"").slice(0,60)}, ${(input.region||"").slice(0,60)}, ${(input.city||"").slice(0,60)},
        ${(input.userAgent||"").slice(0,200)})
    `;
  } catch { /* non-blocking */ }
}

export async function dailyReport(days = 14): Promise<{
  day: string; visits: number; uniqueVisitors: number; topCountries: { country: string; count: number }[];
}[]> {
  const sql = await getSql();
  const rows = await sql`
    select created_at::date as day,
      count(*)::int as visits,
      count(distinct visitor_key)::int as uniques
    from site_visits
    where created_at > now() - (${days} || ' days')::interval
    group by 1 order by 1 desc
  `;
  const out = [];
  for (const r of rows) {
    const day = String(r.day);
    const countries = await sql`
      select country, count(*)::int as c from site_visits
      where created_at::date = ${day}::date and country <> ''
      group by country order by c desc limit 5
    `;
    out.push({
      day,
      visits: num(r.visits),
      uniqueVisitors: num(r.uniques),
      topCountries: countries.map((c: Record<string, any>) => ({ country: text(c.country), count: num(c.c) })),
    });
  }
  return out;
}

export async function indexedArticles(): Promise<{ id: string; title: string; slug: string; status: string; publishedOn: string; views: number; authorName: string }[]> {
  const sql = await getSql();
  const rows = await sql`
    select a.id, a.title, a.slug, a.status, a.views,
      to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
      p.display_name as author_name
    from articles a join profiles p on p.user_id = a.author_id
    where a.status in ('approved','pending')
    order by a.published_at desc nulls last limit 100
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id), title: text(r.title), slug: text(r.slug), status: text(r.status),
    publishedOn: text(r.published_on), views: num(r.views), authorName: text(r.author_name),
  }));
}

/** Admin moderation: counts + filtered post list + traffic snapshot. */
export async function adminSiteSnapshot(): Promise<{
  usersTotal: number;
  usersActive: number;
  authorsTotal: number;
  postsPublished: number;
  postsPending: number;
  postsRevision: number;
  postsDraft: number;
  visits7d: number;
  uniques7d: number;
  topCountries: { country: string; count: number }[];
}> {
  const sql = await getSql();
  const [users, posts, traffic, countries] = await Promise.all([
    sql<{ total: number; active: number; authors: number }>`
      select count(*)::int as total,
        count(*) filter (where status = 'active')::int as active,
        count(*) filter (where role in ('author','editor','admin','super_admin','columnist','specialist','community_reporter','recipe_chef'))::int as authors
      from profiles where user_id <> 'newsroom-desk'
    `.catch(() => [{ total: 0, active: 0, authors: 0 }]),
    sql<{ published: number; pending: number; revision: number; draft: number }>`
      select
        count(*) filter (where status = 'approved')::int as published,
        count(*) filter (where status = 'pending')::int as pending,
        count(*) filter (where status = 'revision')::int as revision,
        count(*) filter (where status = 'draft')::int as draft
      from articles
    `.catch(() => [{ published: 0, pending: 0, revision: 0, draft: 0 }]),
    sql<{ visits: number; uniques: number }>`
      select count(*)::int as visits, count(distinct visitor_key)::int as uniques
      from site_visits where created_at > now() - interval '7 days'
    `.catch(() => [{ visits: 0, uniques: 0 }]),
    sql<{ country: string; c: number }>`
      select coalesce(nullif(country,''), 'Unknown') as country, count(*)::int as c
      from site_visits
      where created_at > now() - interval '7 days'
      group by 1 order by c desc limit 12
    `.catch(() => []),
  ]);
  const u = users[0] || { total: 0, active: 0, authors: 0 };
  const p = posts[0] || { published: 0, pending: 0, revision: 0, draft: 0 };
  const t = traffic[0] || { visits: 0, uniques: 0 };
  return {
    usersTotal: num(u.total),
    usersActive: num(u.active),
    authorsTotal: num(u.authors),
    postsPublished: num(p.published),
    postsPending: num(p.pending),
    postsRevision: num(p.revision),
    postsDraft: num(p.draft),
    visits7d: num(t.visits),
    uniques7d: num(t.uniques),
    topCountries: (countries as any[]).map((c) => ({ country: text(c.country), count: num(c.c) })),
  };
}

export async function adminListPosts(input: {
  status?: string;
  q?: string;
  limit?: number;
}): Promise<{
  id: string;
  title: string;
  slug: string;
  status: string;
  category: string;
  views: number;
  publishedOn: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorEmail: string;
}[]> {
  const sql = await getSql();
  const status = (input.status || "all").toLowerCase();
  const q = (input.q || "").trim().slice(0, 80);
  const limit = Math.min(Math.max(input.limit || 80, 1), 200);

  const statusValue =
    status === "published" || status === "approved" ? "approved" :
    status === "pending" ? "pending" :
    status === "revision" || status === "review" ? "revision" :
    status === "draft" ? "draft" : null;

  const params: unknown[] = [];
  let where = "a.status in ('approved','pending','revision','draft')";

  if (statusValue) {
    params.push(statusValue);
    where = `a.status = $${params.length}`;
  }

  if (q) {
    params.push("%" + q + "%");
    const searchParam = `$${params.length}`;
    where += ` and (
      a.title ilike ${searchParam}
      or p.display_name ilike ${searchParam}
      or p.handle ilike ${searchParam}
      or coalesce(u.email,'') ilike ${searchParam}
    )`;
  }

  params.push(limit);
  const limitParam = `$${params.length}`;

  const rows = await sql.query(`
    select a.id, a.title, a.slug, a.status, a.category, a.views, a.dek, a.body,
      coalesce(a.photos::text, '[]') as photos,
      coalesce(a.video_url, '') as video_url,
      coalesce(a.seo_title, '') as seo_title,
      coalesce(a.seo_description, '') as seo_description,
      coalesce(a.is_premium, false) as is_premium,
      to_char(coalesce(a.published_at, a.updated_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
      a.author_id, p.display_name, p.handle, coalesce(u.email,'') as email
    from articles a
    join profiles p on p.user_id = a.author_id
    left join "user" u on u.id = a.author_id
    where ${where}
    order by a.updated_at desc
    limit ${limitParam}
  `, params);

  const rowList: any[] = Array.isArray(rows) ? rows : ((rows as any)?.rows ?? []);
  return rowList.map((r: any) => {
    let photos: string[] = [];
    try {
      const raw = r.photos;
      photos = typeof raw === "string" ? JSON.parse(raw) : Array.isArray(raw) ? raw : [];
    } catch {
      photos = [];
    }
    return {
      id: text(r.id),
      title: text(r.title),
      slug: text(r.slug),
      status: text(r.status),
      category: text(r.category),
      views: num(r.views),
      publishedOn: text(r.published_on),
      authorId: text(r.author_id),
      authorName: text(r.display_name) || "Author",
      authorHandle: text(r.handle),
      authorEmail: text(r.email),
      dek: text(r.dek),
      body: text(r.body),
      photos,
      videoUrl: text(r.video_url),
      seoTitle: text(r.seo_title),
      seoDescription: text(r.seo_description),
      isPremium: Boolean(r.is_premium),
    };
  });

}
