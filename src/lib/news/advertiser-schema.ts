import { oncePerInstance } from "@/lib/once";
import { getSql } from "@/lib/db";

/**
 * Makes sure the advertiser profile table exists with every column the advertising code uses.
 * Every statement is idempotent, so it is safe to run on any database, including one where the
 * earlier migrations did not complete. It runs once per server process before advertiser code reads the table.
 */
export const ensureAdvertiserSchema = oncePerInstance(async () => {
        const sql = await getSql();
        await sql`create table if not exists advertiser_profiles (
          user_id text primary key,
          business_name text not null default '',
          created_at timestamptz not null default now()
        )`;
  await sql`alter table advertiser_profiles alter column business_name set default ''`;
  await sql`update advertiser_profiles set business_name = '' where business_name is null`;
  await sql`alter table advertiser_profiles add column if not exists account_type text not null default 'business'`;
        await sql`alter table advertiser_profiles add column if not exists contact_person text not null default ''`;
        await sql`alter table advertiser_profiles add column if not exists contact_email text not null default ''`;
        await sql`alter table advertiser_profiles add column if not exists contact_phone text not null default ''`;
        await sql`alter table advertiser_profiles add column if not exists terms_version text not null default ''`;
        await sql`alter table advertiser_profiles add column if not exists verified boolean not null default false`;
        await sql`alter table advertiser_profiles add column if not exists suspended boolean not null default false`;
        await sql`alter table advertiser_profiles add column if not exists activation_fee_cents bigint not null default 0`;
        await sql`alter table advertiser_profiles add column if not exists activation_paid_at timestamptz`;
        await sql`alter table site_settings add column if not exists advertiser_deposit_cents bigint not null default 0`;
        await sql`alter table advertiser_profiles add column if not exists updated_at timestamptz not null default now()`;
});
