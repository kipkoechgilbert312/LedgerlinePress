/**
 * Shared platform: services registry, homepage modules, earnings programmes, wallet.
 * Admin-editable; no guaranteed income; real seed rows via migration 0175.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function id() {
  return randomBytes(12).toString("hex");
}
async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}
function requireUser(context: unknown) {
  const c = context as { userId?: string; user?: { id?: string } };
  const userId = text(c?.userId || c?.user?.id);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

async function ensureCoreTables() {
  // Lightweight safety if migration 0175 not yet applied
  await q(`create table if not exists platform_services (
    id text primary key, slug text not null unique, name text not null,
    description text not null default '', category text not null default 'general',
    icon text not null default '', href text not null default '/',
    enabled boolean not null default true, registration_required boolean not null default false,
    verification_required boolean not null default false, earnings_enabled boolean not null default false,
    ads_enabled boolean not null default true, homepage_priority int not null default 100,
    seo_title text not null default '', seo_description text not null default '',
    sort_order int not null default 100, updated_at timestamptz not null default now()
  )`).catch(() => null);
  await q(`create table if not exists homepage_modules (
    id text primary key, module_key text not null unique, title text not null,
    enabled boolean not null default true, sort_order int not null default 100,
    item_limit int not null default 6, desktop_visible boolean not null default true,
    mobile_visible boolean not null default true, config_json text not null default '{}',
    updated_at timestamptz not null default now()
  )`).catch(() => null);
  await q(`create table if not exists earnings_programmes (
    id text primary key, code text not null unique, name text not null,
    description text not null default '', eligible_roles text not null default 'reader',
    eligible_services text not null default '', reward_cents int not null default 0,
    reward_percent numeric(8,4) not null default 0, min_threshold_cents int not null default 0,
    daily_limit_cents int not null default 0, monthly_limit_cents int not null default 0,
    requires_approval boolean not null default true, active boolean not null default true,
    starts_at timestamptz, ends_at timestamptz, rules_md text not null default '',
    updated_at timestamptz not null default now()
  )`).catch(() => null);
  await q(`create table if not exists platform_wallet_ledger (
    id text primary key, user_id text not null, programme_id text not null default '',
    service_slug text not null default '', kind text not null, status text not null default 'pending',
    amount_cents int not null default 0, currency text not null default 'KES',
    reference text not null default '', meta text not null default '',
    created_at timestamptz not null default now(), approved_at timestamptz,
    approved_by text not null default ''
  )`).catch(() => null);
  await q(`create table if not exists platform_wallet_balances (
    user_id text primary key, pending_cents int not null default 0,
    available_cents int not null default 0, paid_cents int not null default 0,
    currency text not null default 'KES', updated_at timestamptz not null default now()
  )`).catch(() => null);
}

function mapService(r: any) {
  return {
    id: text(r.id),
    slug: text(r.slug),
    name: text(r.name),
    description: text(r.description),
    category: text(r.category),
    href: text(r.href) || "/",
    enabled: r.enabled !== false,
    registrationRequired: Boolean(r.registration_required),
    verificationRequired: Boolean(r.verification_required),
    earningsEnabled: Boolean(r.earnings_enabled),
    adsEnabled: r.ads_enabled !== false,
    homepagePriority: num(r.homepage_priority),
    seoTitle: text(r.seo_title),
    seoDescription: text(r.seo_description),
    sortOrder: num(r.sort_order),
  };
}

function mapModule(r: any) {
  return {
    id: text(r.id),
    key: text(r.module_key),
    title: text(r.title),
    enabled: r.enabled !== false,
    sortOrder: num(r.sort_order),
    itemLimit: num(r.item_limit) || 6,
    desktopVisible: r.desktop_visible !== false,
    mobileVisible: r.mobile_visible !== false,
    configJson: text(r.config_json) || "{}",
  };
}

function mapProgramme(r: any) {
  return {
    id: text(r.id),
    code: text(r.code),
    name: text(r.name),
    description: text(r.description),
    eligibleRoles: text(r.eligible_roles),
    eligibleServices: text(r.eligible_services),
    rewardCents: num(r.reward_cents),
    rewardPercent: num(r.reward_percent),
    minThresholdCents: num(r.min_threshold_cents),
    dailyLimitCents: num(r.daily_limit_cents),
    monthlyLimitCents: num(r.monthly_limit_cents),
    requiresApproval: r.requires_approval !== false,
    active: r.active !== false,
    rulesMd: text(r.rules_md),
  };
}

export async function listPlatformServices(enabledOnly = true) {
  await ensureCoreTables();
  const rows = await q(
    `select * from platform_services ${enabledOnly ? "where enabled = true" : ""} order by sort_order asc, name asc`,
  ).catch(() => []);
  return { services: (rows || []).map(mapService) };
}

export async function listHomepageModules(enabledOnly = true) {
  await ensureCoreTables();
  const rows = await q(
    `select * from homepage_modules ${enabledOnly ? "where enabled = true" : ""} order by sort_order asc`,
  ).catch(() => []);
  return { modules: (rows || []).map(mapModule) };
}

export async function listEarningsProgrammes(activeOnly = true) {
  await ensureCoreTables();
  const rows = await q(
    `select * from earnings_programmes ${activeOnly ? "where active = true" : ""} order by name asc`,
  ).catch(() => []);
  return { programmes: (rows || []).map(mapProgramme) };
}

export async function getMyWallet(context: unknown) {
  const userId = requireUser(context);
  await ensureCoreTables();
  const bal = await q(`select * from platform_wallet_balances where user_id = $1`, [userId]).catch(() => []);
  const ledger = await q(
    `select * from platform_wallet_ledger where user_id = $1 order by created_at desc limit 40`,
    [userId],
  ).catch(() => []);
  const b = bal[0] || {};
  return {
    balance: {
      pendingCents: num(b.pending_cents),
      availableCents: num(b.available_cents),
      paidCents: num(b.paid_cents),
      currency: text(b.currency) || "KES",
    },
    ledger: (ledger || []).map((r: any) => ({
      id: text(r.id),
      kind: text(r.kind),
      status: text(r.status),
      amountCents: num(r.amount_cents),
      currency: text(r.currency) || "KES",
      serviceSlug: text(r.service_slug),
      reference: text(r.reference),
      createdAt: text(r.created_at),
    })),
  };
}

async function requireAdmin(context: unknown) {
  const userId = requireUser(context);
  const rows = await q(`select role from profiles where user_id = $1`, [userId]);
  if (!["admin", "super_admin"].includes(text(rows[0]?.role))) throw new Error("LedgerlinePress staff only");
}

export async function adminListPlatformCore(context: unknown) {
  await requireAdmin(context);
  await ensureCoreTables();
  const [services, modules, programmes] = await Promise.all([
    listPlatformServices(false),
    listHomepageModules(false),
    listEarningsProgrammes(false),
  ]);
  return { ...services, ...modules, ...programmes };
}

export async function adminSaveService(context: unknown, data: any) {
  await requireAdmin(context);
  await ensureCoreTables();
  const slug = text(data.slug).toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 64);
  if (!slug || !text(data.name)) throw new Error("Service slug and name required");
  const sid = text(data.id) || "svc_" + id();
  await q(
    `insert into platform_services (
      id, slug, name, description, category, href, enabled, registration_required,
      verification_required, earnings_enabled, ads_enabled, homepage_priority,
      seo_title, seo_description, sort_order, updated_at
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,now())
    on conflict (slug) do update set
      name = excluded.name, description = excluded.description, category = excluded.category,
      href = excluded.href, enabled = excluded.enabled,
      registration_required = excluded.registration_required,
      verification_required = excluded.verification_required,
      earnings_enabled = excluded.earnings_enabled, ads_enabled = excluded.ads_enabled,
      homepage_priority = excluded.homepage_priority, seo_title = excluded.seo_title,
      seo_description = excluded.seo_description, sort_order = excluded.sort_order, updated_at = now()`,
    [
      sid,
      slug,
      text(data.name).slice(0, 120),
      text(data.description).slice(0, 2000),
      text(data.category || "general").slice(0, 40),
      text(data.href || "/").slice(0, 200),
      data.enabled !== false,
      Boolean(data.registrationRequired),
      Boolean(data.verificationRequired),
      Boolean(data.earningsEnabled),
      data.adsEnabled !== false,
      num(data.homepagePriority) || 100,
      text(data.seoTitle).slice(0, 200),
      text(data.seoDescription).slice(0, 400),
      num(data.sortOrder) || 100,
    ],
  );
  return { ok: true, id: sid, slug };
}

export async function adminSaveHomepageModule(context: unknown, data: any) {
  await requireAdmin(context);
  await ensureCoreTables();
  const key = text(data.key || data.module_key).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
  if (!key || !text(data.title)) throw new Error("Module key and title required");
  const mid = text(data.id) || "hm_" + id();
  await q(
    `insert into homepage_modules (id, module_key, title, enabled, sort_order, item_limit, desktop_visible, mobile_visible, config_json, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,now())
     on conflict (module_key) do update set
       title = excluded.title, enabled = excluded.enabled, sort_order = excluded.sort_order,
       item_limit = excluded.item_limit, desktop_visible = excluded.desktop_visible,
       mobile_visible = excluded.mobile_visible, config_json = excluded.config_json, updated_at = now()`,
    [
      mid,
      key,
      text(data.title).slice(0, 120),
      data.enabled !== false,
      num(data.sortOrder) || 100,
      num(data.itemLimit) || 6,
      data.desktopVisible !== false,
      data.mobileVisible !== false,
      text(data.configJson || "{}").slice(0, 4000),
    ],
  );
  return { ok: true, id: mid, key };
}

export async function adminSaveEarningsProgramme(context: unknown, data: any) {
  await requireAdmin(context);
  await ensureCoreTables();
  const code = text(data.code).toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 64);
  if (!code || !text(data.name)) throw new Error("Programme code and name required");
  const pid = text(data.id) || "ep_" + id();
  await q(
    `insert into earnings_programmes (
      id, code, name, description, eligible_roles, eligible_services, reward_cents, reward_percent,
      min_threshold_cents, daily_limit_cents, monthly_limit_cents, requires_approval, active, rules_md, updated_at
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,now())
    on conflict (code) do update set
      name = excluded.name, description = excluded.description, eligible_roles = excluded.eligible_roles,
      eligible_services = excluded.eligible_services, reward_cents = excluded.reward_cents,
      reward_percent = excluded.reward_percent, min_threshold_cents = excluded.min_threshold_cents,
      daily_limit_cents = excluded.daily_limit_cents, monthly_limit_cents = excluded.monthly_limit_cents,
      requires_approval = excluded.requires_approval, active = excluded.active,
      rules_md = excluded.rules_md, updated_at = now()`,
    [
      pid,
      code,
      text(data.name).slice(0, 160),
      text(data.description).slice(0, 2000),
      text(data.eligibleRoles || "reader").slice(0, 200),
      text(data.eligibleServices || "").slice(0, 200),
      num(data.rewardCents),
      num(data.rewardPercent),
      num(data.minThresholdCents) || 100000,
      num(data.dailyLimitCents),
      num(data.monthlyLimitCents),
      data.requiresApproval !== false,
      data.active !== false,
      text(data.rulesMd).slice(0, 8000),
    ],
  );
  return { ok: true, id: pid, code };
}

/** Credit pending earnings — never auto-pay; status stays pending until admin approval when required */
export async function creditPendingEarning(
  context: unknown,
  data: { programmeCode: string; amountCents?: number; serviceSlug?: string; reference?: string; meta?: string },
) {
  const userId = requireUser(context);
  await ensureCoreTables();
  const rows = await q(`select * from earnings_programmes where code = $1 and active = true`, [
    text(data.programmeCode),
  ]);
  const p = rows[0];
  if (!p) throw new Error("Programme not active or not found");
  const amount = num(data.amountCents) || num(p.reward_cents);
  if (amount <= 0) throw new Error("No reward amount configured for this programme");
  const lid = id();
  await q(
    `insert into platform_wallet_ledger (id, user_id, programme_id, service_slug, kind, status, amount_cents, reference, meta)
     values ($1,$2,$3,$4,$5,'pending',$6,$7,$8)`,
    [
      lid,
      userId,
      text(p.id),
      text(data.serviceSlug || ""),
      text(p.code),
      amount,
      text(data.reference).slice(0, 120),
      text(data.meta).slice(0, 500),
    ],
  );
  await q(
    `insert into platform_wallet_balances (user_id, pending_cents, available_cents, paid_cents, currency, updated_at)
     values ($1,$2,0,0,'KES',now())
     on conflict (user_id) do update set pending_cents = platform_wallet_balances.pending_cents + $2, updated_at = now()`,
    [userId, amount],
  );
  return { ok: true, ledgerId: lid, status: "pending", amountCents: amount };
}
