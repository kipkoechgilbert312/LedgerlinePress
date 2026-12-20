/**
 * Admin-managed categories for public hub feeds:
 * soko | heartbridge | hope | directory | events
 */
import { getDb } from "@/lib/db";

export type HubKey = "soko" | "heartbridge" | "hope" | "directory" | "events";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}

const DEFAULTS: Record<HubKey, { slug: string; name: string; sort: number }[]> = {
  soko: [
    { slug: "all", name: "All", sort: 0 },
    { slug: "electronics", name: "Electronics", sort: 10 },
    { slug: "vehicles", name: "Vehicles", sort: 20 },
    { slug: "property", name: "Property", sort: 30 },
    { slug: "fashion", name: "Fashion", sort: 40 },
    { slug: "services", name: "Services", sort: 50 },
  ],
  heartbridge: [
    { slug: "all", name: "All", sort: 0 },
    { slug: "advice", name: "Advice", sort: 10 },
    { slug: "introductions", name: "Introductions", sort: 20 },
    { slug: "success", name: "Success stories", sort: 30 },
  ],
  hope: [
    { slug: "all", name: "All", sort: 0 },
    { slug: "community", name: "Community", sort: 10 },
    { slug: "health", name: "Health", sort: 20 },
    { slug: "youth", name: "Youth", sort: 30 },
    { slug: "kindness", name: "Kindness", sort: 40 },
  ],
  directory: [
    { slug: "all", name: "All", sort: 0 },
    { slug: "retail", name: "Retail", sort: 10 },
    { slug: "healthcare", name: "Healthcare", sort: 20 },
    { slug: "education", name: "Education", sort: 30 },
    { slug: "professional", name: "Professional", sort: 40 },
  ],
  events: [
    { slug: "all", name: "All", sort: 0 },
    { slug: "workshops", name: "Workshops", sort: 10 },
    { slug: "concerts", name: "Concerts", sort: 20 },
    { slug: "networking", name: "Networking", sort: 30 },
    { slug: "community", name: "Community", sort: 40 },
  ],
};

export async function ensureHubCategoriesTable() {
  await q(`
    create table if not exists hub_categories (
      id text primary key,
      hub_key text not null,
      slug text not null,
      name text not null,
      sort_order int not null default 0,
      enabled boolean not null default true,
      updated_at timestamptz not null default now(),
      unique (hub_key, slug)
    )`);
  await q(`create index if not exists idx_hub_cat_hub on hub_categories(hub_key, sort_order)`);
}

export async function seedHubCategories(force = false) {
  await ensureHubCategoriesTable();
  for (const [hub, rows] of Object.entries(DEFAULTS) as [HubKey, (typeof DEFAULTS)[HubKey]][]) {
    for (const r of rows) {
      const id = `${hub}_${r.slug}`;
      if (force) {
        await q(
          `insert into hub_categories (id, hub_key, slug, name, sort_order, enabled)
           values ($1,$2,$3,$4,$5,true)
           on conflict (id) do update set name=excluded.name, sort_order=excluded.sort_order, enabled=true, updated_at=now()`,
          [id, hub, r.slug, r.name, r.sort],
        );
      } else {
        await q(
          `insert into hub_categories (id, hub_key, slug, name, sort_order, enabled)
           values ($1,$2,$3,$4,$5,true)
           on conflict (id) do nothing`,
          [id, hub, r.slug, r.name, r.sort],
        );
      }
    }
  }
  return { ok: true };
}

export async function listHubCategories(hubKey: string, all = false) {
  await seedHubCategories(false);
  const rows = all
    ? await q(
        `select * from hub_categories where hub_key = $1 order by sort_order, name`,
        [hubKey],
      )
    : await q(
        `select * from hub_categories where hub_key = $1 and enabled = true order by sort_order, name`,
        [hubKey],
      );
  return rows.map((r: any) => ({
    id: String(r.id),
    hubKey: String(r.hub_key),
    slug: String(r.slug),
    name: String(r.name),
    sortOrder: Number(r.sort_order) || 0,
    enabled: r.enabled !== false,
  }));
}

export async function adminSaveHubCategory(input: {
  id?: string;
  hubKey: string;
  slug: string;
  name: string;
  sortOrder?: number;
  enabled?: boolean;
}) {
  await ensureHubCategoriesTable();
  const slug = input.slug
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "cat";
  const id = (input.id || `${input.hubKey}_${slug}`).slice(0, 80);
  await q(
    `insert into hub_categories (id, hub_key, slug, name, sort_order, enabled, updated_at)
     values ($1,$2,$3,$4,$5,$6, now())
     on conflict (id) do update set
       slug=excluded.slug, name=excluded.name, sort_order=excluded.sort_order,
       enabled=excluded.enabled, updated_at=now()`,
    [
      id,
      input.hubKey,
      slug,
      input.name.slice(0, 80),
      input.sortOrder ?? 0,
      input.enabled !== false,
    ],
  );
  return { id };
}

export async function adminDeleteHubCategory(id: string) {
  await q(`delete from hub_categories where id = $1`, [id]);
  return { ok: true };
}
