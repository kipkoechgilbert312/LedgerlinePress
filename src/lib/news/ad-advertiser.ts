/** Advertiser self-service. Every query is scoped to the signed-in user. */
import { adAccountStatus } from "@/lib/news/ad-activation";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

const PLACES = ["home", "story", "jobs", "community", "polls"];
const uid = (c: unknown) => {
  const id = (c as { userId?: string }).userId;
  if (!id) throw new Error("Sign in first.");
  return id;
};

const TERMS_VERSION = "2026-12";
const TYPES = ["individual", "business", "agency", "nonprofit", "institution"];

async function assertNotSuspended(sql: Awaited<ReturnType<typeof getSql>>, user: string) {
  const r = await sql`select suspended from advertiser_profiles where user_id = ${user}`;
  if (r[0]?.suspended) throw new Error("Your advertiser account is suspended. Please contact us.");
}

export const getMyAdsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { ensureAdvertiserSchema } = await import("./advertiser-schema");
    await ensureAdvertiserSchema();
    const id = uid(context);
    const sql = await getSql();
    const account = await sql`select business_name, contact_email, contact_phone, account_type, contact_person, terms_version, verified, suspended from advertiser_profiles where user_id = ${id}`;
    const ads = await sql`
      select id, title, body, image_url, link_url, status, placements, package_id, admin_notes, price_cents, payment_ref, paid_at is not null as paid, impressions, clicks, delivery_url,
        to_char(start_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD') as starts,
        to_char(end_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD') as ends
      from house_ads where advertiser_user_id = ${id} order by updated_at desc limit 100`;
    return { account: account[0] || null, ads };
  });

export const saveBusinessFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { name: string; email: string; phone: string; type: string; person: string; accept: boolean }) => d)
  .handler(async ({ context, data: d }) => {
    const id = uid(context);
    const name = d.name.trim().slice(0, 80);
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(d.email) || d.phone.trim().length < 9)
      throw new Error("Enter a business name, a valid email and a phone number.");
    const person = d.person.trim().slice(0, 80);
    if (!TYPES.includes(d.type) || person.length < 2) throw new Error("Choose an account type and enter a contact person.");
    if (!d.accept) throw new Error("Accept the terms and privacy policy.");
    const sql = await getSql();
    // a new business name must be verified again
    await sql`update advertiser_profiles set verified = false where user_id = ${id} and business_name <> ${name}`;
    await sql`
      insert into advertiser_profiles (user_id, business_name, contact_email, contact_phone)
      values (${id}, ${name}, ${d.email.slice(0, 120)}, ${d.phone.slice(0, 40)})
      on conflict (user_id) do update set business_name = excluded.business_name,
        contact_email = excluded.contact_email, contact_phone = excluded.contact_phone, updated_at = now()`;
    // keep the first acceptance time unless the terms version changes
    await sql`update advertiser_profiles set account_type = ${d.type}, contact_person = ${person},
      terms_accepted_at = case when terms_version = ${TERMS_VERSION} then terms_accepted_at else now() end,
      terms_version = ${TERMS_VERSION} where user_id = ${id}`;
    return { ok: true };
  });

export const submitMyAdFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; title: string; body: string; image: string; link: string; places: string[]; starts: string; ends: string; draft?: boolean; packageId?: string }) => d)
  .handler(async ({ context, data: d }) => {
    const user = uid(context);
    const sql = await getSql();
    const account = await sql`select business_name, terms_version from advertiser_profiles where user_id = ${user}`;
    await assertNotSuspended(sql, user);
    if (!d.draft) {
      const { readEmailStatus } = await import("./email-status.server");
      if ((await readEmailStatus(user)).blocked) throw new Error("Verify your email address before submitting a campaign.");
    }
    if (account[0]?.terms_version !== TERMS_VERSION) throw new Error("Complete your business details and accept the terms first.");
    const https = (u: string) => u.startsWith("https://");
    // price, places, length and view limit come from the database, never the browser
    const pkg = d.packageId
      ? (await sql`select * from ad_campaign_packages where id = ${d.packageId} and active`)[0]
      : undefined;
    if (d.packageId && !pkg) throw new Error("That package is no longer on sale. Choose another.");
    if (pkg) {
      d.places = JSON.parse(String(pkg.places));
      d.ends = d.starts ? new Date(Date.parse(d.starts) + (Number(pkg.days) - 1) * 86400000).toISOString().slice(0, 10) : "";
    }
    const places = d.places.filter((p) => PLACES.includes(p));
    if (!d.title.trim() || (!d.draft && !https(d.link)) || (d.link && !https(d.link)) || (d.image && !https(d.image) && !/^\/(?!\/)/.test(d.image))) throw new Error("Enter a headline and https:// links.");
    if ((!d.draft && (!places.length || !d.starts || !d.ends)) || (d.starts && d.ends && d.ends < d.starts)) throw new Error("Choose a place and valid dates.");
    const start = d.starts ? `${d.starts}T00:00:00+03:00` : null;
    const end = d.ends ? `${d.ends}T23:59:59+03:00` : null;
    const status = d.draft ? "draft" : "pending";
    const title = d.title.trim().slice(0, 120);
    const body = d.body.slice(0, 300);
    const name = String(account[0].business_name);
    const json = JSON.stringify(places);
    const adId = d.id || crypto.randomUUID();
    if (d.id) {
      // live or paused ads cannot be changed after approval
      const done = await sql`
        update house_ads set title = ${title}, body = ${body}, image_url = ${d.image}, link_url = ${d.link},
          placements = ${json}, start_at = ${start}, end_at = ${end}, advertiser_name = ${name},
          status = ${status}, admin_notes = '', updated_at = now()
        where id = ${d.id} and advertiser_user_id = ${user} and status in ('draft', 'pending', 'rejected') returning id`;
      if (!done.length) throw new Error("This campaign can no longer be edited.");
    } else {
      const open = await sql`select count(*)::int as c from house_ads where advertiser_user_id = ${user} and status = 'pending'`;
      if (Number(open[0]?.c) >= 10) throw new Error("You already have 10 campaigns waiting for review.");
      await sql`
        insert into house_ads (id, title, body, image_url, link_url, advertiser_name, advertiser_user_id, status, placements, start_at, end_at)
        values (${adId}, ${title}, ${body}, ${d.image}, ${d.link}, ${name}, ${user}, ${status}, ${json}, ${start}, ${end})`;
    }
    await sql`update house_ads set package_id = ${pkg ? String(pkg.id) : ""}, price_cents = ${Number(pkg?.price_cents || 0)},
      max_impressions = ${Number(pkg?.max_impressions || 0)} where id = ${adId} and advertiser_user_id = ${user}`;
    return { ok: true };
  });

export const myAdActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "pause" | "resume" | "pay"; ref?: string }) => d)
  .handler(async ({ context, data: d }) => {
    const user = uid(context);
    const sql = await getSql();
    await assertNotSuspended(sql, user);
    const ref = String(d.ref || "").trim().toUpperCase().slice(0, 40);
    if (d.action === "pay" && !/^[A-Z0-9]{8,}$/.test(ref)) throw new Error("Enter the M-Pesa confirmation code.");
    const done =
      d.action === "pause"
        ? await sql`update house_ads set status = 'paused_by_owner', updated_at = now() where id = ${d.id} and advertiser_user_id = ${user} and status = 'live' returning id`
        : d.action === "resume"
          ? await sql`update house_ads set status = 'live', updated_at = now() where id = ${d.id} and advertiser_user_id = ${user} and status = 'paused_by_owner' returning id`
          : await sql`update house_ads set payment_ref = ${ref}, updated_at = now() where id = ${d.id} and advertiser_user_id = ${user} and status = 'awaiting_payment' returning id`;
    if (!done.length) throw new Error("That action is not allowed now.");
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${d.id}, ${user}, ${d.action})`;
    return { ok: true };
  });

/** Identify the file by its bytes, not by the name or type the browser sent. */
function inspectImage(b: Buffer): { mime: string; w: number; h: number } | null {
  if (b.length < 32) return null;
  if (b.readUInt32BE(0) === 0x89504e47) return { mime: "image/png", w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString("ascii", 0, 3) === "GIF") return { mime: "image/gif", w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const kind = b.toString("ascii", 12, 16);
    const mime = "image/webp";
    if (kind === "VP8X") return { mime, w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 };
    if (kind === "VP8 ") return { mime, w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    const n = b.readUInt32LE(21);
    return { mime, w: (n & 0x3fff) + 1, h: ((n >>> 14) & 0x3fff) + 1 };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < b.length; ) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1]!;
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m))
        return { mime: "image/jpeg", h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

export const uploadAdImageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { base64: string }) => d)
  .handler(async ({ context, data }) => {
    const user = uid(context);
    const sql = await getSql();
    await assertNotSuspended(sql, user);
    const account = await sql`select 1 from advertiser_profiles where user_id = ${user} and terms_version = ${TERMS_VERSION}`;
    if (!account.length) throw new Error("Register your business first.");
    const { checkRateLimit } = await import("@/lib/news/rate-limit.server");
    const rl = await checkRateLimit({ kind: "upload", identity: user });
    if (!rl.allowed) throw new Error("Too many uploads. Try again shortly.");
    if (data.base64.length > 2_800_000) throw new Error("Image must be 2 MB or smaller.");
    const bytes = Buffer.from(data.base64, "base64");
    if (bytes.length > 2 * 1024 * 1024) throw new Error("Image must be 2 MB or smaller.");
    const img = inspectImage(bytes);
    if (!img) throw new Error("Use a JPG, PNG, WebP or GIF image.");
    if (img.w < 300 || img.h < 150 || img.w > 4000 || img.h > 4000)
      throw new Error(`Image is ${img.w}×${img.h}. Use at least 300×150 and at most 4000×4000.`);
    const { uploadImageFile } = await import("@/lib/news/image-upload");
    const res = await uploadImageFile({
      userId: user,
      fileName: `ad.${img.mime.split("/")[1]}`,
      contentType: img.mime,
      base64Data: data.base64,
    });
    await sql`insert into ad_creatives (user_id, url) values (${user}, ${res.url}) on conflict do nothing`;
    return { url: res.url };
  });

export const listCreativesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const user = uid(context);
    const sql = await getSql();
    return await sql`select c.url, exists (select 1 from house_ads a where a.advertiser_user_id = c.user_id and a.image_url = c.url) as used
      from ad_creatives c where c.user_id = ${user} order by c.created_at desc limit 100`;
  });

export const removeCreativeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { url: string }) => d)
  .handler(async ({ context, data }) => {
    const user = uid(context);
    const sql = await getSql();
    await sql`delete from ad_creatives where user_id = ${user} and url = ${data.url}
      and not exists (select 1 from house_ads a where a.advertiser_user_id = ${user} and a.image_url = ${data.url})`;
    return { ok: true };
  });

export const campaignOpFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; op: "duplicate" | "cancel" | "extend"; days?: number }) => d)
  .handler(async ({ context, data: d }) => {
    const user = uid(context);
    const sql = await getSql();
    await assertNotSuspended(sql, user);
    const ad = (await sql`select status, package_id, to_char(end_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD') as ends
      from house_ads where id = ${d.id} and advertiser_user_id = ${user}`)[0];
    if (!ad) throw new Error("Campaign not found.");

    if (d.op === "cancel") {
      const waiting = await sql`select 1 from ad_payments where ad_id = ${d.id} and status = 'pending'
        and (method <> 'mpesa_stk' or created_at > now() - interval '5 minutes')`;
      if (waiting.length && ad.status === "awaiting_payment") throw new Error("A payment is being checked. Try again once it is settled.");
      const done = await sql`update house_ads set status = 'cancelled', updated_at = now()
        where id = ${d.id} and advertiser_user_id = ${user} and status <> 'cancelled' returning id`;
      if (!done.length) throw new Error("Already cancelled.");
    } else {
      const extend = d.op === "extend";
      let start: string | null = null;
      let end: string | null = null;
      const pkg = ad.package_id
        ? (await sql`select * from ad_campaign_packages where id = ${ad.package_id} and active`)[0]
        : undefined;
      if (extend) {
        if (!["live", "paused_by_owner", "expired"].includes(String(ad.status)) || !ad.ends) throw new Error("This campaign cannot be extended.");
        const open = await sql`select 1 from house_ads where extended_from = ${d.id} and status in ('draft', 'pending', 'awaiting_payment')`;
        if (open.length) throw new Error("An extension is already in progress.");
        const days = Math.round(Number(pkg?.days || d.days));
        if (!(days >= 1 && days <= 366)) throw new Error("Enter between 1 and 366 days.");
        // start the day after the current run ends, never in the past
        const today = Date.parse(new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10));
        const from = Math.max(Date.parse(String(ad.ends)) + 86400000, today);
        const day = (t: number) => new Date(t).toISOString().slice(0, 10);
        start = `${day(from)}T00:00:00+03:00`;
        end = `${day(from + (days - 1) * 86400000)}T23:59:59+03:00`;
      }
      await sql`insert into house_ads (id, title, body, image_url, link_url, advertiser_name, advertiser_user_id,
          placements, status, start_at, end_at, package_id, price_cents, max_impressions, extended_from)
        select ${crypto.randomUUID()}, title, body, image_url, link_url, advertiser_name, advertiser_user_id,
          coalesce(${pkg ? String(pkg.places) : null}::text, placements::text), ${extend ? "pending" : "draft"}, ${start}::timestamptz, ${end}::timestamptz,
          ${pkg ? String(pkg.id) : ""}, ${Number(pkg?.price_cents || 0)}, ${Number(pkg?.max_impressions || 0)}, ${extend ? d.id : ""}
        from house_ads where id = ${d.id} and advertiser_user_id = ${user}`;
    }
    await sql`insert into ad_audit (ad_id, actor_id, action) values (${d.id}, ${user}, ${d.op})`;
    return { ok: true };
  });

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Daily views and clicks for the signed-in advertiser, optionally for one campaign. */
export const myAdTimeseriesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { from: string; to: string; adId?: string }) => d)
  .handler(async ({ context, data: d }) => {
    const user = uid(context);
    if (!DATE_RE.test(d.from) || !DATE_RE.test(d.to) || d.from > d.to) throw new Error("Choose a valid date range.");
    const adId = String(d.adId || "").slice(0, 80);
    const sql = await getSql();
    return await sql`
      select to_char(e.day, 'YYYY-MM-DD') as day,
        coalesce(sum(e.n) filter (where e.kind = 'view'), 0)::int as views,
        coalesce(sum(e.n) filter (where e.kind = 'click'), 0)::int as clicks
      from ad_events e
      join house_ads a on a.id = e.ad_id
      where a.advertiser_user_id = ${user}
        and a.status <> 'draft'
        and (${adId} = '' or a.id = ${adId})
        and e.day between ${d.from}::date and ${d.to}::date
      group by e.day
      order by e.day`;
  });

/** Adds an image link to the creative library (used after an upload in the Creatives tab). */
export const addCreativeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { url: string }) => d)
  .handler(async ({ context, data }) => {
    const user = uid(context);
    const url = String(data.url || "").trim().slice(0, 2000);
    if (!/^(https:\/\/|\/(?!\/))/.test(url)) throw new Error("Upload an image or paste an https:// image link.");
    const sql = await getSql();
    await sql`insert into ad_creatives (user_id, url) values (${user}, ${url}) on conflict do nothing`;
    return { ok: true };
  });

/** Activation state for the signed-in advertiser (email, admin approval, activation fee). */
export const myAdAccountStatusFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => adAccountStatus(uid(context)));
