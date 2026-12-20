import { getSql } from "@/lib/db";
import { getEarningsWithdrawAdsSettings } from "./admin-earnings-ads.server";
import { splitEarningsAmount, recordPlatformTake } from "./platform-fee-tax.server";

export async function awardSocial(
  sql: Awaited<ReturnType<typeof getSql>>,
  userId: string,
  postId: string,
  kind: string,
  amount: number,
  refKey: string,
  note: string,
) {
  if (amount <= 0) return;

  try {
    const pol = await getEarningsWithdrawAdsSettings();
    if (!pol.earningsEnabled || !pol.earningsSocialEnabled) return;

    const disabled = await sql`
      select coalesce(earnings_disabled,false) as d
      from profiles where user_id = ${userId}
    `;
    if (disabled[0] && (disabled[0].d === true || disabled[0].d === "t")) return;
  } catch {
    // Preserve the existing fail-open behavior for policy/profile checks.
  }

  const delayRows = await sql`
    select coalesce(earnings_delay_hours, 24) as h
    from site_settings where id = 1
  `;
  const delayH = Number(delayRows[0]?.h ?? 24);
  const status = delayH > 0 ? "pending" : "available";

  let netAmount = amount;
  try {
    const split = await splitEarningsAmount(amount);
    netAmount = split.netCents;
    await recordPlatformTake({
      sourceType: kind.includes("live") ? "live_earn" : "social_earn",
      sourceId: refKey,
      userId,
      split,
      note,
    });
  } catch {
    // Preserve the existing fallback to the gross amount.
  }

  if (netAmount <= 0) return;

  await sql`
    insert into earnings
      (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
    values
      (${crypto.randomUUID()}, ${userId}, null, ${kind}, ${netAmount},
       ${refKey}, ${note + " (net)"}, ${status},
       now() + (${delayH} || ' hours')::interval)
    on conflict (ref_key) do nothing
  `;
}
