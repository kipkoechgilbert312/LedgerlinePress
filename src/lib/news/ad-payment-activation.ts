import { getSql } from "@/lib/db";

/**
 * A paid newsletter-placement campaign becomes an approved sponsorship in the
 * newsletter system. It is included in the next published issue (see newsletter publish).
 */
export async function syncNewsletterSponsor(campaignId: string) {
  const sql = await getSql();
  const c: any = (await sql`select id, user_id, business_name, title, body, sponsored_text, logo_url, link_url,
      amount_cents, payment_ref, start_date, placement_id from ad_campaigns where id = ${campaignId}`)[0];
  if (!c) return;
  const p: any = (await sql`select placement_keys from ad_placements where id = ${c.placement_id}`)[0];
  if (!String(p?.placement_keys || "").includes("newsletter")) return;
  await sql`insert into newsletter_sponsorships
      (id, user_id, sponsor_name, brand_name, headline, blurb, logo_url, cta_url, amount_cents, status, issue_date, payment_ref, ad_campaign_id)
    select ${crypto.randomUUID()}, ${c.user_id}, ${c.business_name}, ${c.business_name}, ${c.title},
      ${c.sponsored_text || c.body || ""}, ${c.logo_url || ""}, ${c.link_url}, ${Number(c.amount_cents || 0)}, 'approved',
      ${c.start_date}, ${c.payment_ref || ""}, ${c.id}
    where not exists (select 1 from newsletter_sponsorships where ad_campaign_id = ${c.id})`;
}

/**
 * Marks a campaign as paid and makes it live or pending, exactly as the online
 * payment path does. Used when staff approve a manual payment proof.
 */
export async function activateAdCampaignPaid(campaignId: string, method: string, ref: string) {
  const sql = await getSql();
  const c: any = (await sql`select * from ad_campaigns where id = ${campaignId}`)[0];
  if (!c) return false;
  await sql`update ad_campaigns set status = 'paid', paid_at = now(), payment_method = ${method},
    payment_ref = ${ref}, updated_at = now() where id = ${campaignId}`;
  await sql`update ad_orders set status = 'paid', paid_at = now() where id = ${campaignId}`.catch(() => null);

  const editorial = await isEditorial(c.placement_id);
  const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  const start = c.start_date ? String(c.start_date).slice(0, 10) : null;
  const end = c.end_date ? String(c.end_date).slice(0, 10) : null;
  const goLive = !editorial && (!start || start <= today);

  if (c.house_ad_id) {
    const status = editorial ? "in_production" : goLive ? "live" : "pending";
    await sql`update house_ads set status = ${status},
      start_at = coalesce(${start ? start + "T00:00:00Z" : null}::timestamptz, start_at, now()),
      end_at = coalesce(${end ? end + "T23:59:59Z" : null}::timestamptz, end_at),
      updated_at = now()
      where id = ${c.house_ad_id} and status <> 'delivered'`;
  }
  if (goLive) await sql`update ad_campaigns set status = 'live', live_at = now() where id = ${campaignId}`;
  await syncNewsletterSponsor(campaignId).catch(() => null);
  return true;
}

/** Editor-delivered placements show as "In production" after payment, never as live ads. */
export async function applyEditorialFulfilment(campaignId: string) {
  await syncNewsletterSponsor(campaignId).catch(() => null);
  const sql = await getSql();
  const c: any = (await sql`select placement_id, house_ad_id from ad_campaigns where id = ${campaignId}`)[0];
  if (!c || !c.house_ad_id) return;
  if (!(await isEditorial(c.placement_id))) return;
  await sql`update house_ads set status = 'in_production', updated_at = now()
    where id = ${c.house_ad_id} and status <> 'delivered'`;
  await sql`update ad_campaigns set status = 'paid' where id = ${campaignId} and status = 'live'`;
}

async function isEditorial(placementId: string) {
  const sql = await getSql();
  const p: any = (await sql`select fulfilment from ad_placements where id = ${placementId}`)[0];
  return p?.fulfilment === "editorial";
}
