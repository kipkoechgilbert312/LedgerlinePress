import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";

/** Looks up a sponsorship link, counts the click, and returns the destination. */
export const resolveSponsorClickFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const id = String(data.id || "").slice(0, 80);
    const sql = await getSql();
    const rows = await sql`select cta_url from newsletter_sponsorships where id = ${id} and status in ('approved', 'sent') limit 1`;
    const url = String(rows[0]?.cta_url || "");
    if (!/^https?:\/\//i.test(url)) return { url: "" };
    await sql`update newsletter_sponsorships set clicks = clicks + 1 where id = ${id}`;
    return { url };
  });
