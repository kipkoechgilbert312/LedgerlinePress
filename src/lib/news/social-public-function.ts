import { createServerFn } from "@tanstack/react-start";

export type PublicSocialLink = { id: string; name: string; url: string; icon: string };

/** Public: enabled social links the admin added (Telegram, Facebook, …). */
export const listPublicSocialLinksFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicSocialLink[]> => {
    try {
      const { getDb } = await import("@/lib/db");
      const db = await getDb();
      const r: any = await db.query(
        `select id, name, url, icon from social_links
         where enabled = true and url <> ''
         order by sort_order, name`,
        [],
      );
      const rows: any[] = Array.isArray(r) ? r : (r?.rows ?? []);
      return rows.map((x) => ({
        id: String(x.id),
        name: String(x.name || ""),
        url: String(x.url || ""),
        icon: String(x.icon || "link"),
      }));
    } catch {
      return [];
    }
  },
);
