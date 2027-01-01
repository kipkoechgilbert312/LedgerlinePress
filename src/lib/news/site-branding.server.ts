import { getSql } from "@/lib/db";

/** Public branding read by the root route. Missing settings fall back to the built-in files. */
export async function getSiteBranding(): Promise<{ faviconUrl: string; logoUrl: string }> {
  try {
    const sql = await getSql();
    const rows = await sql`select favicon_url, logo_url from site_settings where id = 1`;
    const r: any = rows[0] || {};
    return { faviconUrl: String(r.favicon_url || ""), logoUrl: String(r.logo_url || "") };
  } catch {
    return { faviconUrl: "", logoUrl: "" };
  }
}
