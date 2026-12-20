/**
 * Communities, follows, the Following feed, and similar communities (Phase 2).
 * Privacy: follower identities are never returned. Only counts, and a viewer's own follow state.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import { logModerationEvent } from "./community-log.server";
import {
  validateCommunity, slugify, followAllowed, similarityScore, cursorOk, canManageCommunities, notifyDefault,
} from "./community-directory-rules";

const text = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => Number(v) || 0;
const hex = () => randomBytes(10).toString("hex");

async function roleOf(userId: string): Promise<string> {
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text((r[0] as any)?.role).toLowerCase();
}

function mapCommunity(r: any) {
  return {
    id: text(r.id),
    slug: text(r.slug),
    name: text(r.name),
    description: text(r.description),
    kind: text(r.kind),
    categoryId: text(r.category_id),
    categoryName: text(r.category_name),
    locationId: text(r.location_id),
    locationName: text(r.location_name),
    status: text(r.status),
    followers: num(r.followers),
  };
}

const SELECT_COMMUNITY = `
  select c.id, c.slug, c.name, c.description, c.kind, c.category_id, c.location_id, c.status,
         cc.name as category_name, l.name as location_name,
         (select count(*)::int from community_follows f where f.community_id = c.id) as followers
  from communities c
  left join community_categories cc on cc.id = c.category_id
  left join locations l on l.id = c.location_id`;

export async function listCommunities(kind = "") {
  const sql = await getSql();
  const rows = await sql.query(
    `${SELECT_COMMUNITY} where c.status = 'active' and ($1::text = '' or c.kind = $1::text)
     order by followers desc, c.name asc limit 100`,
    [kind],
  );
  return (rows as any[]).map(mapCommunity);
}

export async function communityOptions() {
  const sql = await getSql();
  const rows = await sql.query(`select id, slug, name, kind from communities where status = 'active' order by name asc limit 300`);
  return (rows as any[]).map((r) => ({ id: text(r.id), slug: text(r.slug), name: text(r.name), kind: text(r.kind) }));
}

export async function assertActiveCommunity(communityId: string) {
  const sql = await getSql();
  const rows = await sql.query(`select status from communities where id = $1 limit 1`, [communityId]);
  const c: any = rows[0];
  if (!c || !followAllowed(text(c.status))) throw new Error("That community is not available.");
}

/** Identity page: the community, its updates (newest first), and the viewer's own follow state. No follower identities. */
export async function getCommunityDetail(slug: string, viewerId = "") {
  const sql = await getSql();
  const rows = await sql.query(`${SELECT_COMMUNITY} where c.slug = $1 limit 1`, [slug]);
  const r: any = rows[0];
  if (!r || text(r.status) !== "active") return null;
  const community = mapCommunity(r);
  const posts = await sql.query(
    `select sp.id, sp.body, sp.image_url, sp.created_at, sp.views, sp.comments, sp.shares, cc.name as category_name
     from social_posts sp left join community_categories cc on cc.id = sp.community_category_id
     where sp.community_id = $1 and sp.status = 'published' and sp.is_community_update = true
     order by sp.created_at desc limit 30`,
    [community.id],
  );
  let following = false;
  let notify = true;
  if (viewerId) {
    const f = await sql.query(`select notify from community_follows where user_id = $1 and community_id = $2 limit 1`, [viewerId, community.id]);
    following = (f as any[]).length > 0;
    notify = following ? (f[0] as any).notify !== false : true;
  }
  return {
    community,
    following,
    notify,
    updates: (posts as any[]).map((p) => ({
      id: text(p.id),
      excerpt: text(p.body).length > 200 ? `${text(p.body).slice(0, 200).trimEnd()}…` : text(p.body),
      imageUrl: text(p.image_url),
      createdAt: new Date(p.created_at).toISOString(),
      categoryName: text(p.category_name),
    })),
  };
}

export async function followCommunity(userId: string, communityId: string, notify?: unknown) {
  if (!userId) throw new Error("Sign in to follow a community.");
  await assertActiveCommunity(communityId);
  const sql = await getSql();
  await sql.query(
    `insert into community_follows (user_id, community_id, notify) values ($1,$2,$3)
     on conflict (user_id, community_id) do update set notify = excluded.notify`,
    [userId, communityId, notifyDefault(notify)],
  );
  return { following: true, notify: notifyDefault(notify) };
}

export async function unfollowCommunity(userId: string, communityId: string) {
  if (!userId) throw new Error("Sign in first.");
  const sql = await getSql();
  await sql.query(`delete from community_follows where user_id = $1 and community_id = $2`, [userId, communityId]);
  return { following: false, notify: true };
}

export async function setFollowNotify(userId: string, communityId: string, notify: boolean) {
  const sql = await getSql();
  const rows = await sql.query(
    `update community_follows set notify = $3 where user_id = $1 and community_id = $2 returning community_id`,
    [userId, communityId, notify === true],
  );
  if (!(rows as any[]).length) throw new Error("Follow this community first.");
  return { following: true, notify: notify === true };
}

/** The member's own follows, for their list. */
export async function myFollows(userId: string) {
  if (!userId) return [];
  const sql = await getSql();
  const rows = await sql.query(
    `${SELECT_COMMUNITY} join community_follows f on f.community_id = c.id and f.user_id = $1
     order by c.name asc limit 200`,
    [userId],
  );
  return (rows as any[]).map((r) => ({ ...mapCommunity(r), notify: r.notify !== false }));
}

/** Updates from communities the member follows, newest first. Cursor is the last item's time. */
export async function followingFeed(userId: string, cursor = "", limit = 30) {
  if (!userId) throw new Error("Sign in to see your following feed.");
  if (!cursorOk(cursor)) throw new Error("That page is no longer available. Start again.");
  const sql = await getSql();
  const lim = Math.min(Math.max(Math.floor(limit), 1), 60);
  const rows = await sql.query(
    `select sp.id, sp.body, sp.image_url, sp.created_at, c.id as community_id, c.slug as community_slug,
            c.name as community_name, cc.name as category_name
     from social_posts sp
     join community_follows f on f.community_id = sp.community_id and f.user_id = $1
     join communities c on c.id = sp.community_id and c.status = 'active'
     left join community_categories cc on cc.id = sp.community_category_id
     where sp.status = 'published' and sp.is_community_update = true
       and ($2::text = '' or sp.created_at < $2::timestamptz)
     order by sp.created_at desc
     limit $3`,
    [userId, cursor, lim + 1],
  );
  const list = rows as any[];
  const page = list.slice(0, lim);
  return {
    items: page.map((r) => ({
      id: text(r.id),
      excerpt: text(r.body).length > 220 ? `${text(r.body).slice(0, 220).trimEnd()}…` : text(r.body),
      imageUrl: text(r.image_url),
      createdAt: new Date(r.created_at).toISOString(),
      communityId: text(r.community_id),
      communitySlug: text(r.community_slug),
      communityName: text(r.community_name),
      categoryName: text(r.category_name),
    })),
    next: list.length > lim ? new Date(page[page.length - 1].created_at).toISOString() : null,
  };
}

/** Communities you may like: shared topic or place, not already followed, most-followed first. */
export async function similarCommunities(communityId: string, viewerId = "", limit = 6) {
  const sql = await getSql();
  const target = await sql.query(`select kind, category_id, location_id from communities where id = $1 limit 1`, [communityId]);
  const t: any = target[0];
  if (!t) return [];
  const candidates = await sql.query(
    `${SELECT_COMMUNITY} where c.status = 'active' and c.id <> $1
       and not exists (select 1 from community_follows f where f.community_id = c.id and f.user_id = $2)
     limit 200`,
    [communityId, viewerId],
  );
  const tt = { kind: text(t.kind), categoryId: text(t.category_id), locationId: text(t.location_id) };
  return (candidates as any[])
    .map((r) => ({ c: mapCommunity(r), score: similarityScore(tt, { kind: text(r.kind), categoryId: text(r.category_id), locationId: text(r.location_id) }) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.c.followers - a.c.followers)
    .slice(0, Math.min(Math.max(limit, 1), 12))
    .map((x) => x.c);
}

/** Staff: create or update a community. Slugs stay unique. */
export async function saveCommunity(actorId: string, input: any) {
  if (!canManageCommunities(await roleOf(actorId))) throw new Error("Only staff can manage communities.");
  const data = {
    name: text(input?.name).trim(),
    description: text(input?.description).trim(),
    kind: text(input?.kind),
    categoryId: text(input?.categoryId),
    locationId: text(input?.locationId),
  };
  const errs = validateCommunity(data);
  if (errs.length) throw new Error(errs[0]);
  const status = input?.status === "hidden" ? "hidden" : "active";
  const sql = await getSql();
  const category = data.kind === "interest" ? data.categoryId : "";
  const location = data.kind === "location" ? data.locationId : "";
  if (input?.id) {
    await sql.query(
      `update communities set name=$2, description=$3, kind=$4, category_id=$5, location_id=$6, status=$7, updated_at=now() where id=$1`,
      [text(input.id), data.name, data.description, data.kind, category || null, location || null, status],
    );
    await logModerationEvent("community:" + text(input.id), actorId, "community_updated", data.name);
    return { ok: true, id: text(input.id) };
  }
  let slug = slugify(data.name);
  for (let n = 2; ; n++) {
    const taken = await sql.query(`select 1 from communities where slug = $1 limit 1`, [slug]);
    if (!(taken as any[]).length) break;
    slug = `${slugify(data.name).slice(0, 55)}-${n}`;
  }
  const id = hex();
  await sql.query(
    `insert into communities (id, slug, name, description, kind, category_id, location_id, status, created_by)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [id, slug, data.name, data.description, data.kind, category || null, location || null, status, actorId],
  );
  await logModerationEvent("community:" + id, actorId, "community_created", data.name);
  return { ok: true, id, slug };
}

export async function listAllCommunitiesForStaff(actorId: string) {
  if (!canManageCommunities(await roleOf(actorId))) throw new Error("Only staff can manage communities.");
  const sql = await getSql();
  const rows = await sql.query(`${SELECT_COMMUNITY} order by c.created_at desc limit 200`);
  return (rows as any[]).map(mapCommunity);
}

export async function locationOptions(actorId: string) {
  if (!canManageCommunities(await roleOf(actorId))) throw new Error("Only staff can manage communities.");
  const sql = await getSql();
  const rows = await sql.query(
    `select id, name, kind from locations where status = 'active' order by kind, name limit 500`,
  );
  return (rows as any[]).map((r) => ({ id: text(r.id), name: text(r.name), kind: text(r.kind) }));
}
