/**
 * Community categories and homepage sections: admin management and the live homepage read.
 * Writes are staff-only. Every rule that can be checked in code is checked before the write.
 */
import { randomBytes } from "node:crypto";
import { getSql, withTransaction } from "@/lib/db";
import {
  validateSection, isSectionLive, rankItems, sectionHasEnough,
  type SectionStatus, type Slot, type Layout, type Ranking, type ModerationPolicy, type RankItem,
} from "./community-rules";

const STAFF = new Set(["admin", "super_admin", "editor"]);
const text = (v: unknown) => (v == null ? "" : String(v));
const int = (v: unknown) => Math.trunc(Number(v) || 0);
const hex = () => randomBytes(8).toString("hex");
const POLICIES: ModerationPolicy[] = ["open", "review", "verified_only"];
const SLOTS_LIST: Slot[] = ["centre", "left", "right", "full"];
const EDITORIAL_LABELS_LIST = ["good_news", "untold_story", "people_making_a_difference", "community_spotlight"];

async function requireStaff(actorId: string) {
  if (!actorId) throw new Error("Sign in required.");
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [actorId]);
  if (!STAFF.has(text((r[0] as any)?.role).toLowerCase())) throw new Error("Not authorised.");
}

// ---------- categories ----------

export async function listCategories(actorId: string | null) {
  if (actorId) await requireStaff(actorId);
  const sql = await getSql();
  const rows = await sql.query(
    `select c.*, (select count(*)::int from social_posts sp where sp.community_category_id = c.id) as update_count
     from community_categories c order by c.sort_order, c.name`,
  );
  return (rows as any[]).map((r) => ({
    id: text(r.id), slug: text(r.slug), name: text(r.name), description: text(r.description),
    icon: text(r.icon), colour: text(r.colour), sortOrder: int(r.sort_order),
    moderationPolicy: text(r.moderation_policy) as ModerationPolicy, enabled: r.enabled === true,
    updateCount: int(r.update_count),
  }));
}

export async function saveCategory(actorId: string, input: {
  id?: string; slug: string; name: string; description?: string; icon?: string; colour?: string;
  moderationPolicy: string; enabled: boolean;
}) {
  await requireStaff(actorId);
  const slug = text(input.slug).trim().toLowerCase();
  const name = text(input.name).trim();
  const errors: string[] = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60) errors.push("Slug: lowercase letters, numbers and hyphens only.");
  if (name.length < 2 || name.length > 60) errors.push("Name must be 2 to 60 characters.");
  if (!POLICIES.includes(input.moderationPolicy as ModerationPolicy)) errors.push("Choose a valid moderation policy.");
  if (errors.length) throw new Error(errors.join(" "));
  const colour = text(input.colour).trim();
  if (colour && !/^#[0-9a-fA-F]{6}$/.test(colour)) throw new Error("Colour must be a 6-digit hex value, for example #176BFF.");
  const sql = await getSql();
  if (input.id) {
    await sql.query(
      `update community_categories set slug=$2, name=$3, description=$4, icon=$5, colour=$6,
         moderation_policy=$7, enabled=$8, updated_at=now() where id=$1`,
      [input.id, slug, name, text(input.description).slice(0, 300), text(input.icon).slice(0, 40), colour, input.moderationPolicy, input.enabled === true],
    );
    return { id: input.id };
  }
  const id = hex();
  const next = await sql.query(`select coalesce(max(sort_order),0)+10 as n from community_categories`);
  await sql.query(
    `insert into community_categories (id, slug, name, description, icon, colour, sort_order, moderation_policy, enabled)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [id, slug, name, text(input.description).slice(0, 300), text(input.icon).slice(0, 40), colour, int((next[0] as any)?.n), input.moderationPolicy, input.enabled === true],
  );
  return { id };
}

export async function deleteCategory(actorId: string, id: string) {
  await requireStaff(actorId);
  const sql = await getSql();
  const used = await sql.query(`select count(*)::int as n from social_posts where community_category_id = $1`, [id]);
  if (int((used[0] as any)?.n) > 0) {
    throw new Error("This category still has updates. Disable it instead, or move its updates first.");
  }
  await sql.query(`delete from community_categories where id = $1`, [id]);
  return { ok: true };
}

export async function reorderCategories(actorId: string, orderedIds: string[]) {
  await requireStaff(actorId);
  const ids = orderedIds.map((x) => text(x)).filter(Boolean);
  await withTransaction(async (tx) => {
    for (let i = 0; i < ids.length; i++) {
      await tx.query(`update community_categories set sort_order = $2 where id = $1`, [ids[i], (i + 1) * 10]);
    }
  });
  return { ok: true };
}

// ---------- homepage sections ----------

export async function listSections(actorId: string) {
  await requireStaff(actorId);
  const sql = await getSql();
  const rows = await sql.query(`select * from homepage_sections order by slot, position, title`);
  const links = await sql.query(`select section_id, category_id from homepage_section_categories`);
  const byId = new Map<string, string[]>();
  for (const l of links as any[]) byId.set(text(l.section_id), [...(byId.get(text(l.section_id)) || []), text(l.category_id)]);
  return (rows as any[]).map((r) => ({
    id: text(r.id), title: text(r.title), subtitle: text(r.subtitle), slot: text(r.slot) as Slot,
    position: int(r.position), layout: text(r.layout) as Layout, ranking: text(r.ranking) as Ranking,
    itemCount: int(r.item_count), minItems: int(r.min_items), status: text(r.status) as SectionStatus,
    publishAt: r.publish_at ? new Date(r.publish_at).toISOString() : null,
    unpublishAt: r.unpublish_at ? new Date(r.unpublish_at).toISOString() : null,
    categoryIds: byId.get(text(r.id)) || [],
  }));
}

export async function saveSection(actorId: string, input: {
  id?: string; title: string; subtitle?: string; slot: string; layout: string; ranking: string;
  itemCount: number; minItems: number; status: string; publishAt?: string | null; unpublishAt?: string | null;
  categoryIds: string[]; labelKey?: string | null;
}) {
  await requireStaff(actorId);
  const cats = (input.categoryIds || []).map(text).filter(Boolean);
  const errors = validateSection({
    title: text(input.title).trim(), slot: input.slot as Slot, layout: input.layout as Layout, ranking: input.ranking as Ranking,
    itemCount: int(input.itemCount), minItems: int(input.minItems), categoryIds: cats,
    publishAt: input.publishAt || null, unpublishAt: input.unpublishAt || null,
    labelKey: input.labelKey || null,
  });
  if (!["draft", "published", "scheduled", "hidden"].includes(input.status)) errors.push("Choose a valid status.");
  if (input.status === "scheduled" && !input.publishAt) errors.push("A scheduled section needs a start time.");
  if (errors.length) throw new Error(errors.join(" "));
  const id = input.id || hex();
  await withTransaction(async (tx) => {
    if (input.id) {
      await tx.query(
        `update homepage_sections set title=$2, subtitle=$3, slot=$4, layout=$5, ranking=$6, item_count=$7, min_items=$8,
           status=$9, publish_at=$10, unpublish_at=$11, updated_by=$12, label_key=$13, updated_at=now() where id=$1`,
        [id, text(input.title).trim(), text(input.subtitle).slice(0, 200), input.slot, input.layout, input.ranking,
          int(input.itemCount), int(input.minItems), input.status, input.publishAt || null, input.unpublishAt || null, actorId,
          input.ranking === "editorial" ? (input.labelKey || null) : null],
      );
    } else {
      const next = await tx.query(`select coalesce(max(position),0)+10 as n from homepage_sections where slot = $1`, [input.slot]);
      await tx.query(
        `insert into homepage_sections (id, title, subtitle, slot, position, layout, ranking, item_count, min_items, status, publish_at, unpublish_at, created_by, updated_by, label_key)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$13,$14)`,
        [id, text(input.title).trim(), text(input.subtitle).slice(0, 200), input.slot, int((next[0] as any)?.n),
          input.layout, input.ranking, int(input.itemCount), int(input.minItems), input.status,
          input.publishAt || null, input.unpublishAt || null, actorId,
          input.ranking === "editorial" ? (input.labelKey || null) : null],
      );
    }
    await tx.query(`delete from homepage_section_categories where section_id = $1`, [id]);
    for (const c of cats) {
      await tx.query(`insert into homepage_section_categories (section_id, category_id) values ($1,$2) on conflict do nothing`, [id, c]);
    }
  });
  return { id };
}

export async function deleteSection(actorId: string, id: string) {
  await requireStaff(actorId);
  const sql = await getSql();
  await sql.query(`delete from homepage_sections where id = $1`, [id]);
  return { ok: true };
}

export async function moveSection(actorId: string, id: string, direction: "up" | "down") {
  await requireStaff(actorId);
  await withTransaction(async (tx) => {
    const cur = await tx.query(`select id, slot, position from homepage_sections where id = $1`, [id]);
    const me: any = cur[0];
    if (!me) throw new Error("Section not found.");
    const neighbour = await tx.query(
      direction === "up"
        ? `select id, position from homepage_sections where slot = $1 and position < $2 order by position desc limit 1`
        : `select id, position from homepage_sections where slot = $1 and position > $2 order by position asc limit 1`,
      [me.slot, me.position],
    );
    const other: any = neighbour[0];
    if (!other) return;
    await tx.query(`update homepage_sections set position = $2 where id = $1`, [me.id, int(other.position)]);
    await tx.query(`update homepage_sections set position = $2 where id = $1`, [other.id, int(me.position)]);
  });
  return { ok: true };
}

// ---------- homepage read (public) ----------

/** Live sections with their updates. A section is dropped when it has fewer updates than its minimum. */
export async function liveHomepageSections(nowMs = Date.now()) {
  const sql = await getSql();
  const sections = await sql.query(`select * from homepage_sections where status in ('published','scheduled') order by slot, position`);
  const out: { id: string; title: string; subtitle: string; slot: string; layout: string; ranking: string; items: any[] }[] = [];
  for (const s of sections as any[]) {
    const live = isSectionLive({
      status: text(s.status) as SectionStatus,
      publishAt: s.publish_at ? new Date(s.publish_at).toISOString() : null,
      unpublishAt: s.unpublish_at ? new Date(s.unpublish_at).toISOString() : null,
    }, nowMs);
    if (!live) continue;
    const ranking = text(s.ranking) as Ranking;
    if (ranking === "nearby") continue; // needs a signed-in viewer's chosen locations; not shown to anonymous readers
    const cats = await sql.query(`select category_id from homepage_section_categories where section_id = $1`, [s.id]);
    const catIds = (cats as any[]).map((c) => text(c.category_id));
    const editorialLabel = ranking === "editorial" ? text(s.label_key) : "";
    if (ranking === "editorial" && !editorialLabel) continue;
    if (!catIds.length && ranking !== "featured" && ranking !== "editorial") continue;
    const rows = await sql.query(
      `select sp.id, sp.body, sp.image_url, sp.created_at, sp.featured_at, sp.comments, sp.shares, sp.likes, sp.views,
              (select count(*)::int from social_emoji_reactions e where e.target_type = 'post' and e.target_id = sp.id) as reactions,
              coalesce(nullif(p.display_name,''),'Community member') as author_name, cc.name as category_name,
              (select count(*)::int from social_views v where v.post_id = sp.id and v.view_date >= current_date - 1) as recent_views
       from social_posts sp
       join community_categories cc on cc.id = sp.community_category_id
       left join profiles p on p.user_id = sp.user_id
       where sp.is_community_update = true and sp.status = 'published'
         and ($1::text[] is null or sp.community_category_id = any($1::text[]))
         and ($2::text is null or exists (select 1 from content_editorial_labels l where l.content_type = 'community_update' and l.content_id = sp.id and l.label_key = $2::text))
       order by sp.created_at desc
       limit 200`,
      [catIds.length ? catIds : null, editorialLabel || null],
    );
    const pool: RankItem[] = (rows as any[]).map((r) => ({
      id: text(r.id), createdAtMs: new Date(r.created_at).getTime(),
      featuredAtMs: r.featured_at ? new Date(r.featured_at).getTime() : null,
      comments: int(r.comments), shares: int(r.shares), recentViews: int(r.recent_views), nearby: false,
    }));
    const byId = new Map((rows as any[]).map((r) => [text(r.id), r]));
    const chosen = rankItems(pool, ranking, int(s.item_count));
    const items = chosen.map((c) => {
      const r: any = byId.get(c.id);
      return {
        id: c.id, body: text(r.body), imageUrl: text(r.image_url), authorName: text(r.author_name),
        categoryName: text(r.category_name), createdAt: new Date(r.created_at).toISOString(),
        comments: int(r.comments), shares: int(r.shares), likes: int(r.likes), views: int(r.views), reactions: int(r.reactions),
      };
    });
    if (!sectionHasEnough(items, int(s.min_items))) continue;
    out.push({ id: text(s.id), title: text(s.title), subtitle: text(s.subtitle), slot: text(s.slot), layout: text(s.layout), ranking, items });
  }
  return out;
}

/** Drag-and-drop ordering within one slot. Positions are rewritten in one transaction. */
export async function reorderSections(actorId: string, slot: string, orderedIds: string[]) {
  await requireStaff(actorId);
  if (!SLOTS_LIST.includes(slot as Slot)) throw new Error("Choose a valid slot.");
  const ids = orderedIds.map(text).filter(Boolean);
  await withTransaction(async (tx) => {
    const inSlot = await tx.query(`select id from homepage_sections where slot = $1`, [slot]);
    const known = new Set((inSlot as any[]).map((r) => text(r.id)));
    if (ids.some((id) => !known.has(id)) || ids.length !== known.size) throw new Error("The order does not match this slot. Reload and try again.");
    for (let i = 0; i < ids.length; i++) {
      await tx.query(`update homepage_sections set position = $2 where id = $1`, [ids[i], (i + 1) * 10]);
    }
  });
  return { ok: true };
}

/** Editors set or clear a label on an update. Staff only; no automation writes labels. */
export async function setEditorialLabel(actorId: string, contentId: string, label: string, on: boolean) {
  await requireStaff(actorId);
  if (!(EDITORIAL_LABELS_LIST as readonly string[]).includes(label)) throw new Error("Choose a valid editor label.");
  const sql = await getSql();
  const exists = await sql.query(`select 1 from social_posts where id = $1 and is_community_update = true`, [contentId]);
  if (!exists[0]) throw new Error("Update not found.");
  if (on) {
    await sql.query(
      `insert into content_editorial_labels (content_type, content_id, label_key, assigned_by) values ('community_update', $1, $2, $3)
       on conflict do nothing`, [contentId, label, actorId]);
  } else {
    await sql.query(`delete from content_editorial_labels where content_type = 'community_update' and content_id = $1 and label_key = $2`, [contentId, label]);
  }
  return { ok: true };
}
