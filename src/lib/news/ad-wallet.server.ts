/** Advertising wallet: prepaid credit that pays for campaigns. Separate from the earnings wallet. */
import { getSql } from "@/lib/db";
import { oncePerInstance } from "@/lib/once";

export const ensureAdWallet = oncePerInstance(async () => {
  const sql = await getSql();
  await sql`create table if not exists ad_wallets (user_id text primary key, balance_cents bigint not null default 0 check (balance_cents >= 0), updated_at timestamptz not null default now())`;
  await sql`create table if not exists ad_wallet_ledger (ref text primary key, user_id text not null, amount_cents bigint not null, note text not null default '', created_at timestamptz not null default now())`;
});

const ksh = (c: number) => `KSh ${(c / 100).toLocaleString("en-KE")}`;

/** Adds money once per reference, so a repeated callback or approval cannot credit twice. */
export async function creditAdWallet(userId: string, cents: number, ref: string, note: string) {
  if (!userId || !(cents > 0)) return;
  await ensureAdWallet();
  const sql = await getSql();
  // One statement: the ledger row and the balance change happen together or not at all.
  await sql`with l as (
      insert into ad_wallet_ledger (ref, user_id, amount_cents, note) values (${ref}, ${userId}, ${Math.round(cents)}, ${note})
      on conflict (ref) do nothing returning user_id, amount_cents)
    insert into ad_wallets (user_id, balance_cents) select user_id, amount_cents from l
    on conflict (user_id) do update set balance_cents = ad_wallets.balance_cents + excluded.balance_cents, updated_at = now()`;
}

/** Takes the price of a campaign. Throws, and changes nothing, when the balance is too low. */
export async function chargeAdWallet(userId: string, cents: number, ref: string, note: string) {
  await ensureAdWallet();
  const sql = await getSql();
  const done = await sql`with w as (
      update ad_wallets set balance_cents = balance_cents - ${cents}, updated_at = now()
      where user_id = ${userId} and balance_cents >= ${cents}
        and not exists (select 1 from ad_wallet_ledger where ref = ${ref})
      returning user_id)
    insert into ad_wallet_ledger (ref, user_id, amount_cents, note) select ${ref}, user_id, ${-cents}::bigint, ${note} from w returning ref`;
  if (!done.length) {
    const have = await sql`select balance_cents from ad_wallets where user_id = ${userId}`;
    const short = cents - Number(have[0]?.balance_cents || 0);
    throw new Error(short > 0 ? `Your wallet balance is too low. Add ${ksh(short)} in the Wallet tab, then try again.` : "This campaign was already paid.");
  }
}

/** Puts a wallet payment back, once, when staff reject the campaign. Accepts a campaign or advert id. */
export async function refundAdWallet(id: string) {
  await ensureAdWallet();
  const sql = await getSql();
  const spends = await sql`select l.ref, l.user_id, l.amount_cents from ad_wallet_ledger l
    where l.ref = ${"spend:" + id}
       or l.ref in (select 'spend:' || id from ad_campaigns where house_ad_id = ${id})`;
  for (const s of spends) {
    await creditAdWallet(String(s.user_id), -Number(s.amount_cents), "refund:" + String(s.ref).slice(6), "Campaign not approved");
  }
}
