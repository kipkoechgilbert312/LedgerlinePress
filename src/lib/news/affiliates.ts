import { getSql } from "@/lib/db";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }
function flag(v: unknown) { return v === true || v === "t" || v === "true" || v === 1; }

function slugCode(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || crypto.randomUUID().slice(0, 8);
}

export type AffiliateLink = {
  id: string;
  code: string;
  title: string;
  destinationUrl: string;
  network: string;
  disclosure: string;
  enabled: boolean;
  clicks: number;
  createdAt: string;
};

export async function listAffiliateLinks(): Promise<AffiliateLink[]> {
  const sql = await getSql();
  try {
    const rows = await sql`select * from affiliate_links order by created_at desc limit 200`;
    return rows.map(mapLink);
  } catch {
    return [];
  }
}

function mapLink(r: Record<string, any>): AffiliateLink {
  return {
    id: text(r.id),
    code: text(r.code),
    title: text(r.title),
    destinationUrl: text(r.destination_url),
    network: text(r.network),
    disclosure: text(r.disclosure),
    enabled: flag(r.enabled),
    clicks: num(r.clicks),
    createdAt: String(r.created_at ?? ""),
  };
}

export async function saveAffiliateLink(input: {
  id?: string;
  code?: string;
  title: string;
  destinationUrl: string;
  network?: string;
  disclosure?: string;
  enabled?: boolean;
}): Promise<AffiliateLink> {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  const code = slugCode(input.code || input.title);
  const url = input.destinationUrl.trim();
  if (!/^https?:\/\//i.test(url)) throw new Error("Destination must start with http:// or https://");
  await sql`
    insert into affiliate_links (id, code, title, destination_url, network, disclosure, enabled, updated_at)
    values (
      ${id}, ${code}, ${input.title.slice(0, 120)}, ${url.slice(0, 2000)},
      ${(input.network || "").slice(0, 60)},
      ${(input.disclosure || "").slice(0, 300)},
      ${input.enabled !== false}, now()
    )
    on conflict (code) do update set
      title = excluded.title,
      destination_url = excluded.destination_url,
      network = excluded.network,
      disclosure = excluded.disclosure,
      enabled = excluded.enabled,
      updated_at = now()
  `;
  const rows = await sql`select * from affiliate_links where id = ${id} or code = ${code} limit 1`;
  return mapLink(rows[0] as Record<string, any>);
}

export async function deleteAffiliateLink(id: string) {
  const sql = await getSql();
  await sql`delete from affiliate_links where id = ${id}`;
}

export async function resolveAffiliateRedirect(code: string, meta: { ip?: string; ua?: string; referrer?: string }) {
  const sql = await getSql();
  const rows = await sql`select * from affiliate_links where code = ${code} and enabled = true limit 1`;
  if (!rows[0]) return null;
  const link = mapLink(rows[0] as Record<string, any>);
  await sql`
    insert into affiliate_clicks (id, link_id, ip, user_agent, referrer)
    values (
      ${crypto.randomUUID()}, ${link.id},
      ${(meta.ip || "").slice(0, 60)},
      ${(meta.ua || "").slice(0, 300)},
      ${(meta.referrer || "").slice(0, 500)}
    )
  `;
  await sql`update affiliate_links set clicks = clicks + 1, updated_at = now() where id = ${link.id}`;
  return link.destinationUrl;
}

/** Rewrite /go/code markdown links stay as-is; helper for short link URL */
export function affiliateShortPath(code: string) {
  return `/go/${encodeURIComponent(code)}`;
}
