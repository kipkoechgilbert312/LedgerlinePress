/**
 * Editorial listing links: a story can point to a public event, job or business.
 * Server-only. Targets are validated on save and filtered again when shown.
 */
import { getSql } from "@/lib/db";

const text = (v: unknown) => (v == null ? "" : String(v));
const STAFF = new Set(["admin", "super_admin", "editor"]);

async function canEditStory(userId: string, articleId: string): Promise<void> {
  if (!userId) throw new Error("Sign in required.");
  const sql = await getSql();
  const rows = await sql`
    select a.author_id, p.role
    from articles a left join profiles p on p.user_id = ${userId}
    where a.id = ${articleId} limit 1`;
  const row: any = rows[0];
  if (!row) throw new Error("Story not found.");
  if (text(row.author_id) === userId) return;
  if (STAFF.has(text(row.role).toLowerCase())) return;
  throw new Error("You can only link listings from your own stories.");
}

/** Public listings for a story. Anything that is no longer public is dropped. */
export async function listPublicStoryListings(articleId: string) {
  const sql = await getSql();
  const rows = await sql`
    select l.target_type, l.target_id, l.label, l.sort_order
    from article_related_listings l
    where l.article_id = ${articleId}
    order by l.sort_order, l.created_at`;
  const out: { type: string; targetId: string; title: string; url: string; label: string }[] = [];
  for (const r of rows as any[]) {
    if (r.target_type === "event") {
      const e = (await sql`select title, slug from events where id = ${r.target_id} and status = 'published' limit 1`)[0] as any;
      if (e) out.push({ type: "event", targetId: text(r.target_id), title: text(e.title), url: `/event/${text(e.slug)}`, label: text(r.label) });
    } else if (r.target_type === "job") {
      const j = (await sql`select title, slug from jobs where id = ${r.target_id} and status = 'published' limit 1`)[0] as any;
      if (j) out.push({ type: "job", targetId: text(r.target_id), title: text(j.title), url: `/jobs/${text(j.slug)}`, label: text(r.label) });
    } else if (r.target_type === "business") {
      const b = (await sql`
        select coalesce(nullif(company_name, ''), display_name, 'Company') as name
        from profiles where user_id = ${r.target_id} and employer_verified_at is not null limit 1`)[0] as any;
      if (b) out.push({ type: "business", targetId: text(r.target_id), title: text(b.name), url: `/companies/${text(r.target_id)}`, label: text(r.label) });
    }
  }
  return out;
}

/** Resolves a public key to a real, public target. Returns null when it is not public. */
async function resolveTarget(type: string, key: string): Promise<{ id: string; title: string } | null> {
  const sql = await getSql();
  if (type === "event") {
    const e = (await sql`select id, title from events where slug = ${key} and status = 'published' limit 1`)[0] as any;
    return e ? { id: text(e.id), title: text(e.title) } : null;
  }
  if (type === "job") {
    const j = (await sql`select id, title from jobs where slug = ${key} and status = 'published' limit 1`)[0] as any;
    return j ? { id: text(j.id), title: text(j.title) } : null;
  }
  if (type === "business") {
    const b = (await sql`select user_id as id, coalesce(nullif(company_name, ''), display_name, 'Company') as title
      from profiles where user_id = ${key} and employer_verified_at is not null limit 1`)[0] as any;
    return b ? { id: text(b.id), title: text(b.title) } : null;
  }
  return null;
}

export async function addStoryListing(userId: string, articleId: string, type: string, key: string, label: string) {
  if (!["event", "job", "business"].includes(type)) throw new Error("Unknown listing type.");
  await canEditStory(userId, articleId);
  const target = await resolveTarget(type, key);
  if (!target) throw new Error("That link is not a public listing. Check the link and try again.");
  const sql = await getSql();
  const cleanLabel = text(label).trim().slice(0, 120);
  await sql`
    insert into article_related_listings (article_id, target_type, target_id, label, created_by)
    values (${articleId}, ${type}, ${target.id}, ${cleanLabel}, ${userId})
    on conflict (article_id, target_type, target_id) do update set label = excluded.label`;
  return { ok: true, title: target.title };
}

export async function removeStoryListing(userId: string, articleId: string, type: string, targetId: string) {
  await canEditStory(userId, articleId);
  const sql = await getSql();
  await sql`delete from article_related_listings
    where article_id = ${articleId} and target_type = ${type} and target_id = ${targetId}`;
  return { ok: true };
}
