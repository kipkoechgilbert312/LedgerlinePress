/**
 * Ads manager: the registry of ad places, partners and creatives. Everything is data an admin manages.
 * Public reads return only what can show (enabled place, enabled creative, enabled partner, inside its dates).
 */
import { getSql } from "@/lib/db";

const text = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => Number(v) || 0;
const flag = (v: unknown) => v === true || v === "t" || v === 1;
const q = async (sql: string, params: unknown[] = []) => (await getSql()).query(sql, params) as Promise<any[]>;

async function roleOf(userId: string): Promise<string> {
  const r = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text(r[0]?.role).toLowerCase();
}
async function requireAdsAdmin(userId: string) {
  if (!userId) throw new Error("Sign in as an administrator.");
  const role = await roleOf(userId);
  if (role !== "admin" && role !== "super_admin") throw new Error("Administrators only.");
}

/** What the site may show right now. Used by every page; no secrets. */
export async function publicAdsConfig() {
  const g = await q(`select ads_enabled from ad_global_settings where id = 1`).catch(() => []);
  const enabled = g[0] ? flag(g[0].ads_enabled) : true;
  if (!enabled) return { enabled: false, slots: {}, creatives: [] };
  const slots = await q(`select id, height_px from ad_slots where enabled = true`).catch(() => []);
  const creatives = await q(
    `select c.id, c.slot_id, c.html, c.weight
     from ad_creatives c join ad_partners p on p.id = c.partner_id
     where c.enabled = true and p.enabled = true
       and (c.starts_at is null or c.starts_at <= now())
       and (c.ends_at is null or c.ends_at > now())`,
  ).catch(() => []);
  return {
    enabled: true,
    slots: Object.fromEntries((slots as any[]).map((s) => [text(s.id), { heightPx: num(s.height_px) }])),
    creatives: (creatives as any[]).map((c) => ({ slotId: text(c.slot_id), html: text(c.html), weight: Math.max(1, num(c.weight)) })),
  };
}

export async function adminAdsOverview(userId: string) {
  await requireAdsAdmin(userId);
  const g = await q(`select ads_enabled, approval_ads_default from ad_global_settings where id = 1`);
  const slots = await q(
    `select s.id, s.section, s.position, s.label, s.enabled, s.height_px,
            (select count(*)::int from ad_creatives c where c.slot_id = s.id and c.enabled) as live_creatives,
            (select count(*)::int from ad_creatives c where c.slot_id = s.id) as creatives
     from ad_slots s order by s.sort_order, s.id`,
  );
  const partners = await q(
    `select id, name, provider, enabled, notes, sort_order,
            (select count(*)::int from ad_creatives c where c.partner_id = p.id) as creatives
     from ad_partners p order by sort_order, name`,
  );
  return {
    adsEnabled: g[0] ? flag(g[0].ads_enabled) : true,
    approvalAdsDefault: g[0] ? flag(g[0].approval_ads_default) : true,
    slots: (slots as any[]).map((s) => ({
      id: text(s.id), section: text(s.section), position: text(s.position), label: text(s.label),
      enabled: flag(s.enabled), heightPx: num(s.height_px), liveCreatives: num(s.live_creatives), creatives: num(s.creatives),
    })),
    partners: (partners as any[]).map((p) => ({
      id: text(p.id), name: text(p.name), provider: text(p.provider), enabled: flag(p.enabled),
      notes: text(p.notes), creatives: num(p.creatives),
    })),
  };
}

export async function adminSaveAdsGlobal(userId: string, input: { adsEnabled: boolean; approvalAdsDefault: boolean }) {
  await requireAdsAdmin(userId);
  await q(
    `insert into ad_global_settings (id, ads_enabled, approval_ads_default, updated_by, updated_at)
     values (1, $1, $2, $3, now())
     on conflict (id) do update set ads_enabled = $1, approval_ads_default = $2, updated_by = $3, updated_at = now()`,
    [input.adsEnabled === true, input.approvalAdsDefault === true, userId],
  );
  return { ok: true };
}

export async function adminSaveAdSlot(userId: string, input: { id: string; enabled: boolean; heightPx: number; label?: string }) {
  await requireAdsAdmin(userId);
  const height = Math.round(Number(input.heightPx));
  if (!Number.isFinite(height) || height < 40 || height > 1200) throw new Error("Height must be between 40 and 1200 pixels.");
  const rows = await q(
    `update ad_slots set enabled = $2, height_px = $3, label = coalesce(nullif($4,''), label), updated_at = now()
     where id = $1 returning id`,
    [text(input.id), input.enabled === true, height, text(input.label).slice(0, 120)],
  );
  if (!rows.length) throw new Error("That ad place does not exist.");
  return { ok: true };
}

export async function adminSaveAdPartner(userId: string, input: { id: string; enabled: boolean; notes?: string; name?: string }) {
  await requireAdsAdmin(userId);
  const rows = await q(
    `update ad_partners set enabled = $2, notes = coalesce($3, notes), name = coalesce(nullif($4,''), name), updated_at = now()
     where id = $1 returning id`,
    [text(input.id), input.enabled === true, input.notes == null ? null : text(input.notes).slice(0, 500), text(input.name).slice(0, 120)],
  );
  if (!rows.length) throw new Error("That partner does not exist.");
  return { ok: true };
}

export async function adminListCreatives(userId: string, slotId: string) {
  await requireAdsAdmin(userId);
  const rows = await q(
    `select c.id, c.partner_id, p.name as partner_name, c.enabled, c.html, c.weight, c.starts_at, c.ends_at
     from ad_creatives c join ad_partners p on p.id = c.partner_id
     where c.slot_id = $1 order by c.created_at desc`,
    [text(slotId)],
  );
  return {
    creatives: (rows as any[]).map((r) => ({
      id: text(r.id), partnerId: text(r.partner_id), partnerName: text(r.partner_name), enabled: flag(r.enabled),
      html: text(r.html), weight: num(r.weight) || 1,
      startsAt: r.starts_at ? new Date(r.starts_at).toISOString() : "",
      endsAt: r.ends_at ? new Date(r.ends_at).toISOString() : "",
    })),
  };
}

export async function adminSaveCreative(
  userId: string,
  input: { id?: string; slotId: string; partnerId: string; html: string; enabled: boolean; weight: number; startsAt?: string; endsAt?: string },
) {
  await requireAdsAdmin(userId);
  const html = String(input.html ?? "");
  if (html.length > 60000) throw new Error("This code is too long (60,000 characters at most).");
  const weight = Math.min(100, Math.max(1, Math.round(Number(input.weight) || 1)));
  const starts = input.startsAt ? new Date(input.startsAt) : null;
  const ends = input.endsAt ? new Date(input.endsAt) : null;
  if (starts && Number.isNaN(starts.getTime())) throw new Error("Start date is not valid.");
  if (ends && Number.isNaN(ends.getTime())) throw new Error("End date is not valid.");
  if (starts && ends && ends <= starts) throw new Error("The end date must be after the start date.");
  const slot = await q(`select id from ad_slots where id = $1`, [text(input.slotId)]);
  if (!slot.length) throw new Error("Choose an ad place.");
  const partner = await q(`select id from ad_partners where id = $1`, [text(input.partnerId)]);
  if (!partner.length) throw new Error("Choose a partner.");
  if (input.id) {
    const rows = await q(
      `update ad_creatives set slot_id = $2, partner_id = $3, enabled = $4, html = $5, weight = $6,
         starts_at = $7, ends_at = $8, updated_at = now() where id = $1 returning id`,
      [input.id, input.slotId, input.partnerId, input.enabled === true, html, weight, starts, ends],
    );
    if (!rows.length) throw new Error("That creative does not exist.");
    return { ok: true, id: input.id };
  }
  const id = crypto.randomUUID();
  await q(
    `insert into ad_creatives (id, slot_id, partner_id, enabled, html, weight, starts_at, ends_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [id, input.slotId, input.partnerId, input.enabled === true, html, weight, starts, ends],
  );
  return { ok: true, id };
}

export async function adminDeleteCreative(userId: string, id: string) {
  await requireAdsAdmin(userId);
  await q(`delete from ad_creatives where id = $1`, [text(id)]);
  return { ok: true };
}

/** Creators: whether ads may run on their content. Admins set it; the creator sees it on their studio. */
export async function adminSearchCreators(userId: string, search: string) {
  await requireAdsAdmin(userId);
  const s = `%${text(search).trim().slice(0, 80)}%`;
  const rows = await q(
    `select user_id, display_name, handle, coalesce(ads_allowed, true) as ads_allowed
     from profiles where ($1 = '%%' or handle ilike $1 or display_name ilike $1)
     order by handle nulls last limit 50`,
    [s],
  );
  return {
    creators: (rows as any[]).map((r) => ({
      userId: text(r.user_id), name: text(r.display_name) || text(r.handle) || "Member",
      handle: text(r.handle), adsAllowed: flag(r.ads_allowed),
    })),
  };
}

export async function adminSetCreatorAds(userId: string, target: string, allowed: boolean) {
  await requireAdsAdmin(userId);
  await q(`update profiles set ads_allowed = $2 where user_id = $1`, [text(target), allowed === true]);
  return { ok: true };
}

/** A creator's own view: whether ads may run on their content. */
export async function creatorAdsStatus(userId: string) {
  if (!userId) throw new Error("Sign in first.");
  const r = await q(`select coalesce(ads_allowed, true) as ads_allowed from profiles where user_id = $1`, [userId]);
  const g = await q(`select ads_enabled from ad_global_settings where id = 1`).catch(() => []);
  return {
    allowedByPlatform: r[0] ? flag(r[0].ads_allowed) : true,
    siteAdsOn: g[0] ? flag(g[0].ads_enabled) : true,
  };
}

/** Staff or the author: switch ads on or off for one piece of content. Authors can only switch their own, and only when allowed. */
export async function setContentAds(userId: string, kind: "community" | "hope", id: string, enabled: boolean) {
  if (!userId) throw new Error("Sign in first.");
  const table = kind === "community" ? "social_posts" : "hope_stories";
  const role = await roleOf(userId);
  const staff = role === "admin" || role === "super_admin";
  const owner = await q(`select user_id from ${table} where id = $1`, [text(id)]);
  if (!owner.length) throw new Error("Not found.");
  const isOwner = text(owner[0].user_id) === userId;
  if (!staff && !isOwner) throw new Error("You can only change ads on your own content.");
  if (!staff) {
    const p = await q(`select coalesce(ads_allowed, true) as ads_allowed from profiles where user_id = $1`, [userId]);
    if (!(p[0] && flag(p[0].ads_allowed))) throw new Error("Ads are not enabled for your account. Contact the platform.");
  }
  await q(`update ${table} set ads_enabled = $2 where id = $1`, [text(id), enabled === true]);
  return { ok: true };
}
