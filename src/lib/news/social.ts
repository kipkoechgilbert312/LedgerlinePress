/**
 * Admin-managed social / community links (Telegram, X, Facebook, etc.).
 * Nothing hardcoded in the footer — CRUD from the desk Settings → Social.
 */
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export const SOCIAL_ICON_OPTIONS = [
  { value: "x", label: "X (Twitter)" },
  { value: "twitter", label: "Twitter" },
  { value: "facebook", label: "Facebook" },
  { value: "telegram", label: "Telegram" },
  { value: "youtube", label: "YouTube" },
  { value: "instagram", label: "Instagram" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "tiktok", label: "TikTok" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "github", label: "GitHub" },
  { value: "threads", label: "Threads" },
  { value: "discord", label: "Discord" },
  { value: "link", label: "Generic link" },
] as const;

export type SocialIcon = (typeof SOCIAL_ICON_OPTIONS)[number]["value"];

export type SocialLink = {
  id: string;
  name: string;
  url: string;
  icon: string;
  sortOrder: number;
  enabled: boolean;
};

function mapRow(r: Record<string, any>): SocialLink {
  return {
    id: text(r.id),
    name: text(r.name),
    url: text(r.url),
    icon: text(r.icon) || "link",
    sortOrder: num(r.sort_order),
    enabled: flag(r.enabled),
  };
}

function normalizeUrl(url: string): string {
  const u = url.trim().slice(0, 500);
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (/^t\.me\//i.test(u) || /^telegram\.me\//i.test(u)) return `https://${u}`;
  if (/^www\./i.test(u)) return `https://${u}`;
  // bare handle-style paths still need a scheme for the browser
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(u)) return `https://${u}`;
  return u;
}

export async function listSocialLinks(enabledOnly = false): Promise<SocialLink[]> {
  const sql = await getSql();
  try {
    const rows = enabledOnly
      ? await sql`select * from social_links where enabled = true order by sort_order, name`
      : await sql`select * from social_links order by sort_order, name`;
    return rows.map((r: Record<string, any>) => mapRow(r));
  } catch {
    return [];
  }
}

export async function saveSocialLink(input: {
  id?: string;
  name: string;
  url: string;
  icon: string;
  sortOrder?: number;
  enabled?: boolean;
}): Promise<SocialLink> {
  const sql = await getSql();
  const name = text(input.name).trim().slice(0, 80);
  const url = normalizeUrl(input.url);
  const icon = text(input.icon).trim().toLowerCase().slice(0, 30) || "link";
  if (!name) throw new Error("Name is required.");
  if (!url || !/^https?:\/\//i.test(url)) throw new Error("A valid URL starting with http(s):// is required.");
  const id = text(input.id).trim() || crypto.randomUUID();
  const sortOrder = Math.max(0, Math.min(9999, Number(input.sortOrder) || 0));
  const enabled = input.enabled !== false;

  await sql`
    insert into social_links (id, name, url, icon, sort_order, enabled, updated_at)
    values (${id}, ${name}, ${url}, ${icon}, ${sortOrder}, ${enabled}, now())
    on conflict (id) do update set
      name = excluded.name,
      url = excluded.url,
      icon = excluded.icon,
      sort_order = excluded.sort_order,
      enabled = excluded.enabled,
      updated_at = now()
  `;
  const rows = await sql`select * from social_links where id = ${id}`;
  return mapRow(rows[0] as Record<string, any>);
}

export async function deleteSocialLink(id: string): Promise<void> {
  const sql = await getSql();
  await sql`delete from social_links where id = ${id}`;
}
