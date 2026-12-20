
import { createServerFn } from "@tanstack/react-start";

export const listPublicCategoriesPageFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getSql } = await import("@/lib/db");
  const { getHome } = await import("./home-function");
  const home = await getHome();
  let cats: Record<string, any>[] = [];
  try {
    const sql = await getSql();
    cats = await sql`select * from article_categories where enabled = true order by sort_order, name`;
  } catch {
    try {
      const { getSiteCategories } = await import("./categories");
      const site = await getSiteCategories();
      cats = site.map((c) => ({ slug: c.slug, name: c.label, description: "" }));
    } catch {
      cats = [];
    }
  }
  return { chrome: home?.chrome || null, cats };
});

export const getCategoryPageFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const { getSql } = await import("@/lib/db");
    const { getHome } = await import("./home-function");
    const { getSiteCategories } = await import("./categories");
    const slug = String(data.slug || "").slice(0, 60);
    let chrome: any = null;
    try {
      const home = await getHome();
      chrome = home?.chrome || null;
    } catch {
      chrome = null;
    }
    const siteCats = await getSiteCategories().catch(() => []);
    const fromSite = siteCats.find((c) => c.slug === slug);
    let cat: Record<string, any> | null = null;
    let stories: Record<string, any>[] = [];
    try {
      const sql = await getSql();
      try {
        const rows = await sql`select * from article_categories where slug = ${slug} and enabled = true limit 1`;
        cat = rows[0] || null;
      } catch {
        cat = null;
      }
      if (!cat && fromSite) cat = { slug: fromSite.slug, name: fromSite.label, description: "" };
      if (!cat) {
        cat = {
          slug,
          name: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          description: "",
        };
      }
      try {
        const rows = await sql`
          select a.id, a.title, a.slug, a.dek, a.category, a.cover_url,
                 to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
                 coalesce(p.display_name, 'Staff') as author_name
          from articles a
          left join profiles p on p.user_id = a.author_id
          where a.status in ('approved','published')
            and (a.category = ${slug} or a.category ilike ${slug})
          order by coalesce(a.published_at, a.created_at) desc
          limit 40
        `;
        stories = rows as any;
      } catch {
        stories = [];
      }
    } catch {
      if (!cat && fromSite) cat = { slug: fromSite.slug, name: fromSite.label, description: "" };
    }
    return { chrome, cat, stories };
  });

const tagSlugOf = (t: string) => t.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export const getTagPageFn = createServerFn({ method: "GET" })
  .validator((d: { tag: string }) => d)
  .handler(async ({ data }) => {
    const { getSql } = await import("@/lib/db");
    const { getHome } = await import("./home-function");
    const tag = decodeURIComponent(String(data.tag || "")).trim().toLowerCase().slice(0, 40);
    const home = await getHome();
    if (!tag) return { chrome: home?.chrome || null, tag: "", stories: [] as any[] };
    try {
      const sql = await getSql();
      const like = `%${tag}%`;
      const rows = await sql`
        select a.id, a.title, a.slug, a.dek, a.category,
               to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
               coalesce(p.display_name, 'Staff') as author_name
        from articles a
        join article_tags at on at.article_id = a.id
        join tags t on t.id = at.tag_id
        left join profiles p on p.user_id = a.author_id
        where a.status in ('approved','published') and t.slug = ${tagSlugOf(tag)}
        order by coalesce(a.published_at, a.created_at) desc
        limit 60
      `;
      return {
        chrome: home?.chrome || null,
        tag,
        stories: rows.map((r: any) => ({
          id: String(r.id),
          title: String(r.title),
          slug: String(r.slug),
          dek: String(r.dek || ""),
          category: String(r.category || ""),
          publishedOn: String(r.published_on || ""),
          authorName: String(r.author_name || ""),
        })),
      };
    } catch {
      return { chrome: home?.chrome || null, tag, stories: [] };
    }
  });
