/** Server: the managed location directory and each user's voluntary location choices. */
import { randomBytes } from "node:crypto";
import { getSql, withTransaction } from "@/lib/db";
import { LOCATION_KINDS, validParentage, validMerge, slugify, type LocationKind } from "./community-locations";

const STAFF = new Set(["admin", "super_admin", "editor"]);
const text = (v: unknown) => (v == null ? "" : String(v));
const hex = () => randomBytes(8).toString("hex");

async function roleOf(userId: string) {
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text((r[0] as any)?.role).toLowerCase();
}
async function requireStaff(actorId: string) {
  if (!actorId) throw new Error("Sign in required.");
  if (!STAFF.has(await roleOf(actorId))) throw new Error("Not authorised.");
}

export async function listLocations(actorId: string | null, includeInactive = false) {
  if (actorId) await requireStaff(actorId);
  const sql = await getSql();
  const rows = await sql.query(
    `select id, parent_id, kind, name, slug, country_code, status, merged_into_id, sort_order from locations
     ${includeInactive ? "" : "where status = 'active'"} order by kind, sort_order, name`,
  );
  return (rows as any[]).map((r) => ({
    id: text(r.id), parentId: r.parent_id ? text(r.parent_id) : null, kind: text(r.kind) as LocationKind,
    name: text(r.name), slug: text(r.slug), countryCode: text(r.country_code), status: text(r.status),
    mergedIntoId: r.merged_into_id ? text(r.merged_into_id) : null,
  }));
}

export async function saveLocation(actorId: string, input: { id?: string; parentId?: string | null; kind: string; name: string; countryCode?: string }) {
  await requireStaff(actorId);
  const kind = input.kind as LocationKind;
  if (!LOCATION_KINDS.includes(kind)) throw new Error("Choose a valid kind.");
  const name = text(input.name).trim();
  if (name.length < 2 || name.length > 80) throw new Error("Name must be 2 to 80 characters.");
  const sql = await getSql();
  let parentKind: LocationKind | null = null;
  if (input.parentId) {
    const p = await sql.query(`select kind, status from locations where id = $1`, [input.parentId]);
    const parent: any = p[0];
    if (!parent) throw new Error("The parent location does not exist.");
    if (parent.status !== "active") throw new Error("The parent location is disabled or merged.");
    parentKind = text(parent.kind) as LocationKind;
  }
  const problem = validParentage(kind, parentKind);
  if (problem) throw new Error(problem);
  const cc = text(input.countryCode).trim().toUpperCase().slice(0, 3);
  const slug = slugify(name);
  if (!slug) throw new Error("Name needs letters or numbers.");
  if (input.id) {
    await sql.query(`update locations set parent_id=$2, kind=$3, name=$4, slug=$5, country_code=$6, updated_at=now() where id=$1`,
      [input.id, input.parentId || null, kind, name, slug, cc]);
    return { id: input.id };
  }
  const id = hex();
  await sql.query(`insert into locations (id, parent_id, kind, name, slug, country_code) values ($1,$2,$3,$4,$5,$6)`,
    [id, input.parentId || null, kind, name, slug, cc]);
  return { id };
}

export async function setLocationStatus(actorId: string, id: string, status: "active" | "disabled") {
  await requireStaff(actorId);
  const sql = await getSql();
  const cur = await sql.query(`select status from locations where id = $1`, [id]);
  if (!cur[0]) throw new Error("Location not found.");
  if ((cur[0] as any).status === "merged") throw new Error("A merged location cannot be reactivated. Merge into it instead.");
  await sql.query(`update locations set status = $2, updated_at = now() where id = $1`, [id, status]);
  return { ok: true };
}

/** Merge: re-point user choices and community updates to the target, then keep the source as a merged record. */
export async function mergeLocations(actorId: string, sourceId: string, targetId: string) {
  await requireStaff(actorId);
  await withTransaction(async (tx) => {
    const both = await tx.query(`select id, kind, status from locations where id = any($1::text[])`, [[sourceId, targetId]]);
    const src: any = both.find((r: any) => text(r.id) === sourceId);
    const tgt: any = both.find((r: any) => text(r.id) === targetId);
    if (!src || !tgt) throw new Error("Both locations must exist.");
    if (tgt.status !== "active") throw new Error("The target location must be active.");
    const problem = validMerge(text(src.kind) as LocationKind, text(tgt.kind) as LocationKind, sourceId, targetId);
    if (problem) throw new Error(problem);
    await tx.query(
      `insert into profile_locations (user_id, location_id, is_primary, consent_at, withdrawn_at)
       select user_id, $2, is_primary, consent_at, withdrawn_at from profile_locations where location_id = $1
       on conflict (user_id, location_id) do nothing`, [sourceId, targetId]);
    await tx.query(`delete from profile_locations where location_id = $1`, [sourceId]);
    await tx.query(`update social_posts set location_id = $2 where location_id = $1`, [sourceId, targetId]);
    await tx.query(`update locations set status = 'merged', merged_into_id = $2, updated_at = now() where id = $1`, [sourceId, targetId]);
  });
  return { ok: true };
}

/** The viewer's own chosen locations. Choosing is voluntary; withdrawing keeps an audit row. */
export async function listMyLocations(userId: string) {
  if (!userId) return [];
  const sql = await getSql();
  const rows = await sql.query(`select location_id, is_primary from profile_locations where user_id = $1 and withdrawn_at is null`, [userId]);
  return (rows as any[]).map((r) => ({ locationId: text(r.location_id), isPrimary: r.is_primary === true }));
}

export async function setMyLocations(userId: string, locationIds: string[]) {
  if (!userId) throw new Error("Sign in to choose your locations.");
  const wanted = [...new Set(locationIds.map(text).filter(Boolean))].slice(0, 10);
  const sql = await getSql();
  if (wanted.length) {
    const valid = await sql.query(`select id from locations where id = any($1::text[]) and status = 'active'`, [wanted]);
    if ((valid as any[]).length !== wanted.length) throw new Error("One of the chosen locations is no longer available.");
  }
  await withTransaction(async (tx) => {
    await tx.query(`update profile_locations set withdrawn_at = now() where user_id = $1 and withdrawn_at is null and not (location_id = any($2::text[]))`, [userId, wanted]);
    for (let i = 0; i < wanted.length; i++) {
      await tx.query(
        `insert into profile_locations (user_id, location_id, is_primary, consent_at, withdrawn_at) values ($1,$2,$3,now(),null)
         on conflict (user_id, location_id) do update set withdrawn_at = null, is_primary = excluded.is_primary, consent_at = coalesce(profile_locations.consent_at, now())`,
        [userId, wanted[i], i === 0]);
    }
  });
  return { ok: true, count: wanted.length };
}
