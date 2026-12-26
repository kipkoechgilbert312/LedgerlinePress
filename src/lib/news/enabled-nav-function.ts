import { createServerFn } from "@tanstack/react-start";

/**
 * Hrefs of every ENABLED admin nav link (top, footer, topics).
 * Returns null when the lookup fails, so a database hiccup never hides the homepage.
 */
export const listEnabledNavHrefsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<string[] | null> => {
    try {
      const { getDb } = await import("@/lib/db");
      const db = await getDb();
      const r: any = await db.query(`select distinct href from site_nav_links where enabled = true`, []);
      const rows: any[] = Array.isArray(r) ? r : (r?.rows ?? []);
      return rows.map((x) => String(x.href || "")).filter(Boolean);
    } catch {
      return null;
    }
  },
);
