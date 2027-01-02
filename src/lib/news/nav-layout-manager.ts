import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

/** Navigation layout: sections, link placement and brand colours. Every value is admin-managed. */

export const DEFAULT_BRAND = {
  header: "#101A2C",
  accent: "#168BFF",
  highlight: "#E21D46",
  divider: "#E5E7EB",
  text: "#101A2C",
};

const HEX = /^#[0-9a-f]{6}$/i;

async function adminSql(context: unknown) {
  const userId = String((context as any)?.userId || (context as any)?.session?.userId || "");
  if (!userId) throw new Error("Sign in required");
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
  return { sql, userId };
}

/** Public: sections, where each link sits, and the brand colours. */
export const getNavLayoutFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const sql = await getSql();
    const sections = (await sql`select id, title, sort_order, enabled from nav_sections order by sort_order, title`) as any[];
    const placements = (await sql`select item_id, section_id, pinned, sort_order from nav_item_placement`) as any[];
    const [b] = (await sql`select brand_header, brand_accent, brand_highlight, brand_divider, brand_text
      from site_chrome_settings where id = 1`) as any[];
    return {
      sections: sections.map((s) => ({ id: String(s.id), title: String(s.title), sort_order: Number(s.sort_order), enabled: !!s.enabled })),
      assignments: Object.fromEntries(
        placements.map((p) => [String(p.item_id), { section_id: String(p.section_id || ""), pinned: !!p.pinned, sort_order: Number(p.sort_order) }]),
      ),
      brand: {
        header: b?.brand_header || DEFAULT_BRAND.header,
        accent: b?.brand_accent || DEFAULT_BRAND.accent,
        highlight: b?.brand_highlight || DEFAULT_BRAND.highlight,
        divider: b?.brand_divider || DEFAULT_BRAND.divider,
        text: b?.brand_text || DEFAULT_BRAND.text,
      },
    };
  } catch {
    return { sections: [], assignments: {}, brand: DEFAULT_BRAND };
  }
});

export const adminSaveNavSectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; title: string; sortOrder: number; enabled: boolean }) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    const title = String(data.title || "").trim().slice(0, 80);
    if (title.length < 2) throw new Error("Section name must be at least 2 characters.");
    const id = data.id || `s_${crypto.randomUUID().slice(0, 8)}`;
    const order = Math.min(9999, Math.max(0, Math.round(Number(data.sortOrder) || 0)));
    await sql`insert into nav_sections (id, title, sort_order, enabled) values (${id}, ${title}, ${order}, ${!!data.enabled})
      on conflict (id) do update set title = excluded.title, sort_order = excluded.sort_order, enabled = excluded.enabled`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('nav', ${userId}, ${`navigation section saved: ${title}`})`;
    return { ok: true, id };
  });

/** Deleting a section keeps its links: they move to "Also on Ledgerline" until reassigned. */
export const adminDeleteNavSectionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    await sql`update nav_item_placement set section_id = '' where section_id = ${String(data.id)}`;
    await sql`delete from nav_sections where id = ${String(data.id)}`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('nav', ${userId}, ${`navigation section deleted: ${data.id}`})`;
    return { ok: true };
  });

export const adminSaveNavPlacementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { itemId: string; sectionId: string; pinned: boolean; sortOrder: number }) => d)
  .handler(async ({ context, data }) => {
    const { sql } = await adminSql(context);
    const order = Math.min(9999, Math.max(0, Math.round(Number(data.sortOrder) || 0)));
    await sql`insert into nav_item_placement (item_id, section_id, pinned, sort_order)
      values (${String(data.itemId)}, ${String(data.sectionId || "")}, ${!!data.pinned}, ${order})
      on conflict (item_id) do update set section_id = excluded.section_id, pinned = excluded.pinned, sort_order = excluded.sort_order`;
    return { ok: true };
  });

export const adminSaveNavBrandFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { header: string; accent: string; highlight: string; divider: string; text: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await adminSql(context);
    const colours = [data.header, data.accent, data.highlight, data.divider, data.text];
    if (!colours.every((c) => HEX.test(String(c || "")))) throw new Error("Colours must be six-digit hex values, for example #101A2C.");
    await sql`update site_chrome_settings set brand_header = ${data.header}, brand_accent = ${data.accent},
      brand_highlight = ${data.highlight}, brand_divider = ${data.divider}, brand_text = ${data.text}, updated_at = now()
      where id = 1`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('nav', ${userId}, 'navigation brand colours saved')`;
    return { ok: true };
  });

/** Starting layout: places each existing top link in the section it belongs to, matching by label. */
const SUGGESTED: Record<string, { section: string; pinned: boolean }> = {
  news: { section: "s_news", pinned: true },
  kenya: { section: "s_news", pinned: false },
  world: { section: "s_news", pinned: false },
  politics: { section: "s_news", pinned: false },
  business: { section: "s_business", pinned: true },
  bizconnect: { section: "s_business", pinned: false },
  sokohub: { section: "s_business", pinned: false },
  jobs: { section: "s_careers", pinned: true },
  "cv builder": { section: "s_careers", pinned: false },
  "career advice": { section: "s_careers", pinned: false },
  heartbridge: { section: "s_people", pinned: true },
  "hope stories": { section: "s_people", pinned: false },
  "community reporters": { section: "s_people", pinned: false },
  community: { section: "s_people", pinned: false },
  studyhub: { section: "s_learning", pinned: false },
  courses: { section: "s_learning", pinned: false },
  recipes: { section: "s_learning", pinned: false },
  eventshub: { section: "s_events", pinned: true },
  entertainment: { section: "s_events", pinned: false },
  predictions: { section: "s_events", pinned: false },
};

export const adminApplySuggestedLayoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, userId } = await adminSql(context);
    const links = (await sql`select id, label from site_nav_links`.catch(() => [])) as any[];
    let placed = 0;
    for (const l of links) {
      const hit = SUGGESTED[String(l.label || "").trim().toLowerCase()];
      if (!hit) continue;
      await sql`insert into nav_item_placement (item_id, section_id, pinned, sort_order)
        values (${String(l.id)}, ${hit.section}, ${hit.pinned}, 100)
        on conflict (item_id) do update set section_id = excluded.section_id, pinned = excluded.pinned`;
      placed++;
    }
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('nav', ${userId}, ${`suggested navigation layout applied to ${placed} links`})`;
    return { placed };
  });
