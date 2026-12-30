import { getSql } from "@/lib/db";
import { assertHomepageAdmin } from "./homepage-preview.server.ts";

/** Extra details for menu links. The menu stays the single list of services. */
export async function listServiceMeta() {
  try {
    const sql = await getSql();
    return await sql`select href, status, keywords from service_catalogue_meta`;
  } catch {
    return []; // the directory must still work before the migration has run
  }
}

export async function saveServiceMeta(userId: string, input: { href: string; status: string; keywords: string }) {
  await assertHomepageAdmin(userId);
  const href = String(input.href || "").trim();
  if (!/^\/(?!\/)/.test(href)) throw new Error("Choose a page on this site.");
  const sql = await getSql();
  await sql`insert into service_catalogue_meta (href, status, keywords, updated_by)
    values (${href}, ${String(input.status)}, ${String(input.keywords || "").slice(0, 500)}, ${userId})
    on conflict (href) do update set status = excluded.status, keywords = excluded.keywords,
      updated_by = excluded.updated_by, updated_at = now()`;
  return { ok: true };
}
